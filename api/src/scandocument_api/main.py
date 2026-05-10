from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend_core.infrastructure.persistence.models import Base
from backend_core.infrastructure.storage.s3_image_store import ensure_bucket

from scandocument_api.deps import get_engine
from scandocument_api.routes.export import router as export_router
from scandocument_api.routes.submissions import router as submissions_router
from scandocument_api.routes.templates import router as templates_router
from scandocument_api.routes.events import router as events_router
from scandocument_api.routes.tools import router as tools_router
from scandocument_api.settings import get_settings


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=get_engine())
    settings = get_settings()
    if str(settings.storage_backend).lower().strip() == "s3":
        import boto3

        client = boto3.client(
            "s3",
            endpoint_url=settings.s3_endpoint_url,
            aws_access_key_id=settings.s3_access_key,
            aws_secret_access_key=settings.s3_secret_key,
        )
        assert settings.s3_bucket is not None
        ensure_bucket(client, settings.s3_bucket)
    yield


app = FastAPI(title="Scan Document API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(submissions_router)
app.include_router(templates_router)
app.include_router(export_router)
app.include_router(tools_router)
app.include_router(events_router)


@app.get("/health")
def health():
    return {"status": "ok"}
