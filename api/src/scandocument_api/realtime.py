"""Redis pub/sub cho SSE — đồng bộ gần realtime giữa mobile upload và admin web."""

from __future__ import annotations

import json
from typing import Any

import redis

from scandocument_api.settings import get_settings

EVENTS_CHANNEL = "scandocument:events"


def publish_event(payload: dict[str, Any]) -> None:
    """Gọi từ API hoặc Celery worker (sync)."""
    settings = get_settings()
    r = redis.from_url(settings.redis_url, decode_responses=True)
    try:
        r.publish(EVENTS_CHANNEL, json.dumps(payload, ensure_ascii=False))
    finally:
        r.close()
