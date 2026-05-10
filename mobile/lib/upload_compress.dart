import 'dart:typed_data';

import 'package:image/image.dart' as img;

/// Giảm kích thước trước khi gửi API (song song với nén phía server).
Uint8List compressForUpload(
  Uint8List raw, {
  int maxLongEdge = 1600,
  int jpegQuality = 82,
}) {
  final decoded = img.decodeImage(raw);
  if (decoded == null) return raw;

  final w = decoded.width;
  final h = decoded.height;
  final longest = w > h ? w : h;
  img.Image out = decoded;

  if (longest > maxLongEdge) {
    final scale = maxLongEdge / longest;
    out = img.copyResize(
      decoded,
      width: (w * scale).round(),
      height: (h * scale).round(),
      interpolation: img.Interpolation.linear,
    );
  }

  final q = jpegQuality.clamp(40, 95);
  return Uint8List.fromList(img.encodeJpg(out, quality: q));
}
