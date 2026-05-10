import Link from "next/link";

import { fetchSubmissions } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const items = await fetchSubmissions();

  return (
    <main className="mx-auto max-w-5xl px-6 py-8">
      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm uppercase tracking-wide text-zinc-500">SCANDOCUMENT</p>
          <h1 className="text-2xl font-semibold text-zinc-900">Đối soát phiếu</h1>
        </div>
        <div className="flex gap-3 text-sm">
          <Link className="rounded-md bg-zinc-900 px-3 py-2 text-white" href="/">
            Về landing
          </Link>
          <a className="rounded-md border border-zinc-300 px-3 py-2" href={`${process.env.NEXT_PUBLIC_SCAN_API ?? "http://127.0.0.1:8000"}/v1/export/submissions.xlsx`}>
            Xuất XLSX
          </a>
        </div>
      </div>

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
            {items.map((s: { id: string; status: string }) => (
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
