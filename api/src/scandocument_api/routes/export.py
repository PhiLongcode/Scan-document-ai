from __future__ import annotations

import csv
import io
import json
from typing import Any

from fastapi import APIRouter, Depends, Response
from fastapi.responses import StreamingResponse
from openpyxl import Workbook
from sqlalchemy.orm import Session

from backend_core.infrastructure.persistence.repository import SqlAlchemySubmissionRepository

from scandocument_api.deps import get_session

router = APIRouter(prefix="/v1/export", tags=["export"])


def _rows(session: Session, limit: int) -> list[dict[str, Any]]:
    repo = SqlAlchemySubmissionRepository(session)
    items = repo.list_recent(limit=limit)
    out: list[dict[str, Any]] = []
    for s in items:
        out.append(
            {
                "id": str(s.id),
                "status": s.status.value,
                "storage_key": s.storage_key,
                "extracted": s.extracted,
                "error_message": s.error_message,
            }
        )
    return out


@router.get("/submissions.csv")
def export_csv(
    limit: int = 500,
    session: Session = Depends(get_session),
):
    buf = io.StringIO()
    fieldnames = ["id", "status", "storage_key", "extracted_json", "error_message"]
    w = csv.DictWriter(buf, fieldnames=fieldnames)
    w.writeheader()
    for row in _rows(session, limit):
        flat = dict(row)
        flat["extracted_json"] = json.dumps(flat.get("extracted"), ensure_ascii=False)
        flat.pop("extracted", None)
        w.writerow(
            {
                "id": flat["id"],
                "status": flat["status"],
                "storage_key": flat["storage_key"],
                "extracted_json": flat["extracted_json"],
                "error_message": flat.get("error_message") or "",
            }
        )

    payload = ("\ufeff" + buf.getvalue()).encode("utf-8")  # Excel-friendly BOM
    return StreamingResponse(io.BytesIO(payload), media_type="text/csv; charset=utf-8")


@router.get("/submissions.json")
def export_json(
    limit: int = 500,
    session: Session = Depends(get_session),
):
    data = _rows(session, limit)
    body = json.dumps(data, ensure_ascii=False, indent=2).encode("utf-8")
    return StreamingResponse(io.BytesIO(body), media_type="application/json; charset=utf-8")


@router.get("/submissions.xlsx")
def export_xlsx(
    limit: int = 500,
    session: Session = Depends(get_session),
):
    wb = Workbook()
    ws = wb.active
    ws.title = "submissions"
    ws.append(["id", "status", "storage_key", "extracted_json", "error_message"])
    for row in _rows(session, limit):
        ws.append(
            [
                row["id"],
                row["status"],
                row["storage_key"],
                json.dumps(row["extracted"], ensure_ascii=False),
                row.get("error_message") or "",
            ]
        )
    bio = io.BytesIO()
    wb.save(bio)
    bio.seek(0)
    headers = {"Content-Disposition": 'attachment; filename="submissions.xlsx"'}
    return Response(content=bio.getvalue(), media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", headers=headers)
