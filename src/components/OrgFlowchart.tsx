"use client";

import { User } from "lucide-react";
import { buildOrgChartForest } from "@/features/orgchart/service";
import type {
  OrgChartNode,
  OrgChartTreeNode,
  OrgNodeCategory,
} from "@/features/orgchart/types";

interface OrgFlowchartProps {
  nodes: OrgChartNode[];
  selectedNodeId?: string | null;
  onSelectNode?: (node: OrgChartNode) => void;
}

const CATEGORY_META: Record<
  OrgNodeCategory,
  {
    label: string;
    cardClass: string;
    badgeClass: string;
  }
> = {
  pimpinan: {
    label: "Pimpinan",
    cardClass:
      "border-2 border-[#006AA6] bg-[#EAF4FA] text-[#1A232B]",
    badgeClass: "bg-[#006AA6] text-white",
  },
  bph: {
    label: "BPH",
    cardClass:
      "border border-[#BCDCEE] border-t-[3px] border-t-[#006AA6] bg-white text-[#1A232B]",
    badgeClass: "bg-[#EAF4FA] text-[#005282] border border-[#BCDCEE]",
  },
  divisi: {
    label: "Divisi",
    cardClass:
      "border border-[#C6DDA7] border-t-[3px] border-t-[#507B1B] bg-white text-[#1A232B]",
    badgeClass: "bg-[#EEF6E4] text-[#2F5B12] border border-[#C6DDA7]",
  },
  staf: {
    label: "Sub-Tim / Staf",
    cardClass:
      "border border-[#D6D1C7] border-t-[3px] border-t-[#5C6975] bg-[#FAF9F6] text-[#1A232B]",
    badgeClass: "bg-[#F3F1EB] text-[#42505C] border border-[#D6D1C7]",
  },
};

function FlowNodeCard({
  node,
  selected,
  onSelect,
  compact = false,
}: {
  node: OrgChartNode;
  selected: boolean;
  onSelect?: (node: OrgChartNode) => void;
  compact?: boolean;
}) {
  const meta = CATEGORY_META[node.category];
  const interactive = Boolean(onSelect);
  const baseClass = `relative rounded text-left transition-colors ${
    compact ? "w-full p-3.5" : "w-[172px] p-3"
  } ${meta.cardClass} ${
    selected ? "ring-2 ring-[#006AA6] ring-offset-2 ring-offset-[#FAF9F6]" : ""
  } ${
    interactive
      ? "cursor-pointer hover:border-[#006AA6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006AA6]"
      : ""
  }`;

  const content = (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span
          className={`inline-block rounded px-1.5 py-0.5 text-[11px] font-semibold leading-4 ${meta.badgeClass}`}
        >
          {meta.label}
        </span>
        {interactive && (
          <span className="text-[11px] font-semibold text-[#006AA6]">
            {selected ? "Dipilih" : "Sunting"}
          </span>
        )}
      </div>

      <h3 className="font-heading text-sm font-bold leading-snug text-[#1A232B]">
        {node.title}
      </h3>

      {node.holderName && (
        <p className="flex items-center gap-1.5 text-xs font-semibold text-[#005282]">
          <User className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{node.holderName}</span>
        </p>
      )}

      {node.subtitle && (
        <p className="text-xs leading-relaxed text-[#42505C]">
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
  selectedNodeId,
  onSelectNode,
}: {
  node: OrgChartTreeNode;
  selectedNodeId?: string | null;
  onSelectNode?: (node: OrgChartNode) => void;
}) {
  const hasChildren = node.children.length > 0;
  const multipleChildren = node.children.length > 1;

  return (
    <div className="flex flex-col items-center">
      <FlowNodeCard
        node={node}
        selected={selectedNodeId === node.id}
        onSelect={onSelectNode}
      />

      {hasChildren && (
        <>
          {/* Vertical stem downward from parent */}
          <div
            aria-hidden="true"
            className="h-6 w-[2px] bg-[#006AA6]/55"
          />

          {/* Children row with exact horizontal bus + arrowheads */}
          <div className="flex items-start justify-center">
            {node.children.map((child, idx) => {
              const isFirst = idx === 0;
              const isLast = idx === node.children.length - 1;
              return (
                <div
                  key={child.id}
                  className="relative flex flex-col items-center px-1.5"
                >
                  {/* Horizontal connector bar spanning center-to-center */}
                  {multipleChildren && (
                    <>
                      {!isFirst && (
                        <div
                          aria-hidden="true"
                          className="absolute left-0 right-1/2 top-0 h-[2px] bg-[#006AA6]/55"
                        />
                      )}
                      {!isLast && (
                        <div
                          aria-hidden="true"
                          className="absolute left-1/2 right-0 top-0 h-[2px] bg-[#006AA6]/55"
                        />
                      )}
                    </>
                  )}

                  {/* Vertical drop stem + downward arrowhead */}
                  <div
                    aria-hidden="true"
                    className="h-5 w-[2px] bg-[#006AA6]/55"
                  />
                  <div
                    aria-hidden="true"
                    className="h-0 w-0 border-x-[5px] border-x-transparent border-t-[6px] border-t-[#006AA6]"
                  />

                  <DesktopFlowBranch
                    node={child}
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
  depth,
  selectedNodeId,
  onSelectNode,
}: {
  node: OrgChartTreeNode;
  depth: number;
  selectedNodeId?: string | null;
  onSelectNode?: (node: OrgChartNode) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="relative flex items-center">
        {depth > 0 && (
          <div
            aria-hidden="true"
            className="mr-1.5 flex items-center shrink-0"
          >
            <span className="h-[2px] w-3 bg-[#006AA6]/55" />
            <span className="h-0 w-0 border-y-[4px] border-y-transparent border-l-[6px] border-l-[#006AA6]" />
          </div>
        )}
        <FlowNodeCard
          node={node}
          selected={selectedNodeId === node.id}
          onSelect={onSelectNode}
          compact
        />
      </div>

      {node.children.length > 0 && (
        <div className="ml-4 border-l-2 border-[#006AA6]/40 pl-3 space-y-3">
          {node.children.map((child) => (
            <MobileFlowBranch
              key={child.id}
              node={child}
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
  selectedNodeId,
  onSelectNode,
}: OrgFlowchartProps) {
  const forest = buildOrgChartForest(nodes);

  if (forest.length === 0) {
    return (
      <div className="rounded border border-[#DDD9D0] bg-white p-8 text-center text-sm text-[#5C6975]">
        Belum ada kotak jabatan pada bagan struktur kepengurusan.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Compact Legend */}
      <div className="flex flex-wrap items-center gap-3 text-xs text-[#42505C]">
        <span className="font-semibold text-[#1A232B]">Keterangan tingkat:</span>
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

      {/* Desktop Flowchart Canvas (horizontal scrollable inside frame if wide, never overflows page) */}
      <div className="hidden md:block overflow-x-auto rounded border border-[#DDD9D0] bg-[#F5F3EE] p-6">
        <div className="inline-flex min-w-full flex-col items-center gap-8">
          {forest.map((root) => (
            <DesktopFlowBranch
              key={root.id}
              node={root}
              selectedNodeId={selectedNodeId}
              onSelectNode={onSelectNode}
            />
          ))}
        </div>
      </div>

      {/* Mobile Vertical Flowchart (zero horizontal scroll at 390 px) */}
      <div className="md:hidden rounded border border-[#DDD9D0] bg-[#F5F3EE] p-4 space-y-6">
        {forest.map((root) => (
          <MobileFlowBranch
            key={root.id}
            node={root}
            depth={0}
            selectedNodeId={selectedNodeId}
            onSelectNode={onSelectNode}
          />
        ))}
      </div>
    </div>
  );
}
