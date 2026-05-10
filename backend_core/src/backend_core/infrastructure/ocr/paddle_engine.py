from __future__ import annotations

from typing import Any

import cv2
import numpy as np

from backend_core.application.ports import OcrEngine, OcrFieldResult, OcrResult

try:
    from paddleocr import PaddleOCR
except ImportError as e:  # pragma: no cover
    raise ImportError("Install backend-core[paddle] for PaddleOcrEngine.") from e


class PaddleOcrEngine:
    """Local PaddleOCR recognizer — use lang ví dụ vietnamese."""

    def __init__(self, *, lang: str = "vietnamese", **kwargs: Any) -> None:
        self._ocr = PaddleOCR(lang=lang, **kwargs)

    def recognize_image(self, image_bytes: bytes, language_hint: str = "vi") -> OcrResult:
        _ = language_hint
        nparr = np.frombuffer(image_bytes, dtype=np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        if img is None:
            return OcrResult(
                fields={"full": OcrFieldResult(text="", confidence=0.0)},
                raw_notes={"engine": "paddleocr", "error": "imdecode_failed"},
            )

        result = self._ocr.ocr(img, cls=False)
        lines: list[str] = []
        scores: list[float] = []
        if result and result[0]:
            for item in result[0]:
                if not item or len(item) < 2:
                    continue
                _box, txt_score = item[0], item[1]
                _ = _box
                if isinstance(txt_score, (list, tuple)) and len(txt_score) >= 2:
                    text, score = txt_score[0], float(txt_score[1] or 0.0)
                    lines.append(str(text))
                    scores.append(score)

        text = " ".join(lines).strip() or "(trống)"
        conf = sum(scores) / len(scores) if scores else 0.0
        return OcrResult(
            fields={"full": OcrFieldResult(text=text, confidence=conf)},
            raw_notes={"engine": "paddleocr"},
        )
