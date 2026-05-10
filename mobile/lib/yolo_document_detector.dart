import 'dart:math' as math;
import 'dart:typed_data';

import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:image/image.dart' as img;
import 'package:tflite_flutter/tflite_flutter.dart';

/// Phát hiện khung tài liệu bằng YOLOv8 TFLite, crop theo bbox vuông góc (box lớn nhất).
///
/// Export model (Ultralytics): `yolo export model=best.pt format=tflite imgsz=640 nms=True`
/// Đặt file `assets/models/yolov8_document.tflite` và bật asset trong [pubspec.yaml].
class YoloDocumentDetector {
  YoloDocumentDetector();

  Interpreter? _interpreter;
  bool _loadAttempted = false;

  static const String defaultAssetPath = 'assets/models/yolov8_document.tflite';

  static String get assetPath =>
      const String.fromEnvironment('YOLO_TFLITE_ASSET', defaultValue: defaultAssetPath);

  Future<void> init() async {
    if (_loadAttempted) return;
    _loadAttempted = true;
    try {
      final bd = await rootBundle.load(assetPath);
      _interpreter = Interpreter.fromBuffer(bd.buffer.asUint8List());
      if (kDebugMode) {
        final out = _interpreter!.getOutputTensor(0);
        debugPrint('YoloDocumentDetector: loaded $assetPath');
        debugPrint('YoloDocumentDetector: output shape ${out.shape}, type ${out.type}');
      }
    } catch (e, st) {
      if (kDebugMode) {
        debugPrint('YoloDocumentDetector: không có model ($assetPath): $e\n$st');
      }
      _interpreter = null;
    }
  }

  bool get isReady => _interpreter != null;

  /// Trả JPEG đã crop; không có model hoặc không detect được → [originalJpeg].
  Future<Uint8List> cropDocumentJpeg(Uint8List originalJpeg) async {
    await init();
    if (_interpreter == null) return originalJpeg;

    final decoded = img.decodeImage(originalJpeg);
    if (decoded == null) return originalJpeg;

    final box = _detectBestBox(decoded);
    if (box == null) return originalJpeg;

    final x1 = box[0].clamp(0, decoded.width - 1);
    final y1 = box[1].clamp(0, decoded.height - 1);
    final x2 = box[2].clamp(x1 + 1, decoded.width);
    final y2 = box[3].clamp(y1 + 1, decoded.height);

    final cropped = img.copyCrop(decoded, x: x1, y: y1, width: x2 - x1, height: y2 - y1);
    return Uint8List.fromList(img.encodeJpg(cropped, quality: 92));
  }

  List<int>? _detectBestBox(img.Image original) {
    final iw = original.width;
    final ih = original.height;
    const inputSize = 640;

    final lb = _letterbox(original, inputSize);
    final inputTensor = lb.input4d;

    final outInfo = _interpreter!.getOutputTensor(0);
    final outShape = outInfo.shape;
    final total = outShape.fold<int>(1, (a, b) => a * b);

    final output = Float32List(total);
    _interpreter!.run(inputTensor, output);

    final boxes = _parseOutputs(
      output,
      outShape,
      letterbox: lb,
    );
    if (boxes.isEmpty) return null;

    boxes.sort((a, b) => _area(b).compareTo(_area(a)));
    return boxes.first;
  }

  double _area(List<int> b) => ((b[2] - b[0]) * (b[3] - b[1])).toDouble();

  _Lb _letterbox(img.Image src, int size) {
    final w = src.width.toDouble();
    final h = src.height.toDouble();
    final r = math.min(size / w, size / h);
    final nw = (w * r).round();
    final nh = (h * r).round();
    final resized = img.copyResize(src, width: nw, height: nh, interpolation: img.Interpolation.linear);

    final canvas = img.Image(width: size, height: size, numChannels: 3);
    final gray = img.ColorRgb8(114, 114, 114);
    img.fill(canvas, color: gray);
    final dx = ((size - nw) / 2).floor();
    final dy = ((size - nh) / 2).floor();
    img.compositeImage(canvas, resized, dstX: dx, dstY: dy);

    final input4d = List.generate(
      1,
      (_) => List.generate(
        size,
        (y) => List.generate(
          size,
          (x) {
            final p = canvas.getPixel(x, y);
            return [p.r.toDouble() / 255.0, p.g.toDouble() / 255.0, p.b.toDouble() / 255.0];
          },
        ),
      ),
    );

    return _Lb(
      input4d: input4d,
      ratio: r,
      dx: dx.toDouble(),
      dy: dy.toDouble(),
      srcW: iw,
      srcH: ih,
    );
  }

  List<List<int>> _parseOutputs(
    Float32List out,
    List<int> shape, {
    required _Lb letterbox,
  }) {
    if (shape.length != 3 || shape[0] != 1) return [];

    final dim1 = shape[1];
    final dim2 = shape[2];

    // [1, N, >=6] — TFLite có NMS (xyxy trên ảnh 640x640)
    if (dim2 >= 6) {
      final n = dim1;
      final stride = dim2;
      final results = <List<int>>[];
      for (var i = 0; i < n; i++) {
        final base = i * stride;
        final score = out[base + 4];
        if (score < 0.25) continue;
        final x1 = out[base];
        final y1 = out[base + 1];
        final x2 = out[base + 2];
        final y2 = out[base + 3];
        results.add(_map640ToOriginal(x1, y1, x2, y2, letterbox));
      }
      return results;
    }

    // [1, 5, A] — raw single-class (cx, cy, w, h, obj) normalized 0–1 trên 640
    if (dim1 == 5 && dim2 > 100) {
      return _parseRawYolo(
        out,
        anchors: dim2,
        featuresFirst: true,
        letterbox: letterbox,
      );
    }

    // [1, A, 5]
    if (dim2 == 5 && dim1 > 100) {
      return _parseRawYolo(
        out,
        anchors: dim1,
        featuresFirst: false,
        letterbox: letterbox,
      );
    }

    return [];
  }

  List<List<int>> _parseRawYolo(
    Float32List flat, {
    required int anchors,
    required bool featuresFirst,
    required _Lb letterbox,
  }) {
    final out = <List<int>>[];
    for (var i = 0; i < anchors; i++) {
      late double cx;
      late double cy;
      late double bw;
      late double bh;
      late double conf;
      if (featuresFirst) {
        cx = flat[0 * anchors + i];
        cy = flat[1 * anchors + i];
        bw = flat[2 * anchors + i];
        bh = flat[3 * anchors + i];
        conf = flat[4 * anchors + i];
      } else {
        final b = i * 5;
        cx = flat[b];
        cy = flat[b + 1];
        bw = flat[b + 2];
        bh = flat[b + 3];
        conf = flat[b + 4];
      }
      if (conf < 0.25) continue;

      const s = 640.0;
      final x1 = (cx - bw / 2) * s;
      final y1 = (cy - bh / 2) * s;
      final x2 = (cx + bw / 2) * s;
      final y2 = (cy + bh / 2) * s;

      out.add(_map640ToOriginal(x1, y1, x2, y2, letterbox));
    }
    return out;
  }

  List<int> _map640ToOriginal(
    double x1,
    double y1,
    double x2,
    double y2,
    _Lb lb,
  ) {
    final ox1 = ((x1 - lb.dx) / lb.ratio).round().clamp(0, lb.srcW - 1);
    final oy1 = ((y1 - lb.dy) / lb.ratio).round().clamp(0, lb.srcH - 1);
    final ox2 = ((x2 - lb.dx) / lb.ratio).round().clamp(ox1 + 1, lb.srcW);
    final oy2 = ((y2 - lb.dy) / lb.ratio).round().clamp(oy1 + 1, lb.srcH);
    return [ox1, oy1, ox2, oy2];
  }
}

class _Lb {
  _Lb({
    required this.input4d,
    required this.ratio,
    required this.dx,
    required this.dy,
    required this.srcW,
    required this.srcH,
  });

  final List<List<List<List<double>>>> input4d;
  final double ratio;
  final double dx;
  final double dy;
  final int srcW;
  final int srcH;
}
