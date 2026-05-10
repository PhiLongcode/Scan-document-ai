import 'dart:convert';
import 'dart:typed_data';

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'package:image_picker/image_picker.dart';

import 'upload_compress.dart';
import 'yolo_document_detector.dart';

/// `--dart-define=SCAN_API_BASE=http://10.0.2.2:8000` (Android emulator → host).
const String _apiBase = String.fromEnvironment(
  'SCAN_API_BASE',
  defaultValue: 'http://127.0.0.1:8000',
);

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const ScanDocumentApp());
}

class ScanDocumentApp extends StatelessWidget {
  const ScanDocumentApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'SCANDOCUMENT',
      theme: ThemeData(colorScheme: ColorScheme.fromSeed(seedColor: Colors.teal)),
      home: const HomeScreen(),
    );
  }
}

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  final ImagePicker _picker = ImagePicker();
  final YoloDocumentDetector _detector = YoloDocumentDetector();

  Uint8List? _previewBytes;
  String? _submissionId;
  String _status = 'idle';
  String _log = '';
  String _yoloStatus = '...';

  @override
  void initState() {
    super.initState();
    _detector.init().then((_) {
      if (!mounted) return;
      setState(() {
        _yoloStatus = _detector.isReady ? 'YOLOv8: crop trước xác nhận' : 'YOLOv8: không có model → ảnh gốc';
      });
    });
  }

  Future<void> _capture() async {
    final file = await _picker.pickImage(source: ImageSource.camera, imageQuality: 92);
    if (file == null) return;

    final rawBytes = await file.readAsBytes();
    Uint8List? processed = rawBytes;
    try {
      processed = await _detector.cropDocumentJpeg(rawBytes);
    } catch (e, st) {
      if (kDebugMode) {
        debugPrint('YOLO crop: $e\n$st');
      }
      processed = rawBytes;
    }

    setState(() {
      _previewBytes = processed;
      _submissionId = null;
      _status = 'preview';
      _log = '';
    });
  }

  void _retake() {
    setState(() {
      _previewBytes = null;
      _status = 'idle';
    });
  }

  Future<void> _confirmUpload() async {
    final bytes = _previewBytes;
    if (bytes == null) return;

    setState(() {
      _status = 'uploading';
      _log = '';
    });

    final toSend = compressForUpload(bytes);

    final uri = Uri.parse('$_apiBase/v1/submissions');
    final request = http.MultipartRequest('POST', uri);
    request.files.add(
      http.MultipartFile.fromBytes(
        'file',
        toSend,
        filename: 'scan_${DateTime.now().millisecondsSinceEpoch}.jpg',
      ),
    );

    try {
      final streamed = await request.send();
      final body = await streamed.stream.bytesToString();
      if (streamed.statusCode >= 400) {
        throw Exception('HTTP ${streamed.statusCode}: $body');
      }
      final json = jsonDecode(body) as Map<String, dynamic>;
      final id = json['id'] as String;
      setState(() {
        _submissionId = id;
        _previewBytes = null;
        _status = 'queued';
      });
      await _poll(id);
    } catch (e) {
      setState(() {
        _status = 'error';
        _log = e.toString();
      });
    }
  }

  Future<void> _poll(String id) async {
    for (var i = 0; i < 120; i++) {
      await Future<void>.delayed(const Duration(milliseconds: 800));
      final res = await http.get(Uri.parse('$_apiBase/v1/submissions/$id'));
      if (res.statusCode >= 400) {
        setState(() {
          _status = 'error';
          _log = res.body;
        });
        return;
      }
      final json = jsonDecode(res.body) as Map<String, dynamic>;
      final st = json['status'] as String;
      setState(() => _status = st);
      if (st == 'completed' || st == 'failed') {
        setState(() => _log = const JsonEncoder.withIndent('  ').convert(json['extracted']));
        return;
      }
    }
    setState(() {
      _status = 'timeout';
      _log = 'Chờ xử lý quá lâu';
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Phiếu dự tuyển')),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('API: $_apiBase', style: Theme.of(context).textTheme.bodySmall),
            const SizedBox(height: 8),
            Text(_yoloStatus, style: Theme.of(context).textTheme.bodySmall),
            const SizedBox(height: 12),
            if (_previewBytes == null) ...[
              FilledButton.icon(
                onPressed: _status == 'uploading' ? null : _capture,
                icon: const Icon(Icons.photo_camera_outlined),
                label: const Text('Chụp phiếu'),
              ),
            ] else ...[
              Expanded(
                child: ClipRRect(
                  borderRadius: BorderRadius.circular(8),
                  child: Image.memory(_previewBytes!, fit: BoxFit.contain),
                ),
              ),
              const SizedBox(height: 12),
              Row(
                children: [
                  Expanded(
                    child: OutlinedButton(
                      onPressed: _status == 'uploading' ? null : _retake,
                      child: const Text('Chụp lại'),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: FilledButton(
                      onPressed: _status == 'uploading' ? null : _confirmUpload,
                      child: Text(_status == 'uploading' ? 'Đang gửi…' : 'Xác nhận & đồng bộ'),
                    ),
                  ),
                ],
              ),
            ],
            const SizedBox(height: 12),
            if (_submissionId != null)
              SelectableText('Submission: $_submissionId', style: Theme.of(context).textTheme.bodySmall),
            SelectableText('Trạng thái: $_status'),
            const SizedBox(height: 8),
            if (_log.isNotEmpty)
              Expanded(
                child: SingleChildScrollView(child: SelectableText(_log)),
              ),
            if (_log.isEmpty && _previewBytes == null && _status != 'uploading')
              Expanded(
                child: Text(
                  'Chụp → xem trước → Xác nhận để gửi (ảnh nén nhẹ). '
                  'Admin PC nhận qua SSE khi có phiếu mới / OCR xong.',
                  style: Theme.of(context).textTheme.bodyMedium,
                ),
              ),
          ],
        ),
      ),
    );
  }
}
