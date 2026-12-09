import { getDemoReferenceDate } from "@/lib/demo-clock";
import type {
  Event,
  EventRegistrationStatus,
  EventTimeBucket,
} from "./types";

export function isValidWebUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return (
      (parsed.protocol === "http:" || parsed.protocol === "https:") &&
      Boolean(parsed.hostname)
    );
  } catch {
    return false;
  }
}

export function getEventTimeBucket(
  event: Event,
  referenceDate: Date = getDemoReferenceDate(),
): EventTimeBucket {
  if (event.status !== "published") return "draft";
  if (!event.startAt) return "draft";
  const startTime = new Date(event.startAt).getTime();
  if (Number.isNaN(startTime)) return "draft";
  return startTime >= referenceDate.getTime() ? "upcoming" : "past";
}

export function getEventRegistrationStatus(
  event: Event,
  referenceDate: Date = getDemoReferenceDate(),
): EventRegistrationStatus {
  const bucket = getEventTimeBucket(event, referenceDate);
  if (bucket === "draft") return "draft";
  if (bucket === "past") return "event_ended";
  if (event.registrationMode === "info_only") return "info_only";

  if (event.registrationDeadline) {
    const deadlineTime = new Date(event.registrationDeadline).getTime();
    if (!Number.isNaN(deadlineTime) && deadlineTime < referenceDate.getTime()) {
      return "closed";
    }
  }

  if (event.registrationMode === "external_url") {
    return isValidWebUrl(event.registrationUrl) ? "open_external" : "info_only";
  }

  return "open_demo_preview";
}

export function compareUpcomingEvents(a: Event, b: Event): number {
  const timeA = a.startAt ? new Date(a.startAt).getTime() : Number.MAX_SAFE_INTEGER;
  const timeB = b.startAt ? new Date(b.startAt).getTime() : Number.MAX_SAFE_INTEGER;
  if (timeA !== timeB) return timeA - timeB;
  return a.slug.localeCompare(b.slug, "id");
}

export function comparePastEvents(a: Event, b: Event): number {
  const timeA = a.startAt ? new Date(a.startAt).getTime() : 0;
  const timeB = b.startAt ? new Date(b.startAt).getTime() : 0;
  if (timeA !== timeB) return timeB - timeA;
  return a.slug.localeCompare(b.slug, "id");
}

export function partitionPublishedEvents(
  events: Event[],
  referenceDate: Date = getDemoReferenceDate(),
): { upcoming: Event[]; archive: Event[] } {
  const published = events.filter((e) => e.status === "published" && Boolean(e.startAt));
  const upcoming = published
    .filter((e) => getEventTimeBucket(e, referenceDate) === "upcoming")
    .sort(compareUpcomingEvents);
  const archive = published
    .filter((e) => getEventTimeBucket(e, referenceDate) === "past")
    .sort(comparePastEvents);
  return { upcoming, archive };
}

export type HomeAgendaSelection =
  | { kind: "upcoming"; event: Event }
  | { kind: "latest_archive"; event: Event }
  | { kind: "empty"; event: null };

export function selectHomeAgendaEvent(
  events: Event[],
  referenceDate: Date = getDemoReferenceDate(),
): HomeAgendaSelection {
  const { upcoming, archive } = partitionPublishedEvents(events, referenceDate);
  if (upcoming.length > 0) {
    return { kind: "upcoming", event: upcoming[0] };
  }
  if (archive.length > 0) {
    return { kind: "latest_archive", event: archive[0] };
  }
  return { kind: "empty", event: null };
}

export function getEventStatusLabel(
  event: Event,
  referenceDate: Date = getDemoReferenceDate(),
): {
  label: string;
  tone: "draft" | "open" | "closed" | "info" | "past";
} {
  const regStatus = getEventRegistrationStatus(event, referenceDate);
  switch (regStatus) {
    case "draft":
      return { label: "Draf", tone: "draft" };
    case "event_ended":
      return { label: "Selesai", tone: "past" };
    case "closed":
      return { label: "Pendaftaran ditutup", tone: "closed" };
    case "open_external":
      return { label: "Pendaftaran dibuka", tone: "open" };
    case "open_demo_preview":
      return { label: "Pendaftaran dibuka (Demo)", tone: "open" };
    case "info_only":
      return { label: "Informasi terbuka", tone: "info" };
  }
}
