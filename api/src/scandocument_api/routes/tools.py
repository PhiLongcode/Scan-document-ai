"""Công cụ: phát hiện viền tài liệu cho editor template."""

from __future__ import annotations

from fastapi import APIRouter, File, HTTPException, UploadFile

from backend_core.infrastructure.image.document_edge_detect import detect_document_bbox_normalized

router = APIRouter(prefix="/v1/tools", tags=["tools"])


@router.post("/detect-document")
async def detect_document(file: UploadFile = File(...)):
    """Trả bbox + quad chuẩn hoá (0–1) từ ảnh form/phiếu."""
    data = await file.read()
    if not data:
        raise HTTPException(status_code=400, detail="Empty file")

    r = detect_document_bbox_normalized(data)
    return {
        "normalized": {
            "x": r.x,
            "y": r.y,
            "w": r.w,
            "h": r.h,
            "confidence": r.confidence,
        },
        "quad_normalized": r.quad_normalized,
    }
