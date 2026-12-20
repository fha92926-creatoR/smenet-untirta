"use client";

import { User } from "lucide-react";
import { useState } from "react";
import type { MediaAsset } from "@/features/media/types";
import { buildOrgChartForest } from "@/features/orgchart/service";
import type {
  OrgChartNode,
  OrgChartTreeNode,
  OrgNodeCategory,
} from "@/features/orgchart/types";

interface OrgFlowchartProps {
  nodes: OrgChartNode[];
  mediaMap?: Map<string, MediaAsset>;
  selectedNodeId?: string | null;
  onSelectNode?: (node: OrgChartNode) => void;
}

const CATEGORY_META: Record<
  OrgNodeCategory,
  {
    label: string;
    cardClass: string;
    badgeClass: string;
    avatarBg: string;
  }
> = {
  pimpinan: {
    label: "Pimpinan",
    cardClass: "border-2 border-[var(--sme-blue)] bg-[var(--sme-blue-soft)] text-[var(--ink)]",
    badgeClass: "bg-[var(--sme-blue)] text-white",
    avatarBg: "bg-[var(--sme-blue)] text-white",
  },
  bph: {
    label: "BPH",
    cardClass:
      "border border-[var(--sme-blue-border)] border-t-[3px] border-t-[var(--sme-blue)] bg-[var(--surface)] text-[var(--ink)]",
    badgeClass: "bg-[var(--sme-blue-soft)] text-[var(--sme-blue-text)] border border-[var(--sme-blue-border)]",
    avatarBg: "bg-[var(--sme-blue-soft)] text-[var(--sme-blue-text)]",
  },
  divisi: {
    label: "Divisi",
    cardClass:
      "border border-[var(--sme-green-border)] border-t-[3px] border-t-[var(--sme-green)] bg-[var(--surface)] text-[var(--ink)]",
    badgeClass: "bg-[var(--sme-green-soft)] text-[var(--sme-green-text)] border border-[var(--sme-green-border)]",
    avatarBg: "bg-[var(--sme-green-soft)] text-[var(--sme-green-text)]",
  },
  staf: {
    label: "Sub-Tim / Staf",
    cardClass:
      "border border-[var(--border-strong)] border-t-[3px] border-t-[var(--ink-muted)] bg-[var(--surface)] text-[var(--ink)]",
    badgeClass: "bg-[var(--paper-muted)] text-[var(--ink-secondary)] border border-[var(--border-strong)]",
    avatarBg: "bg-[var(--paper-muted)] text-[var(--ink-secondary)]",
  },
};

function getInitials(name: string): string {
  const cleaned = name.replace(/\(.*?\)/g, "").trim();
  if (!cleaned) return "";
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function NodeAvatar({
  photo,
  holderName,
  category,
}: {
  photo: MediaAsset | null;
  holderName: string;
  category: OrgNodeCategory;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const meta = CATEGORY_META[category];
  const initials = getInitials(holderName);
  const canShowImg = Boolean(photo?.src && failedSrc !== photo.src);

  if (canShowImg && photo) {
    return (
      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border border-[var(--border-strong)] bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photo.src}
          alt={photo.alt || `Foto ${holderName || "pengurus"}`}
          width={48}
          height={48}
          loading="lazy"
          onError={() => setFailedSrc(photo.src)}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--border-hairline)] font-heading text-xs font-bold ${meta.avatarBg}`}
    >
      {initials || <User className="h-4 w-4" />}
    </div>
  );
}

function FlowNodeCard({
  node,
  photo,
  selected,
  onSelect,
  compact = false,
}: {
  node: OrgChartNode;
  photo: MediaAsset | null;
  selected: boolean;
  onSelect?: (node: OrgChartNode) => void;
  compact?: boolean;
}) {
  const meta = CATEGORY_META[node.category];
  const interactive = Boolean(onSelect);
  const baseClass = `relative rounded text-left transition-colors ${
    compact ? "w-full p-3.5" : "w-[180px] p-3"
  } ${meta.cardClass} ${
    selected ? "ring-2 ring-[var(--sme-blue)] ring-offset-2 ring-offset-[#F5F3EE]" : ""
  } ${
    interactive
      ? "cursor-pointer hover:border-[var(--sme-blue)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sme-blue)]"
      : ""
  }`;

  const content = (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span
          className={`inline-block rounded px-1.5 py-0.5 text-[11px] font-semibold leading-4 ${meta.badgeClass}`}
        >
          {meta.label}
        </span>
        {interactive && (
          <span className="text-[11px] font-semibold text-[var(--sme-blue)]">
            {selected ? "Dipilih" : "Sunting"}
          </span>
        )}
      </div>

      <div className="flex items-center gap-2.5">
        <NodeAvatar
          photo={photo}
          holderName={node.holderName}
          category={node.category}
        />
        <div className="min-w-0 flex-1">
          <h3 className="font-heading text-sm font-bold leading-snug text-[var(--ink)]">
            {node.title}
          </h3>
          {node.holderName && (
            <p className="mt-0.5 truncate text-xs font-semibold text-[var(--sme-blue-dark)]">
              {node.holderName}
            </p>
          )}
        </div>
      </div>

      {node.subtitle && (
        <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
          {node.subtitle}
        </p>
      )}
    </div>
  );

  if (interactive && onSelect) {
    return (
      <button
        type="button"
        onClick={() => onSelect(node)}
        aria-pressed={selected}
        className={baseClass}
      >
        {content}
      </button>
    );
  }

  return <div className={baseClass}>{content}</div>;
}

function DesktopFlowBranch({
  node,
  mediaMap,
  selectedNodeId,
  onSelectNode,
}: {
  node: OrgChartTreeNode;
  mediaMap?: Map<string, MediaAsset>;
  selectedNodeId?: string | null;
  onSelectNode?: (node: OrgChartNode) => void;
}) {
  const hasChildren = node.children.length > 0;
  const multipleChildren = node.children.length > 1;
  const photo =
    node.photoMediaId && mediaMap
      ? mediaMap.get(node.photoMediaId) ?? null
      : null;

  return (
    <div className="flex flex-col items-center">
      <FlowNodeCard
        node={node}
        photo={photo}
        selected={selectedNodeId === node.id}
        onSelect={onSelectNode}
      />

      {hasChildren && (
        <>
          <div aria-hidden="true" className="h-6 w-[2px] bg-[var(--sme-blue)]/55" />

          <div className="flex items-start justify-center">
            {node.children.map((child, idx) => {
              const isFirst = idx === 0;
              const isLast = idx === node.children.length - 1;
              return (
                <div
                  key={child.id}
                  className="relative flex flex-col items-center px-1.5"
                >
                  {multipleChildren && (
                    <>
                      {!isFirst && (
                        <div
                          aria-hidden="true"
                          className="absolute left-0 right-1/2 top-0 h-[2px] bg-[var(--sme-blue)]/55"
                        />
                      )}
                      {!isLast && (
                        <div
                          aria-hidden="true"
                          className="absolute left-1/2 right-0 top-0 h-[2px] bg-[var(--sme-blue)]/55"
                        />
                      )}
                    </>
                  )}

                  <div
                    aria-hidden="true"
                    className="h-5 w-[2px] bg-[var(--sme-blue)]/55"
                  />
                  <div
                    aria-hidden="true"
                    className="h-0 w-0 border-x-[5px] border-x-transparent border-t-[6px] border-t-[var(--sme-blue)]"
                  />

                  <DesktopFlowBranch
                    node={child}
                    mediaMap={mediaMap}
                    selectedNodeId={selectedNodeId}
                    onSelectNode={onSelectNode}
                  />
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

function MobileFlowBranch({
  node,
  mediaMap,
  depth,
  selectedNodeId,
  onSelectNode,
}: {
  node: OrgChartTreeNode;
  mediaMap?: Map<string, MediaAsset>;
  depth: number;
  selectedNodeId?: string | null;
  onSelectNode?: (node: OrgChartNode) => void;
}) {
  const photo =
    node.photoMediaId && mediaMap
      ? mediaMap.get(node.photoMediaId) ?? null
      : null;

  return (
    <div className="space-y-3">
      <div className="relative flex items-center">
        {depth > 0 && (
          <div aria-hidden="true" className="mr-1.5 flex items-center shrink-0">
            <span className="h-[2px] w-3 bg-[var(--sme-blue)]/55" />
            <span className="h-0 w-0 border-y-[4px] border-y-transparent border-l-[6px] border-l-[var(--sme-blue)]" />
          </div>
        )}
        <FlowNodeCard
          node={node}
          photo={photo}
          selected={selectedNodeId === node.id}
          onSelect={onSelectNode}
          compact
        />
      </div>

      {node.children.length > 0 && (
        <div className="ml-4 border-l-2 border-[var(--sme-blue)]/40 pl-3 space-y-3">
          {node.children.map((child) => (
            <MobileFlowBranch
              key={child.id}
              node={child}
              mediaMap={mediaMap}
              depth={depth + 1}
              selectedNodeId={selectedNodeId}
              onSelectNode={onSelectNode}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function OrgFlowchart({
  nodes,
  mediaMap,
  selectedNodeId,
  onSelectNode,
}: OrgFlowchartProps) {
  const forest = buildOrgChartForest(nodes);

  if (forest.length === 0) {
    return (
      <div className="rounded border border-[var(--border-hairline)] bg-white p-8 text-center text-sm text-[var(--ink-muted)]">
        Belum ada kotak jabatan pada bagan struktur kepengurusan.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--ink-secondary)]">
        <span className="font-semibold text-[var(--ink)]">Keterangan tingkat:</span>
        {(["pimpinan", "bph", "divisi", "staf"] as OrgNodeCategory[]).map(
          (cat) => (
            <span
              key={cat}
              className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-semibold ${CATEGORY_META[cat].badgeClass}`}
            >
              {CATEGORY_META[cat].label}
            </span>
          ),
        )}
      </div>

      {/* Desktop Flowchart Canvas */}
      <div className="hidden md:block overflow-x-auto rounded border border-[var(--border-hairline)] bg-[var(--paper-muted)] p-6">
        <div className="inline-flex min-w-full flex-col items-center gap-8">
          {forest.map((root) => (
            <DesktopFlowBranch
              key={root.id}
              node={root}
              mediaMap={mediaMap}
              selectedNodeId={selectedNodeId}
              onSelectNode={onSelectNode}
            />
          ))}
        </div>
      </div>

      {/* Mobile Vertical Flowchart */}
      <div className="md:hidden rounded border border-[var(--border-hairline)] bg-[var(--paper-muted)] p-4 space-y-6">
        {forest.map((root) => (
          <MobileFlowBranch
            key={root.id}
            node={root}
            mediaMap={mediaMap}
            depth={0}
            selectedNodeId={selectedNodeId}
            onSelectNode={onSelectNode}
          />
        ))}
      </div>
    </div>
  );
}
