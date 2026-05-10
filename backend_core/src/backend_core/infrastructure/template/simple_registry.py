from __future__ import annotations

from backend_core.application.ports import FieldZone, TemplateRegistry


class SimpleTemplateRegistry(TemplateRegistry):
    """In-memory registry; empty zones => full-frame OCR trong ProcessSubmission."""

    def __init__(self, zones_by_template: dict[str, list[FieldZone]] | None = None) -> None:
        self._zones = zones_by_template or {}

    def list_template_ids(self) -> list[str]:
        ids = sorted(self._zones.keys())
        return ids if ids else ["default"]

    def list_zones(self, template_id: str) -> list[FieldZone]:
        return list(self._zones.get(template_id, []))
