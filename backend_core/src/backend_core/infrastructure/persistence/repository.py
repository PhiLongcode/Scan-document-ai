from __future__ import annotations

from datetime import UTC, datetime
from typing import Any
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from backend_core.domain.submission import Submission, SubmissionStatus
from backend_core.infrastructure.persistence.models import SubmissionRow


class SqlAlchemySubmissionRepository:
    def __init__(self, session: Session) -> None:
        self._session = session

    def get(self, submission_id: UUID) -> Submission | None:
        row = self._session.get(SubmissionRow, submission_id)
        if row is None:
            return None
        return self._to_domain(row)

    def add(self, storage_key: str) -> Submission:
        row = SubmissionRow(storage_key=storage_key, status=SubmissionStatus.RECEIVED.value)
        self._session.add(row)
        self._session.flush()
        return self._to_domain(row)

    def update_status(self, submission_id: UUID, status: str, message: str | None = None) -> None:
        row = self._session.get(SubmissionRow, submission_id)
        if row is None:
            return
        row.status = status
        row.error_message = message
        row.updated_at = datetime.now(UTC)
        self._session.flush()

    def update_extracted(self, submission_id: UUID, extracted: dict[str, Any]) -> None:
        row = self._session.get(SubmissionRow, submission_id)
        if row is None:
            return
        row.extracted = extracted
        row.updated_at = datetime.now(UTC)
        self._session.flush()

    def merge_extracted(self, submission_id: UUID, extracted_patch: dict[str, Any]) -> None:
        row = self._session.get(SubmissionRow, submission_id)
        if row is None:
            return
        base: dict[str, Any] = dict(row.extracted or {})
        base.update(extracted_patch)
        row.extracted = base
        row.updated_at = datetime.now(UTC)
        self._session.flush()

    @staticmethod
    def _to_domain(row: SubmissionRow) -> Submission:
        return Submission(
            id=row.id,
            storage_key=row.storage_key,
            status=SubmissionStatus(row.status),
            extracted=row.extracted,
            error_message=row.error_message,
            created_at=row.created_at,
            updated_at=row.updated_at,
        )

    def list_recent(self, limit: int = 50, status_filter: str | None = None) -> list[Submission]:
        stmt = select(SubmissionRow)
        if status_filter:
            stmt = stmt.where(SubmissionRow.status == status_filter)
        stmt = stmt.order_by(SubmissionRow.created_at.desc()).limit(limit)
        rows = self._session.scalars(stmt).all()
        return [self._to_domain(r) for r in rows]
