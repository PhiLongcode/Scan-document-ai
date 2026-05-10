from __future__ import annotations

from typing import Any
from uuid import UUID

from backend_core.application.ports import (
    DocumentAligner,
    FieldZone,
    ImagePreprocessor,
    ImageRegionCropper,
    ImageStore,
    MarkRecognizer,
    OcrEngine,
    SubmissionRepository,
    TemplateRegistry,
)
from backend_core.domain.errors import NotFoundError
from backend_core.domain.submission import Submission, SubmissionStatus


class ProcessSubmission:
    """align → preprocess → OCR full hoặc theo zones (text/mark)."""

    def __init__(
        self,
        repository: SubmissionRepository,
        image_store: ImageStore,
        aligner: DocumentAligner,
        preprocessor: ImagePreprocessor,
        ocr_engine: OcrEngine,
        templates: TemplateRegistry,
        region_cropper: ImageRegionCropper,
        mark_recognizer: MarkRecognizer,
        *,
        template_id: str = "default",
    ) -> None:
        self._repository = repository
        self._image_store = image_store
        self._aligner = aligner
        self._preprocessor = preprocessor
        self._ocr_engine = ocr_engine
        self._templates = templates
        self._region_cropper = region_cropper
        self._mark_recognizer = mark_recognizer
        self._template_id = template_id

    def execute(self, submission_id: UUID) -> Submission:
        submission = self._repository.get(submission_id)
        if submission is None:
            raise NotFoundError(f"Submission {submission_id} not found")

        self._repository.update_status(submission_id, SubmissionStatus.PROCESSING.value)

        raw = self._image_store.get(submission.storage_key)
        aligned = self._aligner.align(raw)
        processed = self._preprocessor.preprocess(aligned)

        zones = self._templates.list_zones(self._template_id)
        if not zones:
            extracted = self._ocr_full(processed)
        else:
            extracted = self._process_zones(processed, zones)

        self._repository.update_extracted(submission_id, extracted)
        self._repository.update_status(submission_id, SubmissionStatus.COMPLETED.value)
        result = self._repository.get(submission_id)
        assert result is not None
        return result

    def _ocr_full(self, image_bytes: bytes) -> dict[str, Any]:
        ocr_out = self._ocr_engine.recognize_image(image_bytes)
        extracted: dict[str, Any] = {
            k: {"text": v.text, "confidence": v.confidence} for k, v in ocr_out.fields.items()
        }
        if ocr_out.raw_notes:
            extracted["_raw"] = ocr_out.raw_notes
        return extracted

    def _process_zones(self, image_bytes: bytes, zones: list[FieldZone]) -> dict[str, Any]:
        out: dict[str, Any] = {}
        for z in zones:
            patch = self._region_cropper.crop_relative(image_bytes, z)
            if z.kind == "mark":
                md = self._mark_recognizer.detect(patch)
                out[z.name] = {
                    "checked": md.checked,
                    "fill_ratio": md.fill_ratio,
                    "threshold": md.threshold,
                }
            else:
                part = self._ocr_engine.recognize_image(patch)
                for field_name, val in part.fields.items():
                    key = z.name if field_name == "full" else f"{z.name}:{field_name}"
                    out[key] = {"text": val.text, "confidence": val.confidence}
                if part.raw_notes:
                    out.setdefault("_raw", {})[z.name] = part.raw_notes
        return out
