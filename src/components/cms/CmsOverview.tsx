import { useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Download,
  ExternalLink,
  EyeOff,
  HardDrive,
  History,
  Info,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { AuditSummary, CmsTabId } from "@/utils/cmsAudit";
import { formatBytes, searchAllContent } from "@/utils/cmsAudit";
import { useProtocolContent } from "@/context/useProtocolContent";
import type { SectionVisibility } from "@/data/protocolContent";
import { cn, FIELD_CLASS, formatRelativeTime } from "@/components/cms/cmsStyles";

const APPROX_STORAGE_LIMIT = 4.5 * 1024 * 1024;

export type OverviewSectionGroup = {
  id: string;
  label: string;
  items: {
    id: CmsTabId;
    label: string;
    badge?: string | number;
    visibilityKey?: keyof SectionVisibility;
  }[];
};

export function CmsOverview({
  audit,
  sectionGroups,
  accessUserCount,
  onNavigate,
  onQuickExport,
  onQuickSnapshot,
}: {
  audit: AuditSummary;
  sectionGroups?: OverviewSectionGroup[];
  accessUserCount?: number;
  onNavigate: (tab: CmsTabId, itemId?: string) => void;
  onQuickExport: () => void;
  onQuickSnapshot: () => void;
}) {
  const { content, lastSavedAt, storageBytes, snapshots, hasLocalOverrides } = useProtocolContent();
  const [query, setQuery] = useState("");
  const [severityFilter, setSeverityFilter] = useState<"all" | "blocker" | "warning" | "info">("all");

  const searchResults = query.trim() ? searchAllContent(content, query) : [];
  const filteredIssues =
    severityFilter === "all"
      ? audit.issues
      : audit.issues.filter((i) => i.severity === severityFilter);

  const storagePct = Math.min(100, Math.round((storageBytes / APPROX_STORAGE_LIMIT) * 100));
  const blockers = audit.issues.filter((i) => i.severity === "blocker").length;
  const warnings = audit.issues.filter((i) => i.severity === "warning").length;

  return (
    <div className="flex flex-col gap-3.5">
      {/* Compact Bento hero + storage row */}
      <div className="grid grid-cols-1 gap-3 xl:grid-cols-12">
        <div className="cms-glass flex flex-col justify-between gap-3.5 rounded-[var(--radius-card)] !border-accent/28 p-4 sm:p-5 xl:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex min-w-0 flex-col gap-1.5">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-accent/35 bg-accent/12 px-2.5 py-0.5 text-[0.6rem] font-bold uppercase tracking-[0.1em] text-accent">
                <Sparkles className="size-3 shrink-0" aria-hidden="true" />
                <span>Studio Overview</span>
              </span>
              <h2 className="text-[clamp(1.6rem,3.4vw,2.45rem)] leading-[1.02] text-foreground">
                PROTOCOL 778 CMS
              </h2>
              <p className="max-w-[56ch] text-pretty text-[0.78rem] leading-[1.45] text-muted-foreground">
                Manage every homepage section, player story, alliance contact, FAQ category, media asset, and snapshot from one compact glass workspace.
              </p>
            </div>

            <div className="cms-glass-subtle flex min-w-[116px] flex-col items-start rounded-[var(--radius)] px-3 py-2 sm:items-end">
              <span className="text-[0.58rem] font-bold uppercase tracking-[0.09em] text-muted-foreground">
                Readiness
              </span>
              <span className="mt-0.5 font-[family-name:var(--font-heading)] text-[1.9rem] leading-none text-accent tabular-nums">
                {audit.score}%
              </span>
              <span className="mt-0.5 text-[0.66rem] text-muted-foreground">
                {hasLocalOverrides ? formatRelativeTime(lastSavedAt) : "Defaults"}
              </span>
            </div>
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-foreground/10">
            <div
              className="h-full rounded-full bg-accent transition-all duration-300"
              style={{ width: `${audit.score}%` }}
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button type="button" onClick={onQuickSnapshot} className="btn-primary min-h-[34px] px-3 text-[0.68rem]">
              <History className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Save Snapshot</span>
            </button>
            <button type="button" onClick={onQuickExport} className="btn-secondary min-h-[34px] px-3 text-[0.68rem]">
              <Download className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Export JSON</span>
            </button>
            <button type="button" onClick={() => onNavigate("verification")} className="btn-secondary min-h-[34px] px-3 text-[0.68rem]">
              <ClipboardCheck className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Verification Log</span>
            </button>
            {accessUserCount !== undefined && (
              <button
                type="button"
                onClick={() => onNavigate("access")}
                className="btn-secondary min-h-[34px] px-3 text-[0.68rem]"
              >
                <ShieldCheck className="size-3.5 shrink-0 text-accent" aria-hidden="true" />
                <span>Access &amp; Users ({accessUserCount})</span>
              </button>
            )}
            <Link to="/" className="btn-secondary min-h-[34px] px-3 text-[0.68rem]">
              <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Live Site</span>
            </Link>
          </div>
        </div>

        {/* Storage & Snapshots */}
        <div className="cms-glass flex flex-col justify-between gap-3 rounded-[var(--radius-card)] p-4 xl:col-span-4">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[0.62rem] font-bold uppercase tracking-[0.08em] text-muted-foreground">
                <HardDrive className="size-3.5 text-accent" aria-hidden="true" />
                <span>Browser Storage</span>
              </span>
              <span className="text-[0.72rem] font-bold text-foreground tabular-nums">
                {formatBytes(storageBytes)}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-foreground/10">
              <div
                className={cn(
                  "h-full rounded-full transition-all",
                  storagePct > 75 ? "bg-destructive" : "bg-accent",
                )}
                style={{ width: `${Math.max(2, storagePct)}%` }}
              />
            </div>
            <p className="text-[0.7rem] leading-[1.4] text-muted-foreground">
              {storagePct}% of ~4.5 MB local quota. Export JSON backups before big changes.
            </p>
          </div>

          <div className="border-t border-foreground/10 pt-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[0.62rem] font-bold uppercase tracking-[0.08em] text-muted-foreground">
                Snapshots
              </span>
              <button
                type="button"
                onClick={() => onNavigate("history")}
                className="text-[0.66rem] font-bold uppercase tracking-[0.05em] text-accent hover:underline"
              >
                Manage ({snapshots.length})
              </button>
            </div>
            {snapshots.length === 0 ? (
              <p className="mt-1 text-[0.72rem] text-muted-foreground">
                No restore points yet.
              </p>
            ) : (
              <ul className="mt-1.5 flex flex-col gap-1">
                {snapshots.slice(0, 2).map((snap) => (
                  <li
                    key={snap.id}
                    className="cms-glass-subtle flex items-center justify-between gap-2 rounded-[var(--radius)] px-2.5 py-1.5 text-[0.7rem]"
                  >
                    <span className="truncate text-foreground">{snap.label}</span>
                    <span className="shrink-0 text-[0.64rem] text-muted-foreground">
                      {new Date(snap.createdAt).toLocaleDateString()}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Compact KPI Row */}
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigate("visibility")}
          className="cms-glass flex flex-col gap-0.5 rounded-[var(--radius-card)] p-3 text-left transition-colors hover:!border-accent/55"
        >
          <span className="text-[0.6rem] font-bold uppercase tracking-[0.09em] text-muted-foreground">
            Visible Sections
          </span>
          <span className="font-[family-name:var(--font-heading)] text-[1.55rem] leading-none text-foreground tabular-nums">
            {audit.visibleSections}/{audit.totalSections}
          </span>
          <span className="text-[0.68rem] text-muted-foreground">Layout toggles</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("stories")}
          className="cms-glass flex flex-col gap-0.5 rounded-[var(--radius-card)] p-3 text-left transition-colors hover:!border-accent/55"
        >
          <span className="text-[0.6rem] font-bold uppercase tracking-[0.09em] text-muted-foreground">
            Testimonials
          </span>
          <span className="font-[family-name:var(--font-heading)] text-[1.55rem] leading-none text-foreground tabular-nums">
            {audit.approvedStories}/{audit.approvedStories + audit.pendingStories}
          </span>
          <span className="text-[0.68rem] text-muted-foreground">
            {audit.pendingStories} pending
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("recruitment")}
          className="cms-glass flex flex-col gap-0.5 rounded-[var(--radius-card)] p-3 text-left transition-colors hover:!border-accent/55"
        >
          <span className="text-[0.6rem] font-bold uppercase tracking-[0.09em] text-muted-foreground">
            Live Contacts
          </span>
          <span className="font-[family-name:var(--font-heading)] text-[1.55rem] leading-none text-foreground tabular-nums">
            {audit.liveContacts}/{audit.liveContacts + audit.placeholderContacts}
          </span>
          <span className="text-[0.68rem] text-muted-foreground">
            {audit.placeholderContacts} placeholder
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("media")}
          className="cms-glass flex flex-col gap-0.5 rounded-[var(--radius-card)] p-3 text-left transition-colors hover:!border-accent/55"
        >
          <span className="text-[0.6rem] font-bold uppercase tracking-[0.09em] text-muted-foreground">
            Media Assets
          </span>
          <span className="font-[family-name:var(--font-heading)] text-[1.55rem] leading-none text-foreground tabular-nums">
            {audit.mediaCount}
          </span>
          <span className="text-[0.68rem] text-muted-foreground">
            {audit.missingAltCount === 0 ? "All alt set" : `${audit.missingAltCount} missing alt`}
          </span>
        </button>
      </div>

      {/* Section Directory organized by group */}
      {sectionGroups && sectionGroups.length > 0 && (
        <div className="cms-glass flex flex-col gap-3 rounded-[var(--radius-card)] p-3.5 sm:p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-[1.05rem] leading-[1.1]">Sections Directory</h3>
            <span className="text-[0.66rem] uppercase tracking-[0.07em] text-muted-foreground">
              Tap any section to edit
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
            {sectionGroups.map((group) => (
              <div
                key={group.id}
                className="cms-glass-subtle flex flex-col gap-1.5 rounded-[var(--radius)] p-2.5"
              >
                <p className="px-1 text-[0.58rem] font-bold uppercase tracking-[0.11em] text-accent">
                  {group.label}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {group.items.map((item) => {
                    const isHidden =
                      item.visibilityKey ? !content.sectionVisibility[item.visibilityKey] : false;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onNavigate(item.id)}
                        className="inline-flex min-h-[28px] items-center gap-1.5 rounded-full border border-foreground/12 bg-background/45 px-2.5 text-[0.7rem] text-foreground/90 transition-colors hover:border-accent/55 hover:bg-accent/12 hover:text-accent"
                      >
                        <span className="truncate">{item.label}</span>
                        {isHidden && <EyeOff className="size-3 shrink-0 opacity-60" aria-hidden="true" />}
                        {item.badge !== undefined && (
                          <span className="text-[0.6rem] font-bold text-muted-foreground tabular-nums">
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Global Search */}
      <div className="cms-glass rounded-[var(--radius-card)] p-3 sm:p-3.5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search across all copy, players, FAQs, alliances, tiers, and stats..."
            aria-label="Search all CMS content"
            className={cn(FIELD_CLASS, "pl-9")}
          />
        </div>
        {query.trim() && (
          <div className="mt-2.5 flex flex-col gap-1.5">
            {searchResults.length === 0 ? (
              <p className="py-2.5 text-center text-[0.76rem] text-muted-foreground">
                No matches found for &ldquo;{query}&rdquo;.
              </p>
            ) : (
              searchResults.slice(0, 10).map((res) => (
                <button
                  key={res.id}
                  type="button"
                  onClick={() => onNavigate(res.tab, res.itemId)}
                  className="cms-glass-subtle flex items-start justify-between gap-2.5 rounded-[var(--radius)] px-3 py-2 text-left transition-colors hover:!border-accent/55"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded bg-accent/15 px-1.5 py-0.5 text-[0.58rem] font-bold uppercase tracking-[0.06em] text-accent">
                        {res.sectionLabel}
                      </span>
                      <span className="truncate text-[0.78rem] font-bold text-foreground">
                        {res.title}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[0.7rem] text-muted-foreground">{res.snippet}</p>
                  </div>
                  <ArrowRight className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden="true" />
                </button>
              ))
            )}
          </div>
        )}
      </div>

      {/* Audit / Checklist */}
      <div className="cms-glass flex flex-col gap-3 rounded-[var(--radius-card)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div>
            <h3 className="text-[1.12rem] leading-[1.1]">Launch Checklist &amp; Audit</h3>
            <p className="mt-0.5 text-[0.72rem] text-muted-foreground">
              {blockers} critical · {warnings} warning{warnings === 1 ? "" : "s"} · {audit.issues.length} total
            </p>
          </div>
          <div className="flex flex-wrap gap-1">
            {(["all", "blocker", "warning", "info"] as const).map((level) => (
              <button
                key={level}
                type="button"
                aria-pressed={severityFilter === level}
                onClick={() => setSeverityFilter(level)}
                className={cn(
                  "min-h-[28px] rounded-full border px-2.5 text-[0.62rem] font-bold uppercase tracking-[0.06em] transition-colors",
                  severityFilter === level
                    ? "border-accent bg-accent text-accent-foreground"
                    : "border-foreground/12 bg-background/40 text-muted-foreground hover:text-foreground",
                )}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        {filteredIssues.length === 0 ? (
          <div className="flex items-center gap-2 rounded-[var(--radius)] border border-accent/35 bg-accent/10 px-3 py-2.5 text-[0.76rem] text-accent">
            <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
            <span>No issues in this category. Everything looks clean.</span>
          </div>
        ) : (
          <ul className="flex flex-col gap-1.5">
            {filteredIssues.map((issue) => {
              const Icon =
                issue.severity === "blocker"
                  ? ShieldAlert
                  : issue.severity === "warning"
                    ? AlertTriangle
                    : Info;
              return (
                <li key={issue.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(issue.tab, issue.itemId)}
                    className="cms-glass-subtle flex w-full items-start justify-between gap-2.5 rounded-[var(--radius)] p-2.5 text-left transition-colors hover:!border-accent/55"
                  >
                    <div className="flex min-w-0 items-start gap-2.5">
                      <Icon
                        className={cn(
                          "mt-0.5 size-3.5 shrink-0",
                          issue.severity === "blocker"
                            ? "text-destructive"
                            : issue.severity === "warning"
                              ? "text-accent"
                              : "text-muted-foreground",
                        )}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[0.78rem] font-bold text-foreground">{issue.title}</span>
                          <span className="rounded bg-foreground/10 px-1.5 py-0.5 text-[0.58rem] uppercase tracking-[0.06em] text-muted-foreground">
                            {issue.sectionLabel}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[0.7rem] text-muted-foreground">{issue.detail}</p>
                      </div>
                    </div>
                    <span className="mt-0.5 inline-flex shrink-0 items-center gap-1 text-[0.62rem] font-bold uppercase tracking-[0.06em] text-accent">
                      Fix
                      <ArrowRight className="size-3" aria-hidden="true" />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
