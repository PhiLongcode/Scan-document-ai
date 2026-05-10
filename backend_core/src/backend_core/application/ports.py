from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Protocol
from uuid import UUID

from backend_core.domain.submission import Submission


@dataclass(slots=True)
class FieldZone:
    """Bounding box normalized 0–1 sau bước align + preprocess."""

    name: str
    x: float
    y: float
    w: float
    h: float
    kind: str = "text"  # text | mark


@dataclass(slots=True)
class OcrFieldResult:
    text: str
    confidence: float


@dataclass(slots=True)
class OcrResult:
    fields: dict[str, OcrFieldResult]
    raw_notes: dict[str, Any] | None = None


@dataclass(slots=True)
class MarkDetection:
    checked: bool
    fill_ratio: float
    threshold: float


class OcrEngine(Protocol):
    def recognize_image(self, image_bytes: bytes, language_hint: str = "vi") -> OcrResult:
        ...


class ImagePreprocessor(Protocol):
    def preprocess(self, image_bytes: bytes) -> bytes:
        ...


class DocumentAligner(Protocol):
    """Perspective/template warp — MVP: identity."""

    def align(self, image_bytes: bytes) -> bytes:
        ...


class ImageStore(Protocol):
    def put(self, data: bytes, key: str | None = None) -> str:
        """Persist bytes; return storage key."""

    def get(self, key: str) -> bytes:
        ...


class SubmissionRepository(Protocol):
    def get(self, submission_id: UUID) -> Submission | None:
        ...

    def add(self, storage_key: str) -> Submission:
        ...

    def update_status(self, submission_id: UUID, status: str, message: str | None = None) -> None:
        ...

    def update_extracted(self, submission_id: UUID, extracted: dict[str, Any]) -> None:
        ...

    def merge_extracted(self, submission_id: UUID, extracted_patch: dict[str, Any]) -> None:
        """Shallow-merge keys vào extracted hiện tại."""

    def list_recent(self, limit: int = 50, status_filter: str | None = None) -> list[Submission]:
        ...


class TemplateRegistry(Protocol):
    """Field zones để OCR/OMR; rỗng => một lần OCR full frame."""

    def list_template_ids(self) -> list[str]:
        ...

    def list_zones(self, template_id: str) -> list[FieldZone]:
        ...


class ImageRegionCropper(Protocol):
    def crop_relative(self, image_bytes: bytes, zone: FieldZone) -> bytes:
        ...


class MarkRecognizer(Protocol):
    """Nhận diện ô tick (ảnh crop)."""

    def detect(self, image_bytes: bytes) -> MarkDetection:
        ...
