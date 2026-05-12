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
    <div className="editor-page">
      <div className="editor-breadcrumb">
        <Link href="/admin">← Danh sách phiếu</Link>
        <span className="breadcrumb-sep">/</span>
        <span className="breadcrumb-current">Thiết kế template</span>
      </div>

      <div className="editor-header">
        <div>
          <h1 className="section-title" style={{ fontSize: 22 }}>Thiết kế template</h1>
          <p className="editor-desc">
            Tải ảnh chụp/PDF→PNG form mẫu, dùng &quot;Tự động nhận viền&quot; nếu cần, thêm từng vùng và kéo góc để khớp ô. Xuất JSON vào <code>config/templates/</code>.
          </p>
        </div>
      </div>

      <div className="editor-grid">
        <section className="editor-main">
          <div className="editor-toolbar">
            <label className="btn-primary" style={{ cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "6px" }}>
              📷 Chọn ảnh mẫu
              <input
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={(e) => onPickImage(e.target.files?.[0] ?? null)}
              />
            </label>
            <button
              type="button"
              disabled={!imageFile || busy}
              onClick={() => void runAutoDetect()}
              className="btn-outline"
              style={{ opacity: !imageFile || busy ? 0.5 : 1 }}
            >
              {busy ? "Đang nhận..." : "🔍 Tự động nhận viền"}
            </button>
            <button
              type="button"
              onClick={addZone}
              disabled={!imageUrl}
              className="btn-outline"
              style={{ opacity: !imageUrl ? 0.5 : 1 }}
            >
              + Thêm vùng
            </button>
          </div>
          {detectMsg && <p className="detect-msg">{detectMsg}</p>}

          <div ref={wrapRef} className="editor-canvas card-static" style={{ padding: 0, overflow: "hidden" }}>
            {imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                ref={imgRef}
                src={imageUrl}
                alt="mẫu"
                className="editor-image"
                onLoad={measure}
              />
            ) : (
              <div className="editor-placeholder">Chưa có ảnh — chọn ảnh mẫu để bắt đầu</div>
            )}

            {imageUrl && px.w > 0 && px.h > 0 ? (
              <div
                style={{ position: "absolute", left: 0, top: 0, width: px.w, height: px.h, pointerEvents: "auto", zIndex: 10 }}
              >
                {outline ? (
                  <div
                    style={{
                      position: "absolute",
                      border: "2px dashed var(--color-success)",
                      left: outline.x * px.w,
                      top: outline.y * px.h,
                      width: outline.w * px.w,
                      height: outline.h * px.h,
                      pointerEvents: "none",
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
                    style={{
                      border: "2px solid var(--color-warning)",
                      background: "rgba(245, 158, 11, 0.15)",
                      borderRadius: "2px",
                    }}
                  >
                    <div style={{ display: "flex", height: "100%", width: "100%", alignItems: "flex-start", justifyContent: "flex-end", padding: 2 }}>
                      <span style={{
                        background: "var(--color-warning)",
                        color: "#fff",
                        padding: "1px 6px",
                        borderRadius: "var(--border-radius-sm)",
                        fontSize: 10,
                        fontWeight: 600,
                      }}>
                        {z.name}
                      </span>
                    </div>
                  </Rnd>
                ))}
              </div>
            ) : null}
          </div>
        </section>

        <aside className="editor-sidebar card-static">
          <div className="sidebar-field">
            <label className="form-label-sm">template_id</label>
            <input
              className="sidebar-input"
              value={templateId}
              onChange={(e) => setTemplateId(e.target.value)}
            />
          </div>

          <div className="sidebar-zones">
            <p className="sidebar-zones-title">CÁC VÙNG</p>
            {zones.length === 0 && <p className="sidebar-empty">Chưa có — bấm &quot;Thêm vùng&quot;.</p>}
            {zones.map((z) => (
              <div key={z.id} className="zone-item">
                <input
                  className="sidebar-input"
                  style={{ fontFamily: "monospace", fontSize: 12 }}
                  value={z.name}
                  onChange={(e) => updateZone(z.id, { name: e.target.value })}
                />
                <select
                  className="sidebar-input"
                  style={{ fontSize: 12 }}
                  value={z.kind}
                  onChange={(e) => updateZone(z.id, { kind: e.target.value as "text" | "mark" })}
                >
                  <option value="text">text (OCR)</option>
                  <option value="mark">mark (ô tick)</option>
                </select>
                <button
                  type="button"
                  className="zone-remove"
                  onClick={() => removeZone(z.id)}
                >
                  Xóa
                </button>
              </div>
            ))}
          </div>

          <div className="sidebar-actions">
            <button
              type="button"
              onClick={exportJson}
              disabled={zones.length === 0}
              className="btn-primary"
              style={{ width: "100%", opacity: zones.length === 0 ? 0.5 : 1 }}
            >
              Tải xuống JSON
            </button>
            <label className="import-label">
              Import JSON có sẵn
              <input
                type="file"
                accept="application/json,.json"
                style={{ display: "none" }}
                onChange={(e) => void importJson(e.target.files?.[0] ?? null)}
              />
            </label>
          </div>
        </aside>
      </div>

      <style jsx>{`
        .editor-page {
          max-width: 1300px;
          margin: 0 auto;
        }
        .editor-breadcrumb {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          margin-bottom: var(--space-5);
          font-size: 13px;
        }
        .editor-breadcrumb a {
          color: var(--color-primary);
          font-weight: 600;
        }
        .breadcrumb-sep { color: var(--color-text-secondary); }
        .breadcrumb-current { color: var(--color-text-secondary); }
        .editor-header {
          margin-bottom: var(--space-5);
        }
        .editor-desc {
          font-size: 13px;
          color: var(--color-text-secondary);
          line-height: 1.6;
          margin: var(--space-2) 0 0;
          max-width: 640px;
        }
        .editor-desc code {
          background: var(--color-primary-light);
          padding: 2px 6px;
          border-radius: var(--border-radius-sm);
          font-size: 12px;
        }
        .editor-grid {
          display: grid;
          gap: var(--space-6);
          grid-template-columns: 1fr 320px;
        }
        .editor-main {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }
        .editor-toolbar {
          display: flex;
          gap: var(--space-3);
          flex-wrap: wrap;
        }
        .detect-msg {
          font-size: 13px;
          color: var(--color-text-secondary);
          margin: 0;
        }
        .editor-canvas {
          position: relative;
          display: inline-block;
          max-width: 100%;
          border-radius: var(--border-radius-lg);
        }
        .editor-image {
          display: block;
          max-height: 70vh;
          max-width: 100%;
          border-radius: var(--border-radius-md);
        }
        .editor-placeholder {
          display: flex;
          height: 200px;
          min-width: 280px;
          align-items: center;
          justify-content: center;
          color: var(--color-text-secondary);
          font-size: 14px;
        }
        .editor-sidebar {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
          height: fit-content;
          position: sticky;
          top: var(--space-6);
        }
        .sidebar-field {
          display: flex;
          flex-direction: column;
          gap: var(--space-1);
        }
        .form-label-sm {
          font-size: 12px;
          font-weight: 600;
          color: var(--color-text-secondary);
        }
        .sidebar-input {
          width: 100%;
          border: 1px solid var(--color-border);
          border-radius: var(--border-radius-sm);
          padding: var(--space-1) var(--space-2);
          font-size: 13px;
          color: var(--color-text-primary);
          font-family: var(--font-primary);
        }
        .sidebar-input:focus {
          border-color: var(--color-primary);
          outline: none;
        }
        .sidebar-zones {
          display: flex;
          flex-direction: column;
          gap: var(--space-2);
        }
        .sidebar-zones-title {
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.03em;
          color: var(--color-text-secondary);
          margin: 0;
        }
        .sidebar-empty {
          font-size: 13px;
          color: var(--color-text-secondary);
          margin: 0;
        }
        .zone-item {
          border: 1px solid var(--color-border);
          border-radius: var(--border-radius-sm);
          padding: var(--space-2);
          display: flex;
          flex-direction: column;
          gap: var(--space-1);
        }
        .zone-remove {
          background: none;
          border: none;
          color: var(--color-danger);
          font-size: 12px;
          cursor: pointer;
          text-align: left;
          padding: 0;
          font-family: var(--font-primary);
        }
        .zone-remove:hover {
          text-decoration: underline;
        }
        .sidebar-actions {
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
          border-top: 1px solid var(--color-border);
          padding-top: var(--space-4);
        }
        .import-label {
          text-align: center;
          font-size: 13px;
          color: var(--color-primary);
          cursor: pointer;
          font-weight: 600;
        }
        .import-label:hover {
          text-decoration: underline;
        }
        @media (max-width: 768px) {
          .editor-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
