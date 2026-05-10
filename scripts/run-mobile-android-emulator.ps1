# Flutter — máy ảo Android dùng 10.0.2.2 để tới host.
$ErrorActionPreference = "Stop"
Set-Location (Join-Path (Split-Path $PSScriptRoot -Parent) "mobile")
flutter pub get
flutter run --dart-define=SCAN_API_BASE=http://10.0.2.2:8000
