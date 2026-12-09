import { formatStorageError, getDb, notifyDataChanged } from "@/lib/db";
import {
  createPublishTimestamp,
  createUniqueSlug,
  fromWibInputValue,
} from "@/lib/demo-clock";
import { comparePastEvents, compareUpcomingEvents, getEventTimeBucket } from "./rules";
import { eventDraftSchema, eventPublishSchema, type EventFormValues } from "./schema";
import type { Event } from "./types";

export async function listAllEvents(): Promise<Event[]> {
  const db = await getDb();
  const events = await db.getAll("events");
  return events.sort((a, b) => {
    // Drafts first in admin, or sort by updatedAt descending
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });
}

export async function listPublishedEvents(): Promise<Event[]> {
  const db = await getDb();
  const events = await db.getAll("events");
  const published = events.filter((e) => e.status === "published" && Boolean(e.startAt));
  const upcoming = published
    .filter((e) => getEventTimeBucket(e) === "upcoming")
    .sort(compareUpcomingEvents);
  const past = published
    .filter((e) => getEventTimeBucket(e) === "past")
    .sort(comparePastEvents);
  return [...upcoming, ...past];
}

export async function getPublishedEventBySlug(slug: string): Promise<Event | null> {
  const db = await getDb();
  const event = await db.getFromIndex("events", "by-slug", slug);
  if (!event || event.status !== "published") return null;
  return event;
}

export async function getEventById(id: string): Promise<Event | null> {
  const db = await getDb();
  const event = await db.get("events", id);
  return event ?? null;
}

export async function getEventBySlugForAdmin(slug: string): Promise<Event | null> {
  const db = await getDb();
  const event = await db.getFromIndex("events", "by-slug", slug);
  return event ?? null;
}

export interface SaveEventInput {
  id?: string;
  values: EventFormValues;
}

async function upsertEvent(
  input: SaveEventInput,
  targetStatus: "draft" | "published",
): Promise<Event> {
  const parsed =
    targetStatus === "published"
      ? eventPublishSchema.safeParse(input.values)
      : eventDraftSchema.safeParse(input.values);

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    throw new Error(firstIssue?.message ?? "Periksa kembali isian kegiatan.");
  }

  try {
    const db = await getDb();
    const allEvents = await db.getAll("events");
    const existing = input.id ? allEvents.find((e) => e.id === input.id) : undefined;
    const nowIso = new Date().toISOString();

    let slug: string;
    if (existing) {
      // Preserve unique slug permanently when title or fields change
      slug = existing.slug;
    } else {
      const existingSlugs = new Set(allEvents.map((e) => e.slug));
      slug = createUniqueSlug(parsed.data.title, existingSlugs);
    }

    const startAtIso = fromWibInputValue(parsed.data.startAtInput);
    const deadlineIso = fromWibInputValue(parsed.data.registrationDeadlineInput);

    const record: Event = {
      id: existing?.id ?? `evt-${crypto.randomUUID().slice(0, 8)}`,
      slug,
      title: parsed.data.title.trim(),
      category: parsed.data.category,
      startAt: startAtIso,
      registrationDeadline: deadlineIso,
      location: parsed.data.location.trim(),
      description: parsed.data.description.trim(),
      documentationSummary: parsed.data.documentationSummary.trim(),
      status: targetStatus,
      posterMediaId: parsed.data.posterMediaId || null,
      registrationMode: parsed.data.registrationMode,
      registrationUrl:
        parsed.data.registrationMode === "external_url"
          ? parsed.data.registrationUrl.trim()
          : "",
      registrationNote: parsed.data.registrationNote.trim(),
      isDemoFixture: existing ? existing.isDemoFixture : false,
      publishedAt:
        targetStatus === "published"
          ? createPublishTimestamp(existing?.publishedAt)
          : existing?.publishedAt ?? null,
      createdAt: existing?.createdAt ?? nowIso,
      updatedAt: nowIso,
    };

    await db.put("events", record);
    notifyDataChanged();
    return record;
  } catch (error) {
    throw new Error(formatStorageError(error));
  }
}

export async function saveEventDraft(input: SaveEventInput): Promise<Event> {
  return upsertEvent(input, "draft");
}

export async function publishEvent(input: SaveEventInput): Promise<Event> {
  return upsertEvent(input, "published");
}

export async function deleteEvent(id: string): Promise<void> {
  try {
    const db = await getDb();
    await db.delete("events", id);
    notifyDataChanged();
  } catch (error) {
    throw new Error(formatStorageError(error));
  }
}
