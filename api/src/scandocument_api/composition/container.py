from __future__ import annotations

from pathlib import Path

from dependency_injector import containers, providers
from sqlalchemy.orm import Session

from backend_core.application.use_cases.process_submission import ProcessSubmission
from backend_core.infrastructure.image import (
    Cv2RegionCropper,
    IdentityDocumentAligner,
    OpenCvPreprocessor,
)
from backend_core.infrastructure.ocr.mock_engine import MockOcrEngine
from backend_core.infrastructure.omr.open_cv_mark import OpenCvMarkRecognizer
from backend_core.infrastructure.persistence.repository import SqlAlchemySubmissionRepository
from backend_core.infrastructure.storage.local_file_store import LocalFileImageStore
from backend_core.infrastructure.storage.s3_image_store import S3ImageStore
from backend_core.infrastructure.template import JsonTemplateRegistry, SimpleTemplateRegistry

from scandocument_api.settings import get_settings


def _make_ocr(mode: str):
    if str(mode).lower().strip() == "paddle":
        from backend_core.infrastructure.ocr.paddle_engine import PaddleOcrEngine

        return PaddleOcrEngine()
    return MockOcrEngine()


class Container(containers.DeclarativeContainer):
    config = providers.Configuration()

    image_store = providers.Singleton(LocalFileImageStore, root=config.upload_root)
    aligner = providers.Singleton(IdentityDocumentAligner)
    preprocessor = providers.Singleton(OpenCvPreprocessor)
    region_cropper = providers.Singleton(Cv2RegionCropper)
    mark_recognizer = providers.Singleton(OpenCvMarkRecognizer)

    template_registry = providers.Singleton(SimpleTemplateRegistry)
    ocr_engine = providers.Singleton(_make_ocr, config.ocr_engine)


def build_container() -> Container:
    s = get_settings()
    c = Container()
    c.config.from_dict(
        {
            "upload_root": Path(s.upload_root),
            "ocr_engine": s.ocr_engine,
        }
    )

    if str(s.storage_backend).lower().strip() == "s3":
        c.image_store.override(
            providers.Singleton(
                S3ImageStore,
                endpoint_url=s.s3_endpoint_url,
                bucket=s.s3_bucket,
                access_key=s.s3_access_key,
                secret_key=s.s3_secret_key,
                prefix=s.s3_prefix,
            )
        )

    c.template_registry.override(providers.Object(JsonTemplateRegistry(Path(s.template_path))))

    return c


def build_process_submission(container: Container, session: Session) -> ProcessSubmission:
    s = get_settings()
    return ProcessSubmission(
        repository=SqlAlchemySubmissionRepository(session),
        image_store=container.image_store(),
        aligner=container.aligner(),
        preprocessor=container.preprocessor(),
        ocr_engine=container.ocr_engine(),
        templates=container.template_registry(),
        region_cropper=container.region_cropper(),
        mark_recognizer=container.mark_recognizer(),
        template_id=s.active_template_id,
    )
