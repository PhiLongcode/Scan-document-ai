$ErrorActionPreference = "Stop"
Set-Location (Split-Path $PSScriptRoot -Parent)

python -m celery -A scandocument_api.celery_app:celery_app worker -l INFO
