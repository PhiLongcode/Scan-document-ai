# Model YOLOv8 (TFLite) — phát hiện khung tài liệu

1. Huấn luyện / fine-tune YOLOv8 với class `document` (hoặc dùng checkpoint phù hợp form A4).
2. Export TFLite có NMS (khuyến nghị — dễ parse trên mobile):

```bash
yolo export model=path/to/best.pt format=tflite imgsz=640 nms=True
```

3. Đổi tên file thành `yolov8_document.tflite` và đặt vào thư mục này.
4. Trong `pubspec.yaml`, bật dòng asset (xem comment trong file):

```yaml
  assets:
    - assets/models/yolov8_document.tflite
```

5. `flutter pub get` và build lại app.

Nếu chưa có model, app vẫn chạy và upload ảnh gốc (không crop).
