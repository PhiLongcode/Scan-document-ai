from __future__ import annotations

import re
from typing import Any


def collect_validation_warnings(extracted: dict[str, Any] | None) -> dict[str, list[str]]:
    """Rule nhẹ để admin highlight (hàm thuần, không sửa payload)."""
    if not extracted:
        return {}

    warns: dict[str, list[str]] = {}

    def add(field: str, msg: str) -> None:
        warns.setdefault(field, []).append(msg)

    cccd = _get_text_field(extracted, "cccd")
    if cccd is not None:
        digits = re.sub(r"\D", "", cccd)
        if len(digits) not in (0, 12):
            add("cccd", "CCCD mong đợi 12 chữ số")

    dob = _get_text_field(extracted, "ngay_sinh")
    if dob is not None and dob.strip():
        if not (
            re.match(r"^\d{1,2}[/\-]\d{1,2}[/\-]\d{2,4}$", dob.strip())
            or re.match(r"^\d{8}$", dob.strip())
        ):
            add("ngay_sinh", "Ngày sinh chưa đúng DD/MM/YYYY")

    return warns


def _get_text_field(payload: dict[str, Any], name: str) -> str | None:
    raw = payload.get(name)
    if isinstance(raw, dict) and isinstance(raw.get("text"), str):
        return raw["text"]
    return None
