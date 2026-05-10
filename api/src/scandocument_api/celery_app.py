from celery import Celery

from scandocument_api.settings import get_settings


def create_celery() -> Celery:
    settings = get_settings()
    app = Celery(
        "scandocument",
        broker=settings.redis_url,
        backend=settings.redis_url,
    )
    app.conf.task_default_queue = "documents"
    return app


celery_app = create_celery()

# Loads task decorators side effects once `celery_app` exists.
from scandocument_api import tasks  # noqa: E402,F401
