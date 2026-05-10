# Next.js admin — đặt NEXT_PUBLIC_SCAN_API trỏ API.
$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent
Set-Location (Join-Path $root "web")
if (-not $env:NEXT_PUBLIC_SCAN_API) {
    $env:NEXT_PUBLIC_SCAN_API = "http://127.0.0.1:8000"
}
if (-not (Test-Path "node_modules")) {
    npm install
}
npm run dev
