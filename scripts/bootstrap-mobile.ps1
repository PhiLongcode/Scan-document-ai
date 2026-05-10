# Chạy từ root repo sau khi cài Flutter SDK và thêm vào PATH.
# Sinh android/ios cho mobile/ và cài packages.

$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent
Set-Location (Join-Path $root "mobile")

if (-not (Get-Command flutter -ErrorAction SilentlyContinue)) {
    Write-Host "flutter không có trong PATH. Cài Flutter SDK rồi chạy lại script này." -ForegroundColor Yellow
    exit 1
}

if (-not (Test-Path "android") -or -not (Test-Path "ios")) {
    flutter create . --project-name scandocument_mobile --org com.scandocument
}

flutter pub get

$gradle = Join-Path $root "mobile/android/app/build.gradle.kts"
if (-not (Test-Path $gradle)) { $gradle = Join-Path $root "mobile/android/app/build.gradle" }
if (Test-Path $gradle) {
    $g = Get-Content $gradle -Raw
    if ($g -notmatch "minSdk") {
        Write-Host "Kiểm tra android/app/build.gradle*: đặt minSdkVersion >= 21 cho tflite_flutter." -ForegroundColor Yellow
    }
}

Write-Host "mobile sẵn sàng: flutter run --dart-define=SCAN_API_BASE=http://10.0.2.2:8000" -ForegroundColor Green
