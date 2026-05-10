const base = () => process.env.NEXT_PUBLIC_SCAN_API ?? "http://127.0.0.1:8000";

export async function fetchSubmissions(status?: string) {
  const q = status ? `?status_filter=${encodeURIComponent(status)}` : "";
  const res = await fetch(`${base()}/v1/submissions${q}`, { cache: "no-store" });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function fetchSubmission(id: string) {
  const res = await fetch(`${base()}/v1/submissions/${id}`, { cache: "no-store" });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function fetchZones(templateId: string) {
  const res = await fetch(`${base()}/v1/templates/${templateId}`, { cache: "no-store" });
  if (!res.ok) throw new Error(await res.text());
  return res.json() as Promise<{ zones: Array<{ name: string; kind: string; x: number; y: number; w: number; h: number }> }>;
}

export function submissionFileUrl(id: string) {
  return `${base()}/v1/submissions/${id}/file`;
}

export async function detectDocumentBlob(file: Blob) {
  const fd = new FormData();
  fd.append("file", file);
  const res = await fetch(`${base()}/v1/tools/detect-document`, {
    method: "POST",
    body: fd,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json() as Promise<{
    normalized: { x: number; y: number; w: number; h: number; confidence: number };
    quad_normalized: number[][] | null;
  }>;
}

export async function patchSubmission(id: string, extracted_patch: Record<string, unknown>) {
  const res = await fetch(`${base()}/v1/submissions/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ extracted_patch }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}
