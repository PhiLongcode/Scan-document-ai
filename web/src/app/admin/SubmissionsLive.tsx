"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { fetchSubmissions } from "@/lib/api";
import StatCard from "@/components/StatCard";

type Row = { id: string; status: string; created_at?: string };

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

export function SubmissionsLive() {
  const [items, setItems] = useState<Row[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await fetchSubmissions();
      setItems(data as Row[]);
      setError(null);
    } catch (e) {
      setError(String(e));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const base = process.env.NEXT_PUBLIC_SCAN_API ?? "http://127.0.0.1:8000";
    const es = new EventSource(`${base}/v1/events/stream`);
    es.onmessage = () => void load();
    es.onerror = () => {};
    return () => es.close();
  }, [load]);

  const totalCount = items.length;
  const completedCount = items.filter((s) => s.status === "completed").length;
  const pendingCount = items.filter((s) => s.status === "received" || s.status === "processing").length;
  const failedCount = items.filter((s) => s.status === "failed").length;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <p className="dashboard-label">SCANDOCUMENT</p>
          <h1 className="section-title" style={{ fontSize: 24 }}>Đối soát phiếu</h1>
          <p className="dashboard-hint">
            Đồng bộ gần realtime (SSE) — chụp trên điện thoại sẽ hiện sau khi upload/OCR.
          </p>
        </div>
        <div className="dashboard-shortcuts">
          <Link href="/admin/template-editor" className="btn-outline">
            Thiết kế template
          </Link>
          <a
            className="btn-outline"
            href={`${process.env.NEXT_PUBLIC_SCAN_API ?? "http://127.0.0.1:8000"}/v1/export/submissions.xlsx`}
          >
            Xuất XLSX
          </a>
          <a
            className="btn-outline"
            href={`${process.env.NEXT_PUBLIC_SCAN_API ?? "http://127.0.0.1:8000"}/v1/export/submissions.csv`}
          >
            Xuất CSV
          </a>
        </div>
      </div>

      <div className="stats-row">
        <StatCard value={totalCount} label="Tổng số phiếu" variant="blue" />
        <StatCard value={completedCount} label="Đã xử lý" variant="green" />
        <StatCard value={pendingCount} label="Đang chờ" variant="blue" />
        <StatCard value={failedCount} label="Lỗi" variant="red" />
      </div>

      {error && (
        <div className="error-box">
          <p>{error}</p>
          <button className="btn-primary" onClick={load} style={{ padding: "6px 16px", fontSize: 13 }}>
            Thử lại
          </button>
        </div>
      )}

      <div className="card-static">
        <h3 className="section-title" style={{ marginBottom: "var(--space-4)" }}>
          Danh sách phiếu
        </h3>
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Trạng thái</th>
                <th>Thời gian</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((s) => {
                const sc = STATUS_CONFIG[s.status] ?? STATUS_CONFIG.received;
                return (
                  <tr key={s.id}>
                    <td className="table-id">{s.id.slice(0, 12)}</td>
                    <td>
                      <span
                        className="status-badge"
                        style={{ background: sc.bg, color: sc.color }}
                      >
                        {STATUS_LABEL[s.status] ?? s.status}
                      </span>
                    </td>
                    <td className="table-time">
                      {s.created_at ? new Date(s.created_at).toLocaleString("vi-VN") : "—"}
                    </td>
                    <td className="table-action">
                      <Link href={`/admin/submissions/${s.id}`}>
                        Kiểm tra →
                      </Link>
                    </td>
                  </tr>
                );
              })}
              {items.length === 0 && (
                <tr>
                  <td colSpan={4} className="table-empty">
                    Chưa có phiếu nào. Upload ảnh từ điện thoại để bắt đầu.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <style jsx>{`
        .dashboard {
          max-width: 1200px;
          margin: 0 auto;
        }
        .dashboard-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: var(--space-4);
          margin-bottom: var(--space-6);
          flex-wrap: wrap;
        }
        .dashboard-label {
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--color-text-secondary);
          margin: 0 0 var(--space-1);
        }
        .dashboard-hint {
          font-size: 13px;
          color: var(--color-text-secondary);
          margin: var(--space-1) 0 0;
        }
        .dashboard-shortcuts {
          display: flex;
          gap: var(--space-3);
          flex-wrap: wrap;
        }
        .stats-row {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: var(--space-4);
          margin-bottom: var(--space-6);
        }
        .error-box {
          background: var(--color-danger-light);
          border-radius: var(--border-radius-md);
          padding: var(--space-4);
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: var(--space-4);
          color: var(--color-danger);
          font-size: 14px;
        }
        .error-box p { margin: 0; }
        .table-wrapper {
          overflow-x: auto;
        }
        .table {
          width: 100%;
          border-collapse: collapse;
          font-size: 14px;
        }
        .table thead tr {
          border-bottom: 1px solid var(--color-border);
        }
        .table th {
          text-align: left;
          padding: var(--space-3) var(--space-4);
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.03em;
          color: var(--color-text-secondary);
        }
        .table tbody tr {
          border-bottom: 1px solid var(--color-border);
          transition: background 0.1s ease;
        }
        .table tbody tr:hover {
          background: var(--color-primary-light);
        }
        .table td {
          padding: var(--space-3) var(--space-4);
        }
        .table-id {
          font-family: monospace;
          font-size: 13px;
          color: var(--color-text-primary);
        }
        .status-badge {
          display: inline-block;
          padding: 3px 10px;
          border-radius: var(--border-radius-sm);
          font-size: 12px;
          font-weight: 600;
        }
        .table-time {
          color: var(--color-text-secondary);
          font-size: 13px;
        }
        .table-action {
          text-align: right;
        }
        .table-action a {
          color: var(--color-primary);
          font-weight: 600;
          font-size: 13px;
        }
        .table-empty {
          text-align: center;
          padding: 40px var(--space-4) !important;
          color: var(--color-text-secondary);
        }
        @media (max-width: 768px) {
          .stats-row {
            grid-template-columns: repeat(2, 1fr);
          }
          .dashboard-header {
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  );
}
