from __future__ import annotations

from pathlib import Path
from uuid import uuid4

from backend_core.domain.errors import StorageError


class LocalFileImageStore:
    def __init__(self, root: Path) -> None:
        self._root = root
        self._root.mkdir(parents=True, exist_ok=True)

    def put(self, data: bytes, key: str | None = None) -> str:
        storage_key = key or str(uuid4())
        path = self._root / storage_key
        path.parent.mkdir(parents=True, exist_ok=True)
        try:
            path.write_bytes(data)
        except OSError as e:
            raise StorageError(str(e)) from e
        return storage_key

    def get(self, key: str) -> bytes:
        path = self._root / key
        if not path.is_file():
            raise StorageError(f"Missing object: {key}")
        try:
            return path.read_bytes()
        except OSError as e:
            raise StorageError(str(e)) from e
