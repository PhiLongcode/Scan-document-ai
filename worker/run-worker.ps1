$ErrorActionPreference = "Stop"
& (Join-Path (Split-Path $PSScriptRoot -Parent) "scripts\run-worker.ps1")
