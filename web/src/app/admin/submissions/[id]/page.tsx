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

const STATUS_LABEL: Record<string, string> = {
  received: "Đã nhận",
  processing: "Đang xử lý",
  completed: "Hoàn thành",
  failed: "Lỗi",
};

const STATUS_CONFIG: Record<string, { bg: string; color: string }> = {
  received: { bg: "var(--color-primary-light)", color: "var(--color-primary)" },
  processing: { bg: "var(--color-primary-light)", color: "var(--color-primary)" },
  completed: { bg: "var(--color-success-light)", color: "var(--color-success)" },
  failed: { bg: "var(--color-danger-light)", color: "var(--color-danger)" },
};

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

  const sc = STATUS_CONFIG[status] ?? STATUS_CONFIG.received;

  return (
    <div className="verify-page">
      <div className="breadcrumb">
        <Link href="/admin">← Danh sách phiếu</Link>
        <span className="breadcrumb-sep">/</span>
        <span className="breadcrumb-current">Phiếu #{id.slice(0, 8)}</span>
      </div>

      <div className="verify-header">
        <div>
          <h1 className="section-title" style={{ fontSize: 22 }}>Đối soát phiếu</h1>
          <div className="verify-meta">
            <span className="verify-id">#{id.slice(0, 12)}</span>
            <span className="status-badge" style={{ background: sc.bg, color: sc.color }}>
              {STATUS_LABEL[status] ?? status}
            </span>
          </div>
        </div>
        <div className="verify-actions">
          <a
            className="btn-outline"
            href={`${process.env.NEXT_PUBLIC_SCAN_API ?? "http://127.0.0.1:8000"}/v1/export/submissions.csv`}
          >
            Xuất CSV
          </a>
        </div>
      </div>

      <div className="verify-grid">
        <div className="card-static verify-image-card">
          <div className="verify-image-wrapper">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageUrl}
              alt="scan"
              className="verify-image"
              onError={(e) => console.error(e)}
            />
            {zones.map((z) => (
              <div
                key={z.name}
                title={`${z.name} (${z.kind})`}
                className="zone-overlay"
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

        <div className="verify-form-area">
          <div className="card-static">
            <h3 className="section-title" style={{ marginBottom: "var(--space-4)" }}>
              Dữ liệu trích xuất
            </h3>
            <div className="form-fields">
              {textEntries.map(([key, val]) => {
                const v = val as { text?: string; confidence?: number };
                const fieldWarnings = warnings[key]?.join("; ");
                return (
                  <div key={key} className="form-field">
                    <label className="form-label">{key}</label>
                    <input
                      key={`${key}-${v.text ?? ""}`}
                      className={`form-input ${fieldWarnings ? "form-input-error" : ""}`}
                      defaultValue={v.text ?? ""}
                      onBlur={(evt) =>
                        handleSave({
                          [key]: { ...(v as object), text: evt.target.value },
                        })
                      }
                    />
                    {fieldWarnings && (
                      <p className="form-warning">{fieldWarnings}</p>
                    )}
                  </div>
                );
              })}

              {markEntries.map(([key, val]) => {
                const v = val as { checked?: boolean; fill_ratio?: number; threshold?: number };
                return (
                  <label key={key} className="form-checkbox">
                    <input
                      type="checkbox"
                      defaultChecked={!!v.checked}
                      onChange={(evt) =>
                        handleSave({ [key]: { ...(v as object), checked: evt.target.checked } })
                      }
                    />
                    <span>{key}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {saving && (
            <p className="saving-indicator">Đang lưu...</p>
          )}
        </div>
      </div>

      <style jsx>{`
        .verify-page {
          max-width: 1400px;
          margin: 0 auto;
        }
        .breadcrumb {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          margin-bottom: var(--space-5);
          font-size: 13px;
        }
        .breadcrumb a {
          color: var(--color-primary);
          font-weight: 600;
        }
        .breadcrumb-sep {
          color: var(--color-text-secondary);
        }
        .breadcrumb-current {
          color: var(--color-text-secondary);
        }
        .verify-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: var(--space-4);
          margin-bottom: var(--space-6);
          flex-wrap: wrap;
        }
        .verify-meta {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          margin-top: var(--space-2);
        }
        .verify-id {
          font-family: monospace;
          font-size: 13px;
          color: var(--color-text-secondary);
        }
        .status-badge {
          display: inline-block;
          padding: 3px 10px;
          border-radius: var(--border-radius-sm);
          font-size: 12px;
          font-weight: 600;
        }
        .verify-actions {
          display: flex;
          gap: var(--space-3);
        }
        .verify-grid {
          display: grid;
          gap: var(--space-6);
          grid-template-columns: 1fr 1fr;
        }
        .verify-image-card {
          overflow: hidden;
        }
        .verify-image-wrapper {
          position: relative;
          width: 100%;
          padding-bottom: 141%;
        }
        .verify-image {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: contain;
          border-radius: var(--border-radius-md);
        }
        .zone-overlay {
          position: absolute;
          border: 2px solid rgba(245, 158, 11, 0.7);
          border-radius: 2px;
          pointer-events: none;
        }
        .verify-form-area {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }
        .form-fields {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }
        .form-field {
          display: flex;
          flex-direction: column;
          gap: var(--space-1);
        }
        .form-label {
          font-size: 13px;
          font-weight: 600;
          color: var(--color-text-primary);
        }
        .form-input {
          width: 100%;
          border: 1px solid var(--color-border);
          border-radius: var(--border-radius-sm);
          padding: var(--space-2) var(--space-3);
          font-size: 14px;
          color: var(--color-text-primary);
          font-family: var(--font-primary);
          transition: border-color 0.15s ease;
        }
        .form-input:focus {
          border-color: var(--color-primary);
          outline: none;
        }
        .form-input-error {
          border-color: var(--color-danger);
        }
        .form-warning {
          font-size: 12px;
          color: var(--color-danger);
          margin: 0;
        }
        .form-checkbox {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          font-size: 14px;
          color: var(--color-text-primary);
          cursor: pointer;
        }
        .form-checkbox input[type="checkbox"] {
          width: 18px;
          height: 18px;
          accent-color: var(--color-primary);
        }
        .saving-indicator {
          font-size: 13px;
          color: var(--color-text-secondary);
          margin: 0;
        }
        @media (max-width: 768px) {
          .verify-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
