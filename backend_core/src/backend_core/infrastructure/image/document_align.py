from __future__ import annotations

from backend_core.application.ports import DocumentAligner


class IdentityDocumentAligner:
    """Warp/template matching — chỗ mở rộng sau; hiện tại không đổi ảnh."""

    def align(self, image_bytes: bytes) -> bytes:
        return image_bytes
