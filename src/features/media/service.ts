import { formatStorageError, getDb, notifyDataChanged } from "@/lib/db";
import type { MediaAsset } from "./types";
import { validateMediaFile } from "./validation";

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Berkas gambar gagal dibaca."));
      }
    };
    reader.onerror = () => {
      reject(new Error("Terjadi kesalahan saat membaca berkas gambar."));
    };
    reader.readAsDataURL(file);
  });
}

function readImageDimensions(
  dataUrl: string,
): Promise<{ width?: number; height?: number }> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") {
      resolve({});
      return;
    }
    const img = new window.Image();
    img.onload = () => {
      resolve({
        width: img.naturalWidth || undefined,
        height: img.naturalHeight || undefined,
      });
    };
    img.onerror = () => resolve({});
    img.src = dataUrl;
  });
}

export async function listMediaAssets(): Promise<MediaAsset[]> {
  const db = await getDb();
  const items = await db.getAll("media");
  return items.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export async function getMediaAssetById(
  id: string | null | undefined,
): Promise<MediaAsset | null> {
  if (!id) return null;
  const db = await getDb();
  const item = await db.get("media", id);
  return item ?? null;
}

export async function getMediaMap(): Promise<Map<string, MediaAsset>> {
  const items = await listMediaAssets();
  return new Map(items.map((item) => [item.id, item]));
}

export interface UploadMediaInput {
  file: File;
  alt: string;
  caption?: string;
}

export async function uploadMediaAsset(
  input: UploadMediaInput,
): Promise<MediaAsset> {
  const validation = validateMediaFile(input.file);
  if (!validation.valid || !validation.mimeType) {
    throw new Error(validation.error ?? "Berkas gambar tidak valid.");
  }

  const trimmedAlt = input.alt.trim();
  if (trimmedAlt.length < 3) {
    throw new Error(
      "Teks alternatif (alt text) wajib diisi minimal 3 karakter agar media ramah aksesibilitas.",
    );
  }

  try {
    const dataUrl = await readFileAsDataUrl(input.file);
    const dims = await readImageDimensions(dataUrl);

    const record: MediaAsset = {
      id: `media-${crypto.randomUUID().slice(0, 8)}`,
      name: input.file.name,
      src: dataUrl,
      alt: trimmedAlt,
      caption: input.caption?.trim() ?? "",
      mimeType: validation.mimeType,
      sizeBytes: input.file.size,
      width: dims.width,
      height: dims.height,
      isIllustration: false,
      isDemoFixture: false,
      createdAt: new Date().toISOString(),
    };

    const db = await getDb();
    await db.put("media", record);
    notifyDataChanged();
    return record;
  } catch (error) {
    throw new Error(formatStorageError(error));
  }
}

export async function updateMediaAssetMeta(
  id: string,
  updates: { alt: string; caption: string },
): Promise<MediaAsset> {
  const trimmedAlt = updates.alt.trim();
  if (trimmedAlt.length < 3) {
    throw new Error("Teks alternatif minimal 3 karakter.");
  }
  try {
    const db = await getDb();
    const existing = await db.get("media", id);
    if (!existing) {
      throw new Error("Media tidak ditemukan di penyimpanan lokal.");
    }
    const next: MediaAsset = {
      ...existing,
      alt: trimmedAlt,
      caption: updates.caption.trim(),
    };
    await db.put("media", next);
    notifyDataChanged();
    return next;
  } catch (error) {
    throw new Error(formatStorageError(error));
  }
}

export async function getMediaUsageCounts(): Promise<Record<string, number>> {
  const db = await getDb();
  const [events, publications, orgNodes] = await Promise.all([
    db.getAll("events"),
    db.getAll("publications"),
    db.getAll("orgChartNodes"),
  ]);
  const counts: Record<string, number> = {};
  for (const evt of events) {
    if (evt.posterMediaId) {
      counts[evt.posterMediaId] = (counts[evt.posterMediaId] ?? 0) + 1;
    }
  }
  for (const pub of publications) {
    if (pub.coverMediaId) {
      counts[pub.coverMediaId] = (counts[pub.coverMediaId] ?? 0) + 1;
    }
  }
  for (const node of orgNodes) {
    if (node.photoMediaId) {
      counts[node.photoMediaId] = (counts[node.photoMediaId] ?? 0) + 1;
    }
  }
  return counts;
}

export async function deleteMediaAsset(id: string): Promise<void> {
  try {
    const db = await getDb();
    const tx = db.transaction(
      ["media", "events", "publications", "orgChartNodes"],
      "readwrite",
    );
    const [events, publications, orgNodes] = await Promise.all([
      tx.objectStore("events").getAll(),
      tx.objectStore("publications").getAll(),
      tx.objectStore("orgChartNodes").getAll(),
    ]);

    for (const evt of events) {
      if (evt.posterMediaId === id) {
        await tx.objectStore("events").put({ ...evt, posterMediaId: null });
      }
    }
    for (const pub of publications) {
      if (pub.coverMediaId === id) {
        await tx.objectStore("publications").put({ ...pub, coverMediaId: null });
      }
    }
    for (const node of orgNodes) {
      if (node.photoMediaId === id) {
        await tx
          .objectStore("orgChartNodes")
          .put({ ...node, photoMediaId: null });
      }
    }
    await tx.objectStore("media").delete(id);
    await tx.done;
    notifyDataChanged();
  } catch (error) {
    throw new Error(formatStorageError(error));
  }
}
