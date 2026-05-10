"""SSE stream — Redis pub/sub (publish từ API upload và Celery OCR xong)."""

from __future__ import annotations

import redis
from fastapi import APIRouter
from fastapi.responses import StreamingResponse

from scandocument_api.realtime import EVENTS_CHANNEL
from scandocument_api.settings import get_settings

router = APIRouter(tags=["events"])


@router.get("/v1/events/stream")
def submission_events_stream():
    settings = get_settings()

    def event_stream():
        r = redis.from_url(settings.redis_url, decode_responses=True)
        p = r.pubsub()
        p.subscribe(EVENTS_CHANNEL)
        yield 'data: {"type":"connected"}\n\n'
        try:
            while True:
                msg = p.get_message(ignore_subscribe_messages=True, timeout=25.0)
                if msg is None:
                    yield ": ping\n\n"
                elif msg.get("type") == "message" and msg.get("data"):
                    yield f"data: {msg['data']}\n\n"
        finally:
            try:
                p.close()
            finally:
                r.close()

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
