"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { fetchSubmissions } from "@/lib/api";

type Row = { id: string; status: string };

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
    es.onmessage = () => {
      void load();
    };
    es.onerror = () => {
      /* SSE reconnect tự xử lý ở trình duyệt */
    };
    return () => es.close();
  }, [load]);

  return (
    <main className="mx-auto max-w-5xl px-6 py-8">
      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm uppercase tracking-wide text-zinc-500">SCANDOCUMENT</p>
          <h1 className="text-2xl font-semibold text-zinc-900">Đối soát phiếu</h1>
          <p className="text-xs text-teal-700">Đồng bộ gần realtime (SSE) — chụp trên điện thoại sẽ hiện sau khi upload/OCR.</p>
        </div>
        <div className="flex flex-wrap gap-3 text-sm">
          <Link className="rounded-md border border-zinc-300 px-3 py-2" href="/admin/template-editor">
            Thiết kế template
          </Link>
          <Link className="rounded-md bg-zinc-900 px-3 py-2 text-white" href="/">
            Về landing
          </Link>
          <a
            className="rounded-md border border-zinc-300 px-3 py-2"
            href={`${process.env.NEXT_PUBLIC_SCAN_API ?? "http://127.0.0.1:8000"}/v1/export/submissions.xlsx`}
          >
            Xuất XLSX
          </a>
        </div>
      </div>

      {error ? <p className="mb-4 text-sm text-red-600">{error}</p> : null}

      <section className="overflow-hidden rounded-lg border border-zinc-200">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-left text-xs uppercase tracking-wide text-zinc-600">
            <tr>
              <th className="px-4 py-3 font-medium">ID</th>
              <th className="px-4 py-3 font-medium">Trạng thái</th>
              <th className="px-4 py-3 font-medium"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {items.map((s) => (
              <tr key={s.id}>
                <td className="px-4 py-3 font-mono text-xs">{s.id}</td>
                <td className="px-4 py-3 capitalize">{s.status}</td>
                <td className="px-4 py-3 text-right">
                  <Link className="text-teal-700 underline" href={`/admin/submissions/${s.id}`}>
                    Kiểm tra
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
