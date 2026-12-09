export const DEMO_REFERENCE_ISO = "2026-12-08T10:00:00+07:00";
export const DEMO_REFERENCE_LABEL = "8 Desember 2026, 10.00 WIB";

export function getDemoReferenceDate(): Date {
  return new Date(DEMO_REFERENCE_ISO);
}

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  timeZone: "Asia/Jakarta",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const shortDateFormatter = new Intl.DateTimeFormat("id-ID", {
  timeZone: "Asia/Jakarta",
  day: "numeric",
  month: "short",
  year: "numeric",
});

const weekdayDateFormatter = new Intl.DateTimeFormat("id-ID", {
  timeZone: "Asia/Jakarta",
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const timeFormatter = new Intl.DateTimeFormat("id-ID", {
  timeZone: "Asia/Jakarta",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export function formatDateWib(isoString?: string | null): string {
  if (!isoString) return "Belum dijadwalkan";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "Tanggal tidak valid";
  return dateFormatter.format(date);
}

export function formatShortDateWib(isoString?: string | null): string {
  if (!isoString) return "Belum dijadwalkan";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "Tanggal tidak valid";
  return shortDateFormatter.format(date);
}

export function formatDateTimeWib(isoString?: string | null): string {
  if (!isoString) return "Belum dijadwalkan";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "Tanggal tidak valid";
  const datePart = weekdayDateFormatter.format(date);
  const timePart = timeFormatter.format(date).replace(":", ".");
  return `${datePart}, ${timePart} WIB`;
}

export function formatCompactDateTimeWib(isoString?: string | null): string {
  if (!isoString) return "Belum dijadwalkan";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "Tanggal tidak valid";
  const datePart = dateFormatter.format(date);
  const timePart = timeFormatter.format(date).replace(":", ".");
  return `${datePart} pukul ${timePart} WIB`;
}

/**
 * Convert an ISO timestamp into a WIB `YYYY-MM-DDTHH:mm` value for `<input type="datetime-local">`.
 */
export function toWibInputValue(isoString?: string | null): string {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const hour = get("hour") === "24" ? "00" : get("hour");
  return `${get("year")}-${get("month")}-${get("day")}T${hour}:${get("minute")}`;
}

/**
 * Convert a WIB `YYYY-MM-DDTHH:mm` input string back to ISO string with explicit `+07:00` offset.
 */
export function fromWibInputValue(inputValue?: string | null): string | null {
  if (!inputValue || !inputValue.trim()) return null;
  const trimmed = inputValue.trim();
  const normalized = trimmed.length === 16 ? `${trimmed}:00+07:00` : `${trimmed}+07:00`;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return null;
  return normalized;
}

export function slugify(text: string): string {
  const base = text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
  return base || "konten";
}

export function createUniqueSlug(baseText: string, existingSlugs: Set<string>): string {
  const base = slugify(baseText);
  if (!existingSlugs.has(base)) return base;
  let counter = 2;
  while (existingSlugs.has(`${base}-${counter}`)) {
    counter += 1;
  }
  return `${base}-${counter}`;
}

export function createPublishTimestamp(existingPublishedAt?: string | null): string {
  if (existingPublishedAt) return existingPublishedAt;
  const sec = String(new Date().getSeconds()).padStart(2, "0");
  return `2026-12-08T10:00:${sec}+07:00`;
}
