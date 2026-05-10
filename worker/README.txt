Worker (Celery)
---------------
Requires Redis and packages from requirements-dev.txt.

From repo root:
  .\worker\run-worker.ps1

Or:
  python -m celery -A scandocument_api.celery_app:celery_app worker -l INFO
