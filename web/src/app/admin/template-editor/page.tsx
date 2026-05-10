"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Rnd } from "react-rnd";

import { detectDocumentBlob } from "@/lib/api";

type Zone = {
  id: string;
  name: string;
  kind: "text" | "mark";
  x: number;
  y: number;
  w: number;
  h: number;
};

function randomId() {
  return `z_${Math.random().toString(36).slice(2, 10)}`;
}

export default function TemplateEditorPage() {
  const imgRef = useRef<HTMLImageElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [disp, setDisp] = useState({ w: 0, h: 0 });

  const [templateId, setTemplateId] = useState("default");
  const [zones, setZones] = useState<Zone[]>([]);
  const [outline, setOutline] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [detectMsg, setDetectMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const measure = useCallback(() => {
    const img = imgRef.current;
    if (!img) return;
    setDisp({ w: img.clientWidth, h: img.clientHeight });
  }, []);

  useEffect(() => {
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  const onPickImage = (f: File | null) => {
    if (!f) return;
    setImageFile(f);
    setImageUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(f);
    });
    setZones([]);
    setOutline(null);
    setDetectMsg(null);
  };

  const runAutoDetect = async () => {
    if (!imageFile) {
      setDetectMsg("Chọn ảnh trước.");
      return;
    }
    setBusy(true);
    setDetectMsg(null);
    try {
      const data = await detectDocumentBlob(imageFile);
      const n = data.normalized;
      setOutline({ x: n.x, y: n.y, w: n.w, h: n.h });
      setDetectMsg(`Đã nhận viền (confidence ~ ${(n.confidence * 100).toFixed(0)}%). Kéo các ô vùng bên dưới để tinh chỉnh.`);
    } catch (e) {
      setDetectMsg(`Lỗi API: ${e}`);
    } finally {
      setBusy(false);
    }
  };

  const addZone = () => {
    setZones((z) => [
      ...z,
      {
        id: randomId(),
        name: `field_${z.length + 1}`,
        kind: "text",
        x: 0.15,
        y: 0.15 + z.length * 0.02,
        w: 0.35,
        h: 0.06,
      },
    ]);
  };

  const updateZone = (id: string, patch: Partial<Zone>) => {
    setZones((list) => list.map((z) => (z.id === id ? { ...z, ...patch } : z)));
  };

  const removeZone = (id: string) => setZones((list) => list.filter((z) => z.id !== id));

  const exportJson = () => {
    const payload = {
      template_id: templateId,
      version: 1,
      zones: zones.map((z) => ({
        name: z.name,
        kind: z.kind,
        x: Math.round(z.x * 1e6) / 1e6,
        y: Math.round(z.y * 1e6) / 1e6,
        w: Math.round(z.w * 1e6) / 1e6,
        h: Math.round(z.h * 1e6) / 1e6,
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${templateId}.template.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const importJson = async (f: File | null) => {
    if (!f) return;
    const text = await f.text();
    const data = JSON.parse(text) as { template_id?: string; zones?: Zone[] };
    if (data.template_id) setTemplateId(String(data.template_id));
    if (Array.isArray(data.zones)) {
      setZones(
        data.zones.map((z) => ({
          id: randomId(),
          name: String(z.name),
          kind: z.kind === "mark" ? "mark" : "text",
          x: Number(z.x),
          y: Number(z.y),
          w: Number(z.w),
          h: Number(z.h),
        })),
      );
    }
  };

  const px = useMemo(() => disp, [disp]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase text-zinc-500">Admin</p>
          <h1 className="text-2xl font-semibold text-zinc-900">Thiết kế template (kéo khung)</h1>
          <p className="mt-1 max-w-xl text-sm text-zinc-600">
            Tải ảnh chụp/PDF→PNG form mẫu, dùng &quot;Tự động nhận viền&quot; nếu cần, thêm từng vùng và kéo góc để khớp ô. Xuất JSON vào{" "}
            <code className="rounded bg-zinc-100 px-1">config/templates/</code>.
          </p>
        </div>
        <Link href="/admin" className="text-sm font-medium text-teal-700 underline">
          ← Danh sách phiếu
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <section className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <label className="cursor-pointer rounded-md bg-zinc-900 px-3 py-2 text-sm text-white">
              Chọn ảnh mẫu
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => onPickImage(e.target.files?.[0] ?? null)}
              />
            </label>
            <button
              type="button"
              disabled={!imageFile || busy}
              onClick={() => void runAutoDetect()}
              className="rounded-md border border-teal-600 bg-teal-50 px-3 py-2 text-sm text-teal-900 disabled:opacity-50"
            >
              {busy ? "Đang nhận..." : "Tự động nhận viền tài liệu"}
            </button>
            <button type="button" onClick={addZone} disabled={!imageUrl} className="rounded-md border px-3 py-2 text-sm disabled:opacity-50">
              Thêm vùng
            </button>
          </div>
          {detectMsg ? <p className="text-sm text-zinc-700">{detectMsg}</p> : null}

          <div ref={wrapRef} className="relative inline-block max-w-full overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100">
            {imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                ref={imgRef}
                src={imageUrl}
                alt="mẫu"
                className="block max-h-[70vh] max-w-full"
                onLoad={measure}
              />
            ) : (
              <div className="flex h-48 w-full min-w-[280px] items-center justify-center text-sm text-zinc-500">Chưa có ảnh</div>
            )}

            {imageUrl && px.w > 0 && px.h > 0 ? (
              <div
                className="pointer-events-auto absolute left-0 top-0 z-10"
                style={{ width: px.w, height: px.h }}
              >
                {outline ? (
                  <div
                    className="pointer-events-none absolute border-2 border-emerald-500 border-dashed"
                    style={{
                      left: outline.x * px.w,
                      top: outline.y * px.h,
                      width: outline.w * px.w,
                      height: outline.h * px.h,
                    }}
                  />
                ) : null}

                {zones.map((z) => (
                  <Rnd
                    key={z.id}
                    bounds="parent"
                    size={{ width: z.w * px.w, height: z.h * px.h }}
                    position={{ x: z.x * px.w, y: z.y * px.h }}
                    onDragStop={(_e, d) => {
                      updateZone(z.id, {
                        x: d.x / px.w,
                        y: d.y / px.h,
                      });
                    }}
                    onResizeStop={(_e, _dir, ref, _delta, pos) => {
                      const el = ref as unknown as HTMLElement;
                      updateZone(z.id, {
                        x: pos.x / px.w,
                        y: pos.y / px.h,
                        w: el.offsetWidth / px.w,
                        h: el.offsetHeight / px.h,
                      });
                    }}
                    className="border-2 border-amber-500 bg-amber-400/20"
                  >
                    <div className="flex h-full w-full items-start justify-end p-0.5">
                      <span className="rounded bg-amber-700 px-1 text-[10px] text-white">{z.name}</span>
                    </div>
                  </Rnd>
                ))}
              </div>
            ) : null}
          </div>
        </section>

        <aside className="space-y-4 rounded-lg border border-zinc-200 bg-white p-4">
          <div>
            <label className="text-xs font-medium text-zinc-600">template_id</label>
            <input
              className="mt-1 w-full rounded border px-2 py-1 text-sm"
              value={templateId}
              onChange={(e) => setTemplateId(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium uppercase text-zinc-500">Các vùng</p>
            {zones.length === 0 ? <p className="text-sm text-zinc-500">Chưa có — bấm &quot;Thêm vùng&quot;.</p> : null}
            {zones.map((z) => (
              <div key={z.id} className="rounded border border-zinc-100 p-2 text-sm">
                <input
                  className="mb-1 w-full rounded border px-1 py-0.5 font-mono text-xs"
                  value={z.name}
                  onChange={(e) => updateZone(z.id, { name: e.target.value })}
                />
                <select
                  className="mb-1 w-full rounded border px-1 py-0.5 text-xs"
                  value={z.kind}
                  onChange={(e) => updateZone(z.id, { kind: e.target.value as "text" | "mark" })}
                >
                  <option value="text">text (OCR)</option>
                  <option value="mark">mark (ô tick)</option>
                </select>
                <button type="button" className="text-xs text-red-600 underline" onClick={() => removeZone(z.id)}>
                  Xóa
                </button>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-2 border-t pt-4">
            <button type="button" onClick={exportJson} disabled={zones.length === 0} className="rounded-md bg-zinc-900 px-3 py-2 text-sm text-white disabled:opacity-50">
              Tải xuống JSON template
            </button>
            <label className="cursor-pointer text-center text-sm text-teal-700 underline">
              Import JSON có sẵn
              <input type="file" accept="application/json,.json" className="hidden" onChange={(e) => void importJson(e.target.files?.[0] ?? null)} />
            </label>
          </div>
        </aside>
      </div>
    </main>
  );
}
