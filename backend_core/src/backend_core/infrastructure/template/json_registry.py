from __future__ import annotations

import json
from pathlib import Path

from backend_core.application.ports import FieldZone, TemplateRegistry


class JsonTemplateRegistry(TemplateRegistry):
    """Đọc `default.template.json` (hoặc thư mục *.template.json)."""

    def __init__(self, path: Path) -> None:
        self._path = path
        self._zones_by_id: dict[str, list[FieldZone]] = {}
        self._load()

    def _load(self) -> None:
        if not self._path.exists():
            return

        paths: list[Path] = []
        if self._path.is_dir():
            paths = sorted(self._path.glob("*.template.json"))
        else:
            paths = [self._path]

        for fp in paths:
            try:
                data = json.loads(fp.read_text(encoding="utf-8"))
            except (OSError, json.JSONDecodeError):
                continue
            tid = str(data.get("template_id") or fp.stem.replace(".template", ""))
            zones_raw = data.get("zones") or []
            zones: list[FieldZone] = []
            for z in zones_raw:
                if not isinstance(z, dict):
                    continue
                zones.append(
                    FieldZone(
                        name=str(z["name"]),
                        x=float(z["x"]),
                        y=float(z["y"]),
                        w=float(z["w"]),
                        h=float(z["h"]),
                        kind=str(z.get("kind", "text")),
                    )
                )
            self._zones_by_id[tid] = zones

    def list_template_ids(self) -> list[str]:
        ids = sorted(self._zones_by_id.keys())
        return ids if ids else ["default"]

    def list_zones(self, template_id: str) -> list[FieldZone]:
        return list(self._zones_by_id.get(template_id, []))
