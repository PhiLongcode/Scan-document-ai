"""Nén ảnh upload (JPEG) để giảm dung lượng lưu trữ — OpenCV."""

from __future__ import annotations

import cv2
import numpy as np


def compress_image_bytes(
    data: bytes,
    *,
    max_long_edge: int = 1600,
    jpeg_quality: int = 82,
) -> bytes:
    """
    Giải mã ảnh, giữ tỉ lệ, scale theo cạnh dài tối đa, xuất JPEG.
    Ảnh đã nhỏ hơn ngưỡng chỉ tái mã hóa JPEG với chất lượng chỉ định.
    """
    if max_long_edge <= 0:
        return data
    q = max(40, min(95, int(jpeg_quality)))

    arr = np.frombuffer(data, dtype=np.uint8)
    img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    if img is None:
        return data

    h, w = img.shape[:2]
    longest = max(h, w)
    if longest > max_long_edge:
        scale = max_long_edge / float(longest)
        img = cv2.resize(img, (int(w * scale), int(h * scale)), interpolation=cv2.INTER_AREA)

    ok, buf = cv2.imencode(".jpg", img, [int(cv2.IMWRITE_JPEG_QUALITY), q])
    if not ok:
        return data
    return buf.tobytes()
