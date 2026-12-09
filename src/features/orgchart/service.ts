import { z } from "zod";
import { formatStorageError, getDb, notifyDataChanged } from "@/lib/db";
import { SEED_ORG_CHART_NODES } from "./seed";
import type {
  OrgChartNode,
  OrgChartTreeNode,
  OrgNodeCategory,
} from "./types";

const categoryEnum = z.enum([
  "pimpinan",
  "bph",
  "divisi",
  "staf",
] satisfies [OrgNodeCategory, ...OrgNodeCategory[]]);

export const orgNodeSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Nama jabatan atau unit minimal 2 karakter.")
    .max(80, "Nama jabatan maksimal 80 karakter."),
  holderName: z
    .string()
    .trim()
    .max(80, "Nama pengurus maksimal 80 karakter."),
  subtitle: z
    .string()
    .trim()
    .max(160, "Keterangan tugas maksimal 160 karakter."),
  parentId: z.string().nullable(),
  category: categoryEnum,
  photoMediaId: z.string().nullable(),
  sortOrder: z.number().int().min(1).max(99),
});

export type OrgNodeFormValues = z.infer<typeof orgNodeSchema>;

export function buildOrgChartForest(nodes: OrgChartNode[]): OrgChartTreeNode[] {
  const byId = new Map<string, OrgChartTreeNode>();
  for (const node of nodes) {
    byId.set(node.id, { ...node, children: [] });
  }

  const roots: OrgChartTreeNode[] = [];

  for (const node of byId.values()) {
    if (node.parentId && node.parentId !== node.id && byId.has(node.parentId)) {
      byId.get(node.parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  }

  const sortRecursive = (items: OrgChartTreeNode[]) => {
    items.sort((a, b) => {
      if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
      return a.title.localeCompare(b.title, "id");
    });
    for (const item of items) {
      sortRecursive(item.children);
    }
  };

  sortRecursive(roots);
  return roots;
}

export function collectDescendantIds(
  nodes: OrgChartNode[],
  rootId: string,
): Set<string> {
  const result = new Set<string>();
  const queue = [rootId];
  while (queue.length > 0) {
    const current = queue.shift()!;
    for (const node of nodes) {
      if (node.parentId === current && !result.has(node.id)) {
        result.add(node.id);
        queue.push(node.id);
      }
    }
  }
  return result;
}

export async function listOrgChartNodes(): Promise<OrgChartNode[]> {
  const db = await getDb();
  const nodes = await db.getAll("orgChartNodes");
  return nodes
    .map((node) => ({
      ...node,
      photoMediaId: node.photoMediaId ?? null,
    }))
    .sort((a, b) => {
      if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
      return a.title.localeCompare(b.title, "id");
    });
}

export async function upsertOrgChartNode(input: {
  id?: string;
  values: OrgNodeFormValues;
}): Promise<OrgChartNode> {
  const parsed = orgNodeSchema.safeParse(input.values);
  if (!parsed.success) {
    throw new Error(
      parsed.error.issues[0]?.message ?? "Periksa kembali isian struktur.",
    );
  }

  try {
    const db = await getDb();
    const allNodes = await db.getAll("orgChartNodes");
    const existing = input.id
      ? allNodes.find((n) => n.id === input.id)
      : undefined;

    const targetParentId = parsed.data.parentId || null;

    if (existing && targetParentId) {
      if (targetParentId === existing.id) {
        throw new Error("Kotak jabatan tidak boleh merujuk dirinya sendiri sebagai atasan.");
      }
      const descendants = collectDescendantIds(allNodes, existing.id);
      if (descendants.has(targetParentId)) {
        throw new Error(
          "Pilihan atasan tidak valid karena akan membentuk alur melingkar dengan bawahan kotak ini.",
        );
      }
    }

    const record: OrgChartNode = {
      id: existing?.id ?? `org-${crypto.randomUUID().slice(0, 8)}`,
      parentId: targetParentId,
      title: parsed.data.title,
      holderName: parsed.data.holderName,
      subtitle: parsed.data.subtitle,
      category: parsed.data.category,
      photoMediaId: parsed.data.photoMediaId || null,
      sortOrder: parsed.data.sortOrder,
      updatedAt: new Date().toISOString(),
    };

    await db.put("orgChartNodes", record);
    notifyDataChanged();
    return record;
  } catch (error) {
    if (error instanceof Error && error.message.includes("alur melingkar")) {
      throw error;
    }
    if (error instanceof Error && error.message.includes("dirinya sendiri")) {
      throw error;
    }
    throw new Error(formatStorageError(error));
  }
}

export async function deleteOrgChartNode(id: string): Promise<void> {
  try {
    const db = await getDb();
    const allNodes = await db.getAll("orgChartNodes");
    const target = allNodes.find((n) => n.id === id);
    if (!target) return;

    const children = allNodes.filter((n) => n.parentId === id);
    if (target.parentId === null && children.length > 0 && allNodes.length > 1) {
      // Promote first child as new root and attach remaining children under it or target's parent
      const promoted = children[0];
      const tx = db.transaction("orgChartNodes", "readwrite");
      await tx.objectStore("orgChartNodes").put({
        ...promoted,
        parentId: null,
        updatedAt: new Date().toISOString(),
      });
      for (const sibling of children.slice(1)) {
        await tx.objectStore("orgChartNodes").put({
          ...sibling,
          parentId: promoted.id,
          updatedAt: new Date().toISOString(),
        });
      }
      await tx.objectStore("orgChartNodes").delete(id);
      await tx.done;
    } else {
      // Re-attach direct children to target's parent so no branch is accidentally lost
      const tx = db.transaction("orgChartNodes", "readwrite");
      for (const child of children) {
        await tx.objectStore("orgChartNodes").put({
          ...child,
          parentId: target.parentId,
          updatedAt: new Date().toISOString(),
        });
      }
      await tx.objectStore("orgChartNodes").delete(id);
      await tx.done;
    }

    notifyDataChanged();
  } catch (error) {
    throw new Error(formatStorageError(error));
  }
}

export async function resetOrgChartToSeed(): Promise<void> {
  try {
    const db = await getDb();
    const tx = db.transaction("orgChartNodes", "readwrite");
    await tx.objectStore("orgChartNodes").clear();
    for (const node of SEED_ORG_CHART_NODES) {
      await tx.objectStore("orgChartNodes").put(node);
    }
    await tx.done;
    notifyDataChanged();
  } catch (error) {
    throw new Error(formatStorageError(error));
  }
}
