from __future__ import annotations

from uuid import uuid4

_import_error: ImportError | None = None

try:
    import boto3
    from botocore.exceptions import ClientError  # noqa: PERF203
except ImportError as e:  # pragma: no cover
    boto3 = None  # type: ignore[assignment,misc]
    ClientError = Exception  # type: ignore[assignment,misc]
    _import_error = e


def ensure_bucket(client, bucket: str) -> None:
    if boto3 is None:
        raise ImportError("Install boto3 to use MinIO/S3.") from _import_error
    try:
        client.head_bucket(Bucket=bucket)
    except ClientError:  # type: ignore[misc]
        client.create_bucket(Bucket=bucket)


class S3ImageStore:
    """Lưu file qua MinIO / S3-compatible (boto3)."""

    def __init__(
        self,
        *,
        endpoint_url: str,
        bucket: str,
        access_key: str,
        secret_key: str,
        prefix: str = "",
    ) -> None:
        if boto3 is None:
            raise ImportError("Install boto3 to use S3ImageStore.") from _import_error

        self._bucket = bucket
        self._prefix = prefix.strip().strip("/")
        self._client = boto3.client(
            "s3",
            endpoint_url=endpoint_url,
            aws_access_key_id=access_key,
            aws_secret_access_key=secret_key,
        )

    def put(self, data: bytes, key: str | None = None) -> str:
        storage_key = key or str(uuid4())
        object_key = f"{self._prefix}/{storage_key}" if self._prefix else storage_key
        self._client.put_object(Bucket=self._bucket, Key=object_key, Body=data)
        return object_key

    def get(self, key: str) -> bytes:
        resp = self._client.get_object(Bucket=self._bucket, Key=key)
        return resp["Body"].read()
