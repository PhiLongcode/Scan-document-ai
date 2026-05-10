from __future__ import annotations

import cv2
import numpy as np

from backend_core.application.ports import FieldZone, ImageRegionCropper


class Cv2RegionCropper:
    def crop_relative(self, image_bytes: bytes, zone: FieldZone) -> bytes:
        arr = np.frombuffer(image_bytes, dtype=np.uint8)
        img = cv2.imdecode(arr, cv2.IMREAD_UNCHANGED)
        if img is None:
            return image_bytes
        h, w = img.shape[:2]
        x0 = max(0, int(zone.x * w))
        y0 = max(0, int(zone.y * h))
        x1 = min(w, int((zone.x + zone.w) * w))
        y1 = min(h, int((zone.y + zone.h) * h))
        if x1 <= x0 or y1 <= y0:
            return image_bytes
        crop = img[y0:y1, x0:x1]
        ok, encoded = cv2.imencode(".png", crop)
        if not ok:
            return image_bytes
        return encoded.tobytes()
