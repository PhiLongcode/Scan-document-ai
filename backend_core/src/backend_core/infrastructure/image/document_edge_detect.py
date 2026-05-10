"""Phát hiện viền tài liệu (contour gần tứ giác) — OpenCV."""

from __future__ import annotations

from dataclasses import dataclass

import cv2
import numpy as np


@dataclass(slots=True)
class DocumentDetectionResult:
    """BBox trục song song bao ngoài tứ giác tìm được, tọa độ chuẩn hoá 0–1."""

    x: float
    y: float
    w: float
    h: float
    confidence: float
    quad_normalized: list[list[float]] | None = None  # [[x,y],...] 0–1 nếu có


def detect_document_bbox_normalized(image_bytes: bytes) -> DocumentDetectionResult:
    """
    Tìm contour lớn có dạng tứ giác; trả bbox AABB và (tuỳ chọn) 4 đỉnh chuẩn hoá.
    Fallback: toàn ảnh nếu không tìm thấy.
    """
    arr = np.frombuffer(image_bytes, dtype=np.uint8)
    img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    if img is None:
        return DocumentDetectionResult(0.0, 0.0, 1.0, 1.0, 0.0, None)

    h0, w0 = img.shape[:2]
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    gray = cv2.GaussianBlur(gray, (5, 5), 0)
    edges = cv2.Canny(gray, 50, 150)
    edges = cv2.dilate(edges, np.ones((3, 3), np.uint8), iterations=1)

    contours, _ = cv2.findContours(edges, cv2.RETR_LIST, cv2.CHAIN_APPROX_SIMPLE)
    contours = sorted(contours, key=cv2.contourArea, reverse=True)[:20]

    best_quad: np.ndarray | None = None
    best_area = 0.0

    for cnt in contours:
        peri = cv2.arcLength(cnt, True)
        if peri < 1e-6:
            continue
        for eps in (0.01, 0.02, 0.03, 0.04):
            approx = cv2.approxPolyDP(cnt, eps * peri, True)
            if len(approx) == 4 and cv2.isContourConvex(approx):
                area = cv2.contourArea(approx)
                if area > best_area and area > w0 * h0 * 0.05:
                    best_area = float(area)
                    best_quad = approx.reshape(4, 2)
                    break

    if best_quad is None:
        return DocumentDetectionResult(0.0, 0.0, 1.0, 1.0, 0.0, None)

    xs = best_quad[:, 0]
    ys = best_quad[:, 1]
    x1, x2 = float(xs.min()), float(xs.max())
    y1, y2 = float(ys.min()), float(ys.max())
    conf = min(1.0, best_area / float(w0 * h0))

    quad_n = [[float(px) / w0, float(py) / h0] for px, py in best_quad]

    return DocumentDetectionResult(
        x=x1 / w0,
        y=y1 / h0,
        w=(x2 - x1) / w0,
        h=(y2 - y1) / h0,
        confidence=conf,
        quad_normalized=quad_n,
    )
