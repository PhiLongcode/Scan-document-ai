from __future__ import annotations

import traceback
from uuid import UUID

from backend_core.application.use_cases.process_submission import ProcessSubmission
from backend_core.domain.errors import NotFoundError
from backend_core.domain.submission import SubmissionStatus
from backend_core.infrastructure.persistence.repository import SqlAlchemySubmissionRepository

from scandocument_api.celery_app import celery_app
from scandocument_api.composition.container import build_process_submission
from scandocument_api.deps import get_container, get_session_factory
from scandocument_api.realtime import publish_event


def _run_use_case(uc: ProcessSubmission, submission_id: UUID) -> None:
    uc.execute(submission_id)


@celery_app.task(name="scandocument.process_submission")
def process_submission_task(submission_id: str) -> None:
    factory = get_session_factory()
    session = factory()
    try:
        uc = build_process_submission(get_container(), session)
        try:
            _run_use_case(uc, UUID(submission_id))
        except NotFoundError:
            session.rollback()
            raise
        session.commit()
        publish_event(
            {
                "type": "submission_updated",
                "submission_id": submission_id,
                "status": SubmissionStatus.COMPLETED.value,
            }
        )
    except Exception as exc:  # noqa: BLE001
        session.rollback()
        err_session = factory()
        try:
            repo = SqlAlchemySubmissionRepository(err_session)
            repo.update_status(
                UUID(submission_id),
                SubmissionStatus.FAILED.value,
                message=f"{exc!s}\n{traceback.format_exc()}",
            )
            err_session.commit()
            publish_event(
                {
                    "type": "submission_updated",
                    "submission_id": submission_id,
                    "status": SubmissionStatus.FAILED.value,
                }
            )
        finally:
            err_session.close()
        raise
    finally:
        session.close()
