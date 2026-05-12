import { uploadSubmission } from "./api";
import {
  loadBatchIndex,
  updateBatchItem,
} from "./batch-store";
import { BatchItem } from "../types";

type ProgressCallback = (stats: {
  total: number;
  done: number;
  failed: number;
  currentId: string | null;
}) => void;

let isUploading = false;

export async function uploadBatch(onProgress?: ProgressCallback) {
  if (isUploading) return;
  isUploading = true;

  try {
    const items = await loadBatchIndex();
    const queued = items.filter((i) => i.status === "queued");
    let done = items.filter((i) => i.status === "done").length;
    let failed = items.filter((i) => i.status === "failed").length;

    for (const item of queued) {
      onProgress?.({
        total: items.length,
        done,
        failed,
        currentId: item.id,
      });

      try {
        await updateBatchItem(item.id, { status: "uploading" });

        const submission = await uploadSubmission(item.uri);

        await updateBatchItem(item.id, {
          status: "done",
          submissionId: submission.id,
        });
        done++;
      } catch (err: any) {
        await updateBatchItem(item.id, {
          status: "failed",
          error: err?.message ?? "Unknown error",
        });
        failed++;
      }

      onProgress?.({
        total: items.length,
        done,
        failed,
        currentId: null,
      });
    }
  } finally {
    isUploading = false;
  }
}

export function isUploadInProgress(): boolean {
  return isUploading;
}
