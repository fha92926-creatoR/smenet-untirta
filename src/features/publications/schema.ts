import { z } from "zod";
import type { PublicationCategory } from "./types";

const publicationCategoryEnum = z.enum([
  "Catatan Teknis",
  "Liputan Kegiatan",
  "Opini & Kajian",
  "Pengumuman",
] satisfies [PublicationCategory, ...PublicationCategory[]]);

export const publicationFormBaseSchema = z.object({
  title: z.string(),
  category: publicationCategoryEnum,
  author: z.string(),
  excerpt: z.string(),
  content: z.string(),
  coverMediaId: z.string().nullable(),
  referencesText: z.string(),
});

export type PublicationFormValues = z.infer<typeof publicationFormBaseSchema>;

export const publicationDraftSchema = publicationFormBaseSchema.superRefine(
  (data, ctx) => {
    if (data.title.trim().length < 2) {
      ctx.addIssue({
        code: "custom",
        path: ["title"],
        message: "Judul publikasi minimal 2 karakter agar draf dapat disimpan.",
      });
    }
  },
);

export const publicationPublishSchema = publicationFormBaseSchema.superRefine(
  (data, ctx) => {
    if (data.title.trim().length < 3) {
      ctx.addIssue({
        code: "custom",
        path: ["title"],
        message: "Judul publikasi wajib diisi minimal 3 karakter sebelum terbit.",
      });
    }
    if (data.author.trim().length < 2) {
      ctx.addIssue({
        code: "custom",
        path: ["author"],
        message: "Nama penulis atau tim redaksi wajib diisi sebelum terbit.",
      });
    }
    if (data.content.trim().length < 20) {
      ctx.addIssue({
        code: "custom",
        path: ["content"],
        message: "Isi tulisan wajib diisi minimal 20 karakter sebelum terbit.",
      });
    }
  },
);
