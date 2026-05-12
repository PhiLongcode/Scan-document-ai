import * as FileSystem from "expo-file-system";
import { BatchItem } from "../types";

const BATCH_DIR = `${FileSystem.documentDirectory}batch/`;
const BATCH_INDEX = `${FileSystem.documentDirectory}batch-index.json`;

async function ensureDir() {
  const info = await FileSystem.getInfoAsync(BATCH_DIR);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(BATCH_DIR, { intermediates: true });
  }
}

export async function loadBatchIndex(): Promise<BatchItem[]> {
  try {
    const raw = await FileSystem.readAsStringAsync(BATCH_INDEX);
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

async function saveBatchIndex(items: BatchItem[]) {
  await FileSystem.writeAsStringAsync(BATCH_INDEX, JSON.stringify(items));
}

export async function addToBatch(photoUri: string): Promise<BatchItem> {
  await ensureDir();

  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const destUri = `${BATCH_DIR}${id}.jpg`;

  await FileSystem.copyAsync({ from: photoUri, to: destUri });

  const item: BatchItem = {
    id,
    uri: destUri,
    status: "queued",
    createdAt: Date.now(),
  };

  const items = await loadBatchIndex();
  items.push(item);
  await saveBatchIndex(items);

  return item;
}

export async function updateBatchItem(
  id: string,
  update: Partial<BatchItem>
) {
  const items = await loadBatchIndex();
  const idx = items.findIndex((i) => i.id === id);
  if (idx >= 0) {
    items[idx] = { ...items[idx], ...update };
    await saveBatchIndex(items);
  }
}

export async function removeBatchItem(id: string) {
  const items = await loadBatchIndex();
  const item = items.find((i) => i.id === id);
  if (item) {
    try {
      await FileSystem.deleteAsync(item.uri, { idempotent: true });
    } catch {}
  }
  await saveBatchIndex(items.filter((i) => i.id !== id));
}

export async function clearCompletedBatch() {
  const items = await loadBatchIndex();
  const done = items.filter((i) => i.status === "done");
  for (const item of done) {
    try {
      await FileSystem.deleteAsync(item.uri, { idempotent: true });
    } catch {}
  }
  await saveBatchIndex(items.filter((i) => i.status !== "done"));
}

export async function getBatchStats() {
  const items = await loadBatchIndex();
  return {
    total: items.length,
    queued: items.filter((i) => i.status === "queued").length,
    uploading: items.filter((i) => i.status === "uploading").length,
    done: items.filter((i) => i.status === "done").length,
    failed: items.filter((i) => i.status === "failed").length,
  };
}
