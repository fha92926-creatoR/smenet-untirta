import { z } from "zod";
import { fromWibInputValue } from "@/lib/demo-clock";
import { isValidWebUrl } from "./rules";
import type { EventCategory, RegistrationMode } from "./types";

const categoryEnum = z.enum([
  "Seminar",
  "Workshop",
  "Kunjungan Industri",
  "Rekrutmen",
  "Kompetisi",
] satisfies [EventCategory, ...EventCategory[]]);

const registrationModeEnum = z.enum([
  "demo_preview",
  "external_url",
  "info_only",
] satisfies [RegistrationMode, ...RegistrationMode[]]);

export const eventFormBaseSchema = z.object({
  title: z.string(),
  category: categoryEnum,
  startAtInput: z.string(),
  registrationDeadlineInput: z.string(),
  location: z.string(),
  description: z.string(),
  documentationSummary: z.string(),
  posterMediaId: z.string().nullable(),
  registrationMode: registrationModeEnum,
  registrationUrl: z.string(),
  registrationNote: z.string(),
});

export type EventFormValues = z.infer<typeof eventFormBaseSchema>;

export const eventDraftSchema = eventFormBaseSchema.superRefine((data, ctx) => {
  if (data.title.trim().length < 2) {
    ctx.addIssue({
      code: "custom",
      path: ["title"],
      message: "Judul kegiatan minimal 2 karakter agar draf dapat disimpan.",
    });
  }
});

export const eventPublishSchema = eventFormBaseSchema.superRefine(
  (data, ctx) => {
    if (data.title.trim().length < 3) {
      ctx.addIssue({
        code: "custom",
        path: ["title"],
        message: "Judul kegiatan wajib diisi minimal 3 karakter sebelum terbit.",
      });
    }

    const startIso = fromWibInputValue(data.startAtInput);
    if (!startIso) {
      ctx.addIssue({
        code: "custom",
        path: ["startAtInput"],
        message: "Jadwal pelaksanaan (WIB) wajib diisi dengan tanggal dan jam yang valid.",
      });
    }

    if (data.location.trim().length < 3) {
      ctx.addIssue({
        code: "custom",
        path: ["location"],
        message: "Lokasi atau format pelaksanaan wajib diisi sebelum terbit.",
      });
    }

    if (data.description.trim().length < 15) {
      ctx.addIssue({
        code: "custom",
        path: ["description"],
        message: "Deskripsi kegiatan wajib diisi minimal 15 karakter agar informatif.",
      });
    }

    if (data.registrationDeadlineInput.trim().length > 0) {
      const deadlineIso = fromWibInputValue(data.registrationDeadlineInput);
      if (!deadlineIso) {
        ctx.addIssue({
          code: "custom",
          path: ["registrationDeadlineInput"],
          message: "Format tenggat pendaftaran tidak valid.",
        });
      } else if (startIso) {
        const deadlineMs = new Date(deadlineIso).getTime();
        const startMs = new Date(startIso).getTime();
        if (deadlineMs > startMs) {
          ctx.addIssue({
            code: "custom",
            path: ["registrationDeadlineInput"],
            message: "Tenggat pendaftaran tidak boleh melewati waktu mulai acara.",
          });
        }
      }
    }

    if (data.registrationMode === "external_url") {
      if (!data.registrationUrl.trim()) {
        ctx.addIssue({
          code: "custom",
          path: ["registrationUrl"],
          message: "Masukkan tautan pendaftaran penyelenggara atau ubah mode pendaftaran.",
        });
      } else if (!isValidWebUrl(data.registrationUrl)) {
        ctx.addIssue({
          code: "custom",
          path: ["registrationUrl"],
          message: "Gunakan URL web yang valid diawali https:// atau http://.",
        });
      }
    }
  },
);
