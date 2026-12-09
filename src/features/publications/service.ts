import { formatStorageError, getDb, notifyDataChanged } from "@/lib/db";
import { createPublishTimestamp, createUniqueSlug } from "@/lib/demo-clock";
import {
  publicationDraftSchema,
  publicationPublishSchema,
  type PublicationFormValues,
} from "./schema";
import type { Publication } from "./types";

function parseReferences(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

function deriveExcerpt(excerpt: string, content: string): string {
  const trimmedExcerpt = excerpt.trim();
  if (trimmedExcerpt) return trimmedExcerpt;
  const firstParagraph = content
    .split(/\n+/)
    .map((p) => p.trim())
    .find(Boolean);
  if (!firstParagraph) return "";
  return firstParagraph.length > 180
    ? `${firstParagraph.slice(0, 177).trimEnd()}...`
    : firstParagraph;
}

export async function listAllPublications(): Promise<Publication[]> {
  const db = await getDb();
  const items = await db.getAll("publications");
  return items.sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );
}

export async function listPublishedPublications(): Promise<Publication[]> {
  const db = await getDb();
  const items = await db.getAll("publications");
  return items
    .filter((item) => item.status === "published" && Boolean(item.publishedAt))
    .sort((a, b) => {
      const timeA = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
      const timeB = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
      if (timeA !== timeB) return timeB - timeA;
      return a.slug.localeCompare(b.slug, "id");
    });
}

export async function getPublishedPublicationBySlug(
  slug: string,
): Promise<Publication | null> {
  const db = await getDb();
  const item = await db.getFromIndex("publications", "by-slug", slug);
  if (!item || item.status !== "published" || !item.publishedAt) return null;
  return item;
}

export async function getPublicationById(id: string): Promise<Publication | null> {
  const db = await getDb();
  const item = await db.get("publications", id);
  return item ?? null;
}

export interface SavePublicationInput {
  id?: string;
  values: PublicationFormValues;
}

async function upsertPublication(
  input: SavePublicationInput,
  targetStatus: "draft" | "published",
): Promise<Publication> {
  const parsed =
    targetStatus === "published"
      ? publicationPublishSchema.safeParse(input.values)
      : publicationDraftSchema.safeParse(input.values);

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    throw new Error(firstIssue?.message ?? "Periksa kembali isian publikasi.");
  }

  try {
    const db = await getDb();
    const allItems = await db.getAll("publications");
    const existing = input.id
      ? allItems.find((p) => p.id === input.id)
      : undefined;
    const nowIso = new Date().toISOString();

    const slug = existing
      ? existing.slug
      : createUniqueSlug(
          parsed.data.title,
          new Set(allItems.map((item) => item.slug)),
        );

    const record: Publication = {
      id: existing?.id ?? `pub-${crypto.randomUUID().slice(0, 8)}`,
      slug,
      title: parsed.data.title.trim(),
      category: parsed.data.category,
      author: parsed.data.author.trim(),
      excerpt: deriveExcerpt(parsed.data.excerpt, parsed.data.content),
      content: parsed.data.content.trim(),
      coverMediaId: parsed.data.coverMediaId || null,
      references: parseReferences(parsed.data.referencesText),
      status: targetStatus,
      isDemoFixture: existing ? existing.isDemoFixture : false,
      publishedAt:
        targetStatus === "published"
          ? createPublishTimestamp(existing?.publishedAt)
          : existing?.publishedAt ?? null,
      createdAt: existing?.createdAt ?? nowIso,
      updatedAt: nowIso,
    };

    await db.put("publications", record);
    notifyDataChanged();
    return record;
  } catch (error) {
    throw new Error(formatStorageError(error));
  }
}

export async function savePublicationDraft(
  input: SavePublicationInput,
): Promise<Publication> {
  return upsertPublication(input, "draft");
}

export async function publishPublication(
  input: SavePublicationInput,
): Promise<Publication> {
  return upsertPublication(input, "published");
}

export async function deletePublication(id: string): Promise<void> {
  try {
    const db = await getDb();
    await db.delete("publications", id);
    notifyDataChanged();
  } catch (error) {
    throw new Error(formatStorageError(error));
  }
}
