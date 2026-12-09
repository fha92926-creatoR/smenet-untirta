"use client";

import { AdminShell } from "@/components/AdminShell";
import { PublicationEditorForm } from "@/components/PublicationEditorForm";
import { canPublishOrDelete } from "@/features/auth/types";

export default function AdminNewPublicationPage() {
  return (
    <AdminShell
      title="Buat Publikasi Baru"
      subtitle="Simpan draf dengan judul terlebih dahulu, tinjau tampilan baca, lalu terbitkan ke daftar publikasi."
    >
      {(session) => (
        <PublicationEditorForm canPublish={canPublishOrDelete(session.role)} />
      )}
    </AdminShell>
  );
}
