from __future__ import annotations

import cv2
import numpy as np

from backend_core.application.ports import MarkDetection


class OpenCvMarkRecognizer:
    """Tỉ lệ pixel tối sau Otsu để đo mức 'tích' ô vuông."""

    def __init__(self, *, checked_threshold: float = 0.22) -> None:
        self._checked_threshold = checked_threshold

    def detect(self, image_bytes: bytes) -> MarkDetection:
        arr = np.frombuffer(image_bytes, dtype=np.uint8)
        img = cv2.imdecode(arr, cv2.IMREAD_GRAYSCALE)
        if img is None:
            return MarkDetection(checked=False, fill_ratio=0.0, threshold=self._checked_threshold)

        blurred = cv2.GaussianBlur(img, (3, 3), 0)
        _, bw = cv2.threshold(blurred, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU)
        ratio = float((bw > 0).mean())
        checked = ratio >= self._checked_threshold
        return MarkDetection(
            checked=checked,
            fill_ratio=ratio,
            threshold=self._checked_threshold,
        )
