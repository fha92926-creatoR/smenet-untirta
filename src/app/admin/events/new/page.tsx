"use client";

import { AdminShell } from "@/components/AdminShell";
import { EventEditorForm } from "@/components/EventEditorForm";
import { canPublishOrDelete } from "@/features/auth/types";

export default function AdminNewEventPage() {
  return (
    <AdminShell
      title="Buat Kegiatan Baru"
      subtitle="Simpan sebagai draf kapan saja dengan judul, lalu lengkapi detail sebelum diterbitkan."
    >
      {(session) => (
        <EventEditorForm canPublish={canPublishOrDelete(session.role)} />
      )}
    </AdminShell>
  );
}
