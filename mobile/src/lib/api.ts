import * as FileSystem from "expo-file-system";
import { Submission, DetectDocumentResult, Template } from "../types";

const API_BASE = __DEV__
  ? "http://172.16.1.80:8000"
  : "https://your-production-api.com";

export function setApiBase(url: string) {
  (globalThis as any).__SCAN_API_BASE = url;
}

function getBase(): string {
  return (globalThis as any).__SCAN_API_BASE ?? API_BASE;
}

export async function uploadSubmission(
  fileUri: string,
  onProgress?: (pct: number) => void
): Promise<Submission> {
  const uploadResult = await FileSystem.uploadAsync(
    `${getBase()}/v1/submissions`,
    fileUri,
    {
      fieldName: "file",
      httpMethod: "POST",
      uploadType: FileSystem.FileSystemUploadType.MULTIPART,
    }
  );

  if (uploadResult.status < 200 || uploadResult.status >= 300) {
    throw new Error(
      `Upload failed (${uploadResult.status}): ${uploadResult.body}`
    );
  }

  return JSON.parse(uploadResult.body);
}

export async function fetchSubmissions(
  limit = 50
): Promise<Submission[]> {
  const res = await fetch(`${getBase()}/v1/submissions?limit=${limit}`);
  if (!res.ok) throw new Error(`Fetch failed: ${res.status}`);
  return res.json();
}

export async function fetchSubmission(id: string): Promise<Submission> {
  const res = await fetch(`${getBase()}/v1/submissions/${id}`);
  if (!res.ok) throw new Error(`Fetch failed: ${res.status}`);
  return res.json();
}

export async function detectDocument(
  fileUri: string
): Promise<DetectDocumentResult> {
  const uploadResult = await FileSystem.uploadAsync(
    `${getBase()}/v1/tools/detect-document`,
    fileUri,
    {
      fieldName: "file",
      httpMethod: "POST",
      uploadType: FileSystem.FileSystemUploadType.MULTIPART,
    }
  );

  if (uploadResult.status < 200 || uploadResult.status >= 300) {
    throw new Error(`Detect failed: ${uploadResult.body}`);
  }

  return JSON.parse(uploadResult.body);
}

export async function fetchTemplate(
  templateId = "default"
): Promise<Template> {
  const res = await fetch(
    `${getBase()}/v1/templates/${templateId}`
  );
  if (!res.ok) throw new Error(`Fetch template failed: ${res.status}`);
  return res.json();
}

export function submissionFileUrl(id: string): string {
  return `${getBase()}/v1/submissions/${id}/file`;
}
