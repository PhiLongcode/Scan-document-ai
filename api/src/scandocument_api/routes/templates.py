from __future__ import annotations

from fastapi import APIRouter, Depends

from backend_core.application.ports import FieldZone

from scandocument_api.composition.container import Container
from scandocument_api.deps import get_container_dep

router = APIRouter(prefix="/v1/templates", tags=["templates"])


def _zone_payload(z: FieldZone) -> dict:
    return {
        "name": z.name,
        "kind": z.kind,
        "x": z.x,
        "y": z.y,
        "w": z.w,
        "h": z.h,
    }


@router.get("/catalog")
def list_templates(container: Container = Depends(get_container_dep)):
    reg = container.template_registry()
    return {"templates": [{"id": tid} for tid in reg.list_template_ids()]}


@router.get("/{template_id}")
def describe_template(template_id: str, container: Container = Depends(get_container_dep)):
    reg = container.template_registry()
    zones = reg.list_zones(template_id)
    return {"template_id": template_id, "zones": [_zone_payload(z) for z in zones]}
