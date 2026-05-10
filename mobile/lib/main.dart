import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'package:image_picker/image_picker.dart';

/// Đặt `--dart-define=SCAN_API_BASE=http://10.0.2.2:8000` khi chạy Android emulator.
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
  String? _submissionId;
  String _status = 'idle';
  String _log = '';

  Future<void> _upload() async {
    final file = await _picker.pickImage(source: ImageSource.camera, imageQuality: 92);
    if (file == null) return;

    setState(() {
      _status = 'uploading';
      _log = '';
    });

    final uri = Uri.parse('$_apiBase/v1/submissions');
    final request = http.MultipartRequest('POST', uri);
    request.files.add(await http.MultipartFile.fromPath('file', file.path));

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
    for (var i = 0; i < 60; i++) {
      await Future<void>.delayed(const Duration(seconds: 1));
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
      _log = 'Chờ Celery/API quá lâu';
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
            const SizedBox(height: 12),
            FilledButton.icon(
              onPressed: _status == 'uploading' ? null : _upload,
              icon: const Icon(Icons.photo_camera_outlined),
              label: const Text('Chụp & tải lên'),
            ),
            const SizedBox(height: 12),
            if (_submissionId != null)
              SelectableText('Submission: $_submissionId', style: Theme.of(context).textTheme.bodySmall),
            SelectableText('Trạng thái: $_status'),
            const SizedBox(height: 12),
            if (_log.isNotEmpty)
              Expanded(
                child: SingleChildScrollView(
                  child: SelectableText(_log),
                ),
              ),
            if (_log.isEmpty)
              Expanded(
                child: Text(
                  'Sau upload, app polling GET /v1/submissions/{id}. Cần Redis + celery worker đang chạy.',
                  style: Theme.of(context).textTheme.bodyMedium,
                ),
              ),
          ],
        ),
      ),
    );
  }
}
