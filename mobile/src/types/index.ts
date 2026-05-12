export interface Submission {
  id: string;
  status: "received" | "processing" | "completed" | "failed";
  file_key: string;
  extracted_data: Record<string, string> | null;
  validation_warnings: string[];
  created_at: string;
  updated_at: string;
}

export interface TemplateZone {
  name: string;
  kind: "text" | "mark";
  bbox: [number, number, number, number]; // [x, y, w, h] normalized 0-1
}

export interface Template {
  id: string;
  zones: TemplateZone[];
}

export interface DetectDocumentResult {
  bbox: [number, number, number, number];
  quad: [number, number][];
  confidence: number;
}

export interface BatchItem {
  id: string;
  uri: string;
  status: "queued" | "uploading" | "done" | "failed";
  submissionId?: string;
  error?: string;
  createdAt: number;
}

export type CaptureMode = "auto" | "manual";
