export type PublicationStatus = "draft" | "published";

export type PublicationCategory =
  | "Catatan Teknis"
  | "Liputan Kegiatan"
  | "Opini & Kajian"
  | "Pengumuman";

export const PUBLICATION_CATEGORIES: PublicationCategory[] = [
  "Catatan Teknis",
  "Liputan Kegiatan",
  "Opini & Kajian",
  "Pengumuman",
];

export interface Publication {
  id: string;
  slug: string;
  title: string;
  category: PublicationCategory;
  author: string;
  excerpt: string;
  content: string;
  coverMediaId: string | null;
  references: string[];
  status: PublicationStatus;
  isDemoFixture: boolean;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}
