# Mở nhiều cửa sổ PowerShell: infra (docker), API, worker, web.
# Yêu cầu: Docker Desktop, Python deps (pip install -r requirements-dev.txt), Node (web).
# Mobile: chạy riêng scripts/bootstrap-mobile.ps1 rồi scripts/run-mobile-android-emulator.ps1

$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent

Write-Host "1) Docker Compose (Postgres, Redis, MinIO)..." -ForegroundColor Cyan
try {
    Set-Location $root
    docker compose -f compose.yaml up -d
    docker compose -f compose.yaml ps
} catch {
    Write-Host "Docker lỗi — bật Docker Desktop và chạy: scripts\run-infra.ps1" -ForegroundColor Yellow
}

$shellExe = if (Get-Command pwsh -ErrorAction SilentlyContinue) {
    (Get-Command pwsh).Source
} else {
    (Get-Command powershell).Source
}

Start-Process $shellExe -ArgumentList @(
    "-NoExit", "-Command",
    "Set-Location `"$root`"; python -m uvicorn scandocument_api.main:app --reload --host 0.0.0.0 --port 8000"
) -WorkingDirectory $root

Start-Sleep -Seconds 1

Start-Process $shellExe -ArgumentList @(
    "-NoExit", "-Command",
    "Set-Location `"$root`"; python -m celery -A scandocument_api.celery_app:celery_app worker -l INFO"
) -WorkingDirectory $root

Start-Sleep -Seconds 1

$webCmd = @"
Set-Location `"$root\web`"
if (-not `$env:NEXT_PUBLIC_SCAN_API) { `$env:NEXT_PUBLIC_SCAN_API = 'http://127.0.0.1:8000' }
if (-not (Test-Path node_modules)) { npm install }
npm run dev
"@
Start-Process $shellExe -ArgumentList @("-NoExit", "-Command", $webCmd) -WorkingDirectory $root

Write-Host ""
Write-Host "Đã mở 3 cửa sổ: API :8000, Celery worker, Web :3000" -ForegroundColor Green
Write-Host "  Docs API: http://127.0.0.1:8000/docs" -ForegroundColor Gray
Write-Host "  Admin:    http://localhost:3000/admin" -ForegroundColor Gray
Write-Host "Mobile (sau khi có Flutter + android/): .\scripts\run-mobile-android-emulator.ps1" -ForegroundColor Gray
