export type OrgNodeCategory = "pimpinan" | "bph" | "divisi" | "staf";

export const ORG_NODE_CATEGORIES: Array<{
  value: OrgNodeCategory;
  label: string;
}> = [
  { value: "pimpinan", label: "Pimpinan Utama" },
  { value: "bph", label: "Badan Pengurus Harian (BPH)" },
  { value: "divisi", label: "Divisi Operasional" },
  { value: "staf", label: "Sub-Tim / Staf" },
];

export interface OrgChartNode {
  id: string;
  parentId: string | null;
  title: string;
  holderName: string;
  subtitle: string;
  category: OrgNodeCategory;
  photoMediaId: string | null;
  sortOrder: number;
  updatedAt: string;
}

export interface OrgChartTreeNode extends OrgChartNode {
  children: OrgChartTreeNode[];
}
