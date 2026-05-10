# Khởi động Postgres, Redis, MinIO — cần Docker Desktop đang chạy.
$ErrorActionPreference = "Stop"
Set-Location (Split-Path $PSScriptRoot -Parent)
docker compose -f compose.yaml up -d
docker compose -f compose.yaml ps
