# FastAPI — chạy từ root repo (đọc .env).
$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent
Set-Location $root
if (-not (Test-Path "data/uploads")) { New-Item -ItemType Directory -Force -Path "data/uploads" | Out-Null }
python -m uvicorn scandocument_api.main:app --reload --host 0.0.0.0 --port 8000
