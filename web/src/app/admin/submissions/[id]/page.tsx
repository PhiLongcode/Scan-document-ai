"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import {
  fetchSubmission,
  fetchZones,
  patchSubmission,
  submissionFileUrl,
} from "@/lib/api";

type Zone = { name: string; kind: string; x: number; y: number; w: number; h: number };

export default function VerifyPage() {
  const routeParams = useParams<{ id: string }>();
  const id = routeParams.id;
  const [zones, setZones] = useState<Zone[]>([]);
  const [extracted, setExtracted] = useState<Record<string, unknown> | null>(null);
  const [warnings, setWarnings] = useState<Record<string, string[]>>({});
  const [status, setStatus] = useState<string>("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchZones(process.env.NEXT_PUBLIC_ACTIVE_TEMPLATE_ID ?? "default")
      .then((t) => setZones(t.zones))
      .catch(console.error);

    fetchSubmission(id)
      .then((s) => {
        setExtracted((s.extracted as Record<string, unknown>) ?? {});
        setWarnings(s.validation_warnings ?? {});
        setStatus(s.status);
      })
      .catch(console.error);
  }, [id]);

  const imageUrl = useMemo(() => submissionFileUrl(id), [id]);

  const textEntries = Object.entries(extracted ?? {}).filter(
    ([key, val]) =>
      typeof val === "object" &&
      val !== null &&
      "text" in (val as object) &&
      !key.startsWith("_"),
  );

  const markEntries = Object.entries(extracted ?? {}).filter(
    ([key, val]) =>
      typeof val === "object" && val !== null && "checked" in (val as object) && !key.startsWith("_"),
  );

  async function handleSave(patch: Record<string, unknown>) {
    setSaving(true);
    try {
      const refreshed = await patchSubmission(id, patch);
      setExtracted((refreshed.extracted as Record<string, unknown>) ?? {});
      setWarnings(refreshed.validation_warnings ?? {});
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto max-w-[1400px] px-4 py-8">
      <div className="mb-6 flex justify-between gap-4">
        <div>
          <p className="text-xs uppercase text-zinc-500">Phiếu {id}</p>
          <h1 className="text-2xl font-semibold">Đối soát</h1>
          <p className="text-sm text-zinc-600">Trạng thái: {status}</p>
        </div>
        <Link className="text-sm font-medium text-teal-700 underline" href="/admin">
          ← Danh sách
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="relative overflow-hidden rounded-lg border bg-zinc-50">
          <div className="relative w-full pb-[141%]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageUrl}
              alt="scan"
              className="absolute inset-0 h-full w-full object-contain"
              onError={(e) => console.error(e)}
            />
            {zones.map((z) => (
              <div
                key={z.name}
                title={`${z.name} (${z.kind})`}
                className="pointer-events-none absolute border-2 border-amber-400/80"
                style={{
                  left: `${z.x * 100}%`,
                  top: `${z.y * 100}%`,
                  width: `${z.w * 100}%`,
                  height: `${z.h * 100}%`,
                }}
              />
            ))}
          </div>
        </div>

        <div className="space-y-8">
          <section>
            <h2 className="mb-4 text-lg font-semibold text-zinc-900">Biểu mẫu</h2>
            <div className="space-y-3">
              {textEntries.map(([key, val]) => {
                const v = val as { text?: string; confidence?: number };
                const fieldWarnings = warnings[key]?.join("; ");
                return (
                  <label key={key} className="block text-sm font-medium">
                    <span>{key}</span>
                    <input
                      key={`${key}-${v.text ?? ""}`}
                      className={`mt-1 w-full rounded border px-2 py-1 text-base text-zinc-900 ${
                        fieldWarnings ? "border-red-400" : "border-zinc-200"
                      }`}
                      defaultValue={v.text ?? ""}
                      onBlur={(evt) =>
                        handleSave({
                          [key]: { ...(v as object), text: evt.target.value },
                        })
                      }
                    />
                    {fieldWarnings ? (
                      <p className="text-xs text-red-600">{fieldWarnings}</p>
                    ) : null}
                  </label>
                );
              })}

              {markEntries.map(([key, val]) => {
                const v = val as { checked?: boolean; fill_ratio?: number; threshold?: number };
                return (
                  <label key={key} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      defaultChecked={!!v.checked}
                      onChange={(evt) =>
                        handleSave({ [key]: { ...(v as object), checked: evt.target.checked } })
                      }
                    />
                    {key}
                  </label>
                );
              })}
            </div>
          </section>

          {saving ? <p className="text-sm text-zinc-600">Đang lưu…</p> : null}

          <div className="flex flex-wrap gap-3 text-sm">
            <a
              className="rounded-md bg-zinc-900 px-3 py-2 text-white"
              href={`${process.env.NEXT_PUBLIC_SCAN_API ?? "http://127.0.0.1:8000"}/v1/export/submissions.csv`}
            >
              Xuất CSV
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
