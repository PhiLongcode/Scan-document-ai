from __future__ import annotations

import cv2
import numpy as np

from backend_core.application.ports import ImagePreprocessor


class OpenCvPreprocessor:
    """Grayscale + mild CLAHE + optional gentle denoise — keeps OCR-friendly contrast."""

    def __init__(
        self,
        *,
        clahe_clip: float = 2.0,
        clahe_grid: tuple[int, int] = (8, 8),
        denoise: bool = False,
    ) -> None:
        self._clahe_clip = clahe_clip
        self._clahe_grid = clahe_grid
        self._denoise = denoise

    def preprocess(self, image_bytes: bytes) -> bytes:
        arr = np.frombuffer(image_bytes, dtype=np.uint8)
        img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
        if img is None:
            return image_bytes

        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        clahe = cv2.createCLAHE(clipLimit=self._clahe_clip, tileGridSize=self._clahe_grid)
        enhanced = clahe.apply(gray)
        if self._denoise:
            enhanced = cv2.fastNlMeansDenoising(enhanced, h=10, templateWindowSize=7, searchWindowSize=21)

        ok, encoded = cv2.imencode(".png", enhanced)
        if not ok:
            return image_bytes
        return encoded.tobytes()
