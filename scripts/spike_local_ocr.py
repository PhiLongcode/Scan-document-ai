#!/usr/bin/env python3
"""
Spike đo chất lượng OCR cục bộ (Paddle/mock) trên thư mục ảnh.

Tuỳ chọn nhãn thật (--labels tsv_path) với 2 cột: filename<TAB>ground_truth
Đầu ra: CER ước lượng theo normalized edit distance (rough).
"""

from __future__ import annotations

import argparse
import csv
import sys
from pathlib import Path

_REPO_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(_REPO_ROOT / "backend_core" / "src"))


def cer(pred: str, ref: str) -> float:
    pred = pred.strip().lower()
    ref = ref.strip().lower()
    if not ref:
        return 1.0 if pred else 0.0

    dp = [[0] * (len(ref) + 1) for _ in range(len(pred) + 1)]
    for i in range(len(pred) + 1):
        dp[i][0] = i
    for j in range(len(ref) + 1):
        dp[0][j] = j
    for i in range(1, len(pred) + 1):
        for j in range(1, len(ref) + 1):
            cost = 0 if pred[i - 1] == ref[j - 1] else 1
            dp[i][j] = min(
                dp[i - 1][j] + 1,
                dp[i][j - 1] + 1,
                dp[i - 1][j - 1] + cost,
            )
    dist = dp[len(pred)][len(ref)]
    return dist / max(len(ref), 1)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("folder", type=Path, help="Thư mục chứa ảnh")
    parser.add_argument("--labels", type=Path, help="TSV: filename[TAB]ground_truth")
    parser.add_argument("--engine", choices=("mock", "paddle"), default="mock")
    args = parser.parse_args()

    if args.engine == "paddle":
        from backend_core.infrastructure.ocr.paddle_engine import PaddleOcrEngine

        engine = PaddleOcrEngine()
    else:
        from backend_core.infrastructure.ocr.mock_engine import MockOcrEngine

        engine = MockOcrEngine()

    labels_map: dict[str, str] = {}
    if args.labels and args.labels.exists():
        for row in csv.reader(args.labels.open(encoding="utf-8"), delimiter="\t"):
            if len(row) >= 2:
                labels_map[row[0]] = row[1]

    scores: list[float] = []
    for fp in sorted(args.folder.glob("*")):
        if not fp.is_file():
            continue
        if fp.suffix.lower() not in {".jpg", ".jpeg", ".png", ".webp"}:
            continue

        blob = fp.read_bytes()
        res = engine.recognize_image(blob)
        text = " ".join(v.text for v in res.fields.values()).strip()

        print(f"== {fp.name} ==")
        print(text)

        ref = labels_map.get(fp.name)
        if ref is not None:
            s = cer(text, ref)
            scores.append(s)
            print(f"CER~ {s:.3f} (ref: {ref!r})")

    if scores:
        avg = sum(scores) / len(scores)
        print(f"\nAvg CER (labeled only): {avg:.3f} over {len(scores)} files")


if __name__ == "__main__":
    main()
