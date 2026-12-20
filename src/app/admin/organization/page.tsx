"use client";

import {
  ArrowUpRight,
  CheckCircle2,
  GitBranch,
  Plus,
  RotateCcw,
  Save,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { AdminShell } from "@/components/AdminShell";
import { MediaPicker } from "@/components/MediaPicker";
import { OrgFlowchart } from "@/components/OrgFlowchart";
import { canPublishOrDelete, type AuthSession } from "@/features/auth/types";
import { getMediaMap } from "@/features/media/service";
import type { MediaAsset } from "@/features/media/types";
import { ACTIVE_PERIOD_LABEL } from "@/features/orgchart/seed";
import {
  collectDescendantIds,
  deleteOrgChartNode,
  listOrgChartNodes,
  orgNodeSchema,
  resetOrgChartToSeed,
  upsertOrgChartNode,
  type OrgNodeFormValues,
} from "@/features/orgchart/service";
import {
  ORG_NODE_CATEGORIES,
  type OrgChartNode,
} from "@/features/orgchart/types";
import { useSmenetQuery } from "@/lib/use-smenet-data";

const EMPTY_FORM: OrgNodeFormValues = {
  title: "",
  holderName: "",
  subtitle: "",
  parentId: null,
  category: "divisi",
  photoMediaId: null,
  sortOrder: 1,
};

interface OrgEditorPayload {
  nodes: OrgChartNode[];
  mediaMap: Map<string, MediaAsset>;
}

function OrgChartEditorContent({ session }: { session: AuthSession }) {
  const canEdit = canPublishOrDelete(session.role);
  const fetcher = useCallback(async (): Promise<OrgEditorPayload> => {
    const [nodes, mediaMap] = await Promise.all([
      listOrgChartNodes(),
      getMediaMap(),
    ]);
    return { nodes, mediaMap };
  }, []);

  const { data, loading, error, reload } = useSmenetQuery(fetcher);
  const nodes = useMemo(() => data?.nodes ?? [], [data]);
  const mediaMap = data?.mediaMap;

  const [mode, setMode] = useState<"edit" | "create">("create");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [feedback, setFeedback] = useState<{
    kind: "success" | "error";
    message: string;
  } | null>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<OrgNodeFormValues>({
    defaultValues: EMPTY_FORM,
  });

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedId) ?? null,
    [nodes, selectedId],
  );

  const disallowedParents = useMemo(() => {
    if (mode !== "edit" || !selectedId) return new Set<string>();
    const set = collectDescendantIds(nodes, selectedId);
    set.add(selectedId);
    return set;
  }, [mode, selectedId, nodes]);

  const parentOptions = useMemo(
    () => nodes.filter((n) => !disallowedParents.has(n.id)),
    [nodes, disallowedParents],
  );

  const handleSelectNode = (node: OrgChartNode) => {
    setMode("edit");
    setSelectedId(node.id);
    setConfirmDelete(false);
    setFeedback(null);
    clearErrors();
    reset({
      title: node.title,
      holderName: node.holderName,
      subtitle: node.subtitle,
      parentId: node.parentId,
      category: node.category,
      photoMediaId: node.photoMediaId ?? null,
      sortOrder: node.sortOrder,
    });
  };

  const handleStartCreate = () => {
    setMode("create");
    setSelectedId(null);
    setConfirmDelete(false);
    setFeedback(null);
    clearErrors();
    const defaultParent = nodes[0]?.id ?? null;
    reset({
      ...EMPTY_FORM,
      parentId: defaultParent,
      sortOrder: nodes.length + 1,
    });
  };

  const onSubmit = async (rawValues: OrgNodeFormValues) => {
    clearErrors();
    setFeedback(null);

    const normalized: OrgNodeFormValues = {
      ...rawValues,
      parentId: rawValues.parentId ? rawValues.parentId : null,
      photoMediaId: rawValues.photoMediaId || null,
      sortOrder: Number(rawValues.sortOrder) || 1,
    };

    const parsed = orgNodeSchema.safeParse(normalized);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof OrgNodeFormValues | undefined;
        if (field) {
          setError(field, { type: "manual", message: issue.message });
        }
      }
      return;
    }

    setSaving(true);
    try {
      const saved = await upsertOrgChartNode({
        id: mode === "edit" && selectedId ? selectedId : undefined,
        values: parsed.data,
      });
      await reload();
      setMode("edit");
      setSelectedId(saved.id);
      reset({
        title: saved.title,
        holderName: saved.holderName,
        subtitle: saved.subtitle,
        parentId: saved.parentId,
        category: saved.category,
        photoMediaId: saved.photoMediaId,
        sortOrder: saved.sortOrder,
      });
      setFeedback({
        kind: "success",
        message:
          mode === "edit"
            ? `Kotak "${saved.title}" berhasil diperbarui dan langsung tampil di halaman Pengurus & Struktur.`
            : `Kotak baru "${saved.title}" berhasil ditambahkan ke diagram alir ${ACTIVE_PERIOD_LABEL}.`,
      });
    } catch (err) {
      setFeedback({
        kind: "error",
        message:
          err instanceof Error
            ? err.message
            : "Gagal menyimpan perubahan bagan struktur.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedNode) return;
    setSaving(true);
    setFeedback(null);
    try {
      const deletedTitle = selectedNode.title;
      await deleteOrgChartNode(selectedNode.id);
      await reload();
      setConfirmDelete(false);
      setSelectedId(null);
      setMode("create");
      reset(EMPTY_FORM);
      setFeedback({
        kind: "success",
        message: `Kotak "${deletedTitle}" telah dihapus. Kotak bawahan (jika ada) otomatis disambungkan ke tingkat atasnya.`,
      });
    } catch (err) {
      setFeedback({
        kind: "error",
        message:
          err instanceof Error ? err.message : "Gagal menghapus kotak struktur.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setSaving(true);
    setFeedback(null);
    try {
      await resetOrgChartToSeed();
      await reload();
      setConfirmReset(false);
      setSelectedId(null);
      setMode("create");
      reset(EMPTY_FORM);
      setFeedback({
        kind: "success",
        message: "Diagram alir struktur berhasil dikembalikan ke susunan awal.",
      });
    } catch (err) {
      setFeedback({
        kind: "error",
        message:
          err instanceof Error
            ? err.message
            : "Gagal memulihkan susunan bagan struktur.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (!canEdit) {
    return (
      <div className="space-y-6">
        <div className="rounded border border-[var(--border-strong)] bg-[var(--paper-muted)] p-4 flex items-start gap-2.5 text-sm text-[var(--ink-secondary)]">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-bold">Mode Baca Saja (Peran Staff)</p>
            <p className="text-xs leading-relaxed">
              Pengeditan diagram alir dan unggah foto pengurus hanya tersedia
              untuk <strong>Admin</strong> dan <strong>Superadmin</strong>.
            </p>
          </div>
        </div>
        <OrgFlowchart nodes={nodes} mediaMap={mediaMap} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <div
          role="alert"
          className="rounded border border-[var(--danger-border)] bg-[var(--danger-bg)] p-4 text-sm text-[var(--danger-text)]"
        >
          {error}
        </div>
      )}

      {feedback && (
        <div
          role={feedback.kind === "error" ? "alert" : "status"}
          className={`rounded border p-4 flex items-start gap-2.5 text-sm ${
            feedback.kind === "success"
              ? "border-[var(--sme-green-border)] bg-[var(--sme-green-soft)] text-[var(--sme-green-text)]"
              : "border-[var(--danger-border)] bg-[var(--danger-bg)] text-[var(--danger-text)]"
          }`}
        >
          {feedback.kind === "success" ? (
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0 text-[var(--sme-green)]"
              aria-hidden="true"
            />
          ) : (
            <ShieldAlert
              className="mt-0.5 h-5 w-5 shrink-0 text-[var(--danger-solid)]"
              aria-hidden="true"
            />
          )}
          <p className="leading-relaxed">{feedback.message}</p>
        </div>
      )}

      {/* Live Clickable Flowchart */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-heading text-lg font-bold text-[var(--ink)]">
              Pratinjau Diagram Alir {ACTIVE_PERIOD_LABEL} ({nodes.length} kotak)
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Klik kotak jabatan mana saja pada diagram untuk menyunting nama,
              mengunggah foto pengurus, memindahkan posisi atasan, atau
              menghapusnya.
            </p>
          </div>
          <button
            type="button"
            onClick={handleStartCreate}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded bg-[var(--sme-blue)] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[var(--sme-blue-dark)]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Tambah kotak baru</span>
          </button>
        </div>

        {loading ? (
          <div className="h-64 rounded border border-[var(--border-hairline)] bg-[var(--paper-muted)]" />
        ) : (
          <OrgFlowchart
            nodes={nodes}
            mediaMap={mediaMap}
            selectedNodeId={selectedId}
            onSelectNode={handleSelectNode}
          />
        )}
      </section>

      {/* Node Editor Form */}
      <section className="rounded border border-[var(--border-hairline)] bg-white p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
          <div className="flex items-center gap-2">
            <GitBranch className="h-4 w-4 text-[var(--sme-blue)]" aria-hidden="true" />
            <h2 className="font-heading text-lg font-bold text-[var(--ink)]">
              {mode === "edit" && selectedNode
                ? `Sunting Kotak: ${selectedNode.title}`
                : "Tambah Kotak Jabatan Baru"}
            </h2>
          </div>

          {mode === "edit" && selectedNode && (
            <button
              type="button"
              onClick={handleStartCreate}
              className="text-xs font-semibold text-[var(--sme-blue)] hover:underline"
            >
              + Beralih ke tambah kotak baru
            </button>
          )}
        </div>

        <form
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4"
        >
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="org-title"
                className="block text-sm font-semibold text-[var(--ink)]"
              >
                Nama jabatan atau unit <span className="text-[var(--danger-text)]">*</span>
              </label>
              <input
                id="org-title"
                type="text"
                {...register("title")}
                aria-invalid={Boolean(errors.title)}
                placeholder="Contoh: Divisi Riset & Kompetisi"
                className={`w-full rounded border px-3.5 py-2 text-sm text-[var(--ink)] ${
                  errors.title
                    ? "border-[var(--danger-solid)] bg-[var(--danger-bg)]"
                    : "border-[var(--border-strong)] bg-white"
                }`}
              />
              {errors.title && (
                <p role="alert" className="text-xs text-[var(--danger-solid)]">
                  {errors.title.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="org-holder"
                className="block text-sm font-semibold text-[var(--ink)]"
              >
                Nama pemegang jabatan (opsional)
              </label>
              <input
                id="org-holder"
                type="text"
                {...register("holderName")}
                placeholder="Contoh: Fatur Humaidy Aprianto"
                className="w-full rounded border border-[var(--border-strong)] bg-white px-3.5 py-2 text-sm text-[var(--ink)]"
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-1.5">
              <label
                htmlFor="org-parent"
                className="block text-sm font-semibold text-[var(--ink)]"
              >
                Garis koordinasi dari (atasan)
              </label>
              <select
                id="org-parent"
                {...register("parentId")}
                className="w-full rounded border border-[var(--border-strong)] bg-white px-3 py-2 text-sm text-[var(--ink)]"
              >
                <option value="">Puncak Bagan (Tanpa Atasan)</option>
                {parentOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.title}
                    {opt.holderName ? ` (${opt.holderName})` : ""}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="org-category"
                className="block text-sm font-semibold text-[var(--ink)]"
              >
                Tingkat / warna kotak
              </label>
              <select
                id="org-category"
                {...register("category")}
                className="w-full rounded border border-[var(--border-strong)] bg-white px-3 py-2 text-sm text-[var(--ink)]"
              >
                {ORG_NODE_CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="org-order"
                className="block text-sm font-semibold text-[var(--ink)]"
              >
                Urutan cabang (kiri ke kanan)
              </label>
              <input
                id="org-order"
                type="number"
                min={1}
                max={99}
                {...register("sortOrder", { valueAsNumber: true })}
                className="w-full rounded border border-[var(--border-strong)] bg-white px-3.5 py-2 text-sm text-[var(--ink)]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="org-subtitle"
              className="block text-sm font-semibold text-[var(--ink)]"
            >
              Ringkasan tugas atau keterangan (opsional)
            </label>
            <input
              id="org-subtitle"
              type="text"
              {...register("subtitle")}
              placeholder="Contoh: Mengelola situs web chapter, dokumentasi, dan publikasi digital"
              className="w-full rounded border border-[var(--border-strong)] bg-white px-3.5 py-2 text-sm text-[var(--ink)]"
            />
          </div>

          {/* Officer Photo Upload / Picker */}
          <Controller
            name="photoMediaId"
            control={control}
            render={({ field }) => (
              <MediaPicker
                label="Foto pengurus pada kotak diagram (opsional)"
                helperText="Unggah foto langsung (JPEG, PNG, atau WebP hingga 2 MB) atau pilih dari Pustaka Media."
                selectedMediaId={field.value}
                onSelect={field.onChange}
              />
            )}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-4">
            <div className="flex flex-wrap items-center gap-2">
              {mode === "edit" && selectedNode && (
                confirmDelete ? (
                  <div className="inline-flex items-center gap-2 rounded border border-[var(--danger-border)] bg-[var(--danger-bg)] px-3 py-1.5 text-xs">
                    <span className="font-semibold text-[var(--danger-text)]">
                      Hapus kotak ini?
                    </span>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void handleDelete()}
                      className="font-bold text-[var(--danger-text)] hover:underline"
                    >
                      Ya, hapus
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="text-[var(--ink-secondary)] hover:underline"
                    >
                      Batal
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded border border-[var(--danger-border)] bg-white px-3.5 py-2 text-xs font-semibold text-[var(--danger-text)] hover:bg-[var(--danger-bg)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Hapus kotak</span>
                  </button>
                )
              )}
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-[42px] items-center gap-2 rounded bg-[var(--sme-blue)] px-5 py-2 text-sm font-semibold text-white hover:bg-[var(--sme-blue-dark)] disabled:opacity-60"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>
                {saving
                  ? "Menyimpan..."
                  : mode === "edit"
                    ? "Simpan Perubahan Kotak"
                    : "Tambahkan ke Diagram"}
              </span>
            </button>
          </div>
        </form>
      </section>

      {/* Reset Utility */}
      <section className="rounded border border-[var(--border-hairline)] bg-[var(--paper-muted)] p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-[var(--ink-secondary)]">
          Ingin mengembalikan susunan diagram alir {ACTIVE_PERIOD_LABEL} ke
          template awal?
        </p>
        {confirmReset ? (
          <div className="inline-flex items-center gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleReset()}
              className="rounded bg-[var(--danger-solid)] px-3 py-1.5 text-xs font-semibold text-white"
            >
              Ya, pulihkan
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded border border-[var(--border-strong)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--ink)]"
            >
              Batal
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded border border-[var(--border-strong)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--sme-blue)] hover:text-[var(--sme-blue)]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Pulihkan bagan awal</span>
          </button>
        )}
      </section>
    </div>
  );
}

export default function AdminOrganizationPage() {
  return (
    <AdminShell
      title={`Pengurus & Struktur (${ACTIVE_PERIOD_LABEL})`}
      subtitle="Susun diagram alir kepengurusan aktif 2026/2027 dan unggah foto pengurus. Dapat disunting oleh Admin dan Superadmin."
      actions={
        <>
          <Link
            href="/people"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded bg-[var(--sme-blue)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--sme-blue-dark)]"
          >
            <span>Lihat halaman Pengurus</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/about/organization"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded border border-[var(--border-strong)] bg-white px-4 py-2 text-sm font-semibold text-[var(--ink)] hover:border-[var(--sme-blue)] hover:text-[var(--sme-blue)]"
          >
            <span>Lihat halaman Struktur</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </>
      }
    >
      {(session) => <OrgChartEditorContent session={session} />}
    </AdminShell>
  );
}
