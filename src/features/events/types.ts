export type EventStatus = "draft" | "published";

export type EventCategory =
  | "Seminar"
  | "Workshop"
  | "Kunjungan Industri"
  | "Rekrutmen"
  | "Kompetisi";

export const EVENT_CATEGORIES: EventCategory[] = [
  "Seminar",
  "Workshop",
  "Kunjungan Industri",
  "Rekrutmen",
  "Kompetisi",
];

export type RegistrationMode = "demo_preview" | "external_url" | "info_only";

export interface Event {
  id: string;
  slug: string;
  title: string;
  category: EventCategory;
  startAt: string | null;
  registrationDeadline: string | null;
  location: string;
  description: string;
  documentationSummary: string;
  status: EventStatus;
  posterMediaId: string | null;
  registrationMode: RegistrationMode;
  registrationUrl: string;
  registrationNote: string;
  isDemoFixture: boolean;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type EventTimeBucket = "draft" | "upcoming" | "past";

export type EventRegistrationStatus =
  | "draft"
  | "event_ended"
  | "closed"
  | "open_external"
  | "open_demo_preview"
  | "info_only";
