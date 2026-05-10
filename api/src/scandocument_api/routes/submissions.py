from __future__ import annotations

import io
from typing import Any
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, UploadFile
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from backend_core.domain.submission import Submission
from backend_core.domain.validation import collect_validation_warnings
from backend_core.infrastructure.image.upload_compress import compress_image_bytes
from backend_core.infrastructure.persistence.repository import SqlAlchemySubmissionRepository

from scandocument_api.composition.container import Container
from scandocument_api.deps import get_container_dep, get_session
from scandocument_api.realtime import publish_event
from scandocument_api.settings import get_settings
from scandocument_api.tasks import process_submission_task

router = APIRouter(prefix="/v1/submissions", tags=["submissions"])


def _sniff_media(data: bytes) -> str:
    if data.startswith(b"\xff\xd8"):
        return "image/jpeg"
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png"
    return "application/octet-stream"


class SubmissionOut(BaseModel):
    id: UUID
    storage_key: str
    status: str
    extracted: dict | None = None
    error_message: str | None = None
    validation_warnings: dict[str, list[str]] = Field(default_factory=dict)

    @classmethod
    def from_domain(cls, s: Submission, *, with_validation: bool = False) -> SubmissionOut:
        warns: dict[str, list[str]] = {}
        if with_validation:
            warns = collect_validation_warnings(s.extracted if isinstance(s.extracted, dict) else None)
        return cls(
            id=s.id,
            storage_key=s.storage_key,
            status=s.status.value,
            extracted=s.extracted,
            error_message=s.error_message,
            validation_warnings=warns,
        )


class PatchSubmissionBody(BaseModel):
    extracted_patch: dict[str, Any]


@router.post("", response_model=SubmissionOut)
async def upload_submission(
    file: UploadFile,
    session: Session = Depends(get_session),
    container: Container = Depends(get_container_dep),
):
    data = await file.read()
    if not data:
        raise HTTPException(status_code=400, detail="Empty file")

    settings = get_settings()
    data = compress_image_bytes(
        data,
        max_long_edge=settings.upload_max_long_edge,
        jpeg_quality=settings.upload_jpeg_quality,
    )

    storage_key = container.image_store().put(data)
    repo = SqlAlchemySubmissionRepository(session)
    sub = repo.add(storage_key)
    session.commit()

    publish_event(
        {
            "type": "submission_new",
            "submission_id": str(sub.id),
            "status": sub.status.value,
        }
    )

    process_submission_task.delay(str(sub.id))
    return SubmissionOut.from_domain(sub)


@router.get("", response_model=list[SubmissionOut])
def list_submissions(
    limit: int = 50,
    status_filter: str | None = None,
    session: Session = Depends(get_session),
):
    repo = SqlAlchemySubmissionRepository(session)
    items = repo.list_recent(limit=limit, status_filter=status_filter)
    return [SubmissionOut.from_domain(s) for s in items]


@router.get("/{submission_id}", response_model=SubmissionOut)
def get_submission(
    submission_id: UUID,
    session: Session = Depends(get_session),
):
    repo = SqlAlchemySubmissionRepository(session)
    row = repo.get(submission_id)
    if row is None:
        raise HTTPException(status_code=404, detail="Not found")
    return SubmissionOut.from_domain(row, with_validation=True)


@router.get("/{submission_id}/file")
def get_submission_file(
    submission_id: UUID,
    session: Session = Depends(get_session),
    container: Container = Depends(get_container_dep),
):
    repo = SqlAlchemySubmissionRepository(session)
    row = repo.get(submission_id)
    if row is None:
        raise HTTPException(status_code=404, detail="Not found")

    blob = container.image_store().get(row.storage_key)
    media = _sniff_media(blob)
    return StreamingResponse(io.BytesIO(blob), media_type=media)


@router.patch("/{submission_id}", response_model=SubmissionOut)
def patch_submission(
    submission_id: UUID,
    body: PatchSubmissionBody,
    session: Session = Depends(get_session),
):
    repo = SqlAlchemySubmissionRepository(session)
    row = repo.get(submission_id)
    if row is None:
        raise HTTPException(status_code=404, detail="Not found")

    repo.merge_extracted(submission_id, body.extracted_patch)
    session.commit()
    updated = repo.get(submission_id)
    assert updated is not None
    return SubmissionOut.from_domain(updated, with_validation=True)


@router.post("/{submission_id}/reprocess", response_model=SubmissionOut)
def reprocess_submission(
    submission_id: UUID,
    session: Session = Depends(get_session),
):
    repo = SqlAlchemySubmissionRepository(session)
    row = repo.get(submission_id)
    if row is None:
        raise HTTPException(status_code=404, detail="Not found")
    session.commit()
    process_submission_task.delay(str(submission_id))
    return SubmissionOut.from_domain(row)
