from functools import lru_cache
from pathlib import Path

from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_prefix="SCAN_", env_file=".env", extra="ignore")

    database_url: str = "postgresql+psycopg2://scandoc:scandoc@localhost:5432/scandocument"
    redis_url: str = "redis://localhost:6379/0"
    upload_root: Path = Path("./data/uploads")
    # Nén JPEG + resize trước khi lưu (S3/MinIO/local)
    upload_max_long_edge: int = 1600
    upload_jpeg_quality: int = 82

    ocr_engine: str = "mock"

    template_path: Path = Path("./config/templates/default.template.json")
    active_template_id: str = "default"

    storage_backend: str = "local"  # local | s3

    s3_endpoint_url: str | None = None
    s3_bucket: str | None = None
    s3_access_key: str | None = None
    s3_secret_key: str | None = None
    s3_prefix: str = ""

    public_api_base_url: str = "http://127.0.0.1:8000"

    @model_validator(mode="after")
    def _validate_s3(self):
        if str(self.storage_backend).lower().strip() == "s3":
            missing = [
                name
                for name, val in (
                    ("s3_endpoint_url", self.s3_endpoint_url),
                    ("s3_bucket", self.s3_bucket),
                    ("s3_access_key", self.s3_access_key),
                    ("s3_secret_key", self.s3_secret_key),
                )
                if not val
            ]
            if missing:
                raise ValueError(f"S3 backend requires env: {', '.join(missing)}")
        return self


@lru_cache
def get_settings() -> Settings:
    return Settings()


def clear_settings_cache() -> None:
    get_settings.cache_clear()
