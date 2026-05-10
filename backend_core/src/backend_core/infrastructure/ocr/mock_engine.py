from __future__ import annotations

from backend_core.application.ports import OcrEngine, OcrFieldResult, OcrResult


class MockOcrEngine:
    """Dev stub: replace with PaddleOcrEngine when `pip install backend-core[paddle]`."""

    def recognize_image(self, image_bytes: bytes, language_hint: str = "vi") -> OcrResult:
        _ = language_hint
        placeholder = "(OCR stub — đặt PaddleOcrEngine trong api/worker để nhận dạng tiếng Việt)"
        _ = len(image_bytes)
        return OcrResult(
            fields={"full": OcrFieldResult(text=placeholder, confidence=0.0)},
            raw_notes={"engine": "mock"},
        )
