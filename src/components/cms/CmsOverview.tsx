import { useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Download,
  ExternalLink,
  HardDrive,
  History,
  Info,
  Search,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import type { AuditSummary, CmsTabId } from "@/utils/cmsAudit";
import { formatBytes, searchAllContent } from "@/utils/cmsAudit";
import { useProtocolContent } from "@/context/useProtocolContent";
import { cn, FIELD_CLASS, formatRelativeTime } from "@/components/cms/cmsStyles";

const APPROX_STORAGE_LIMIT = 4.5 * 1024 * 1024;

export function CmsOverview({
  audit,
  onNavigate,
  onQuickExport,
  onQuickSnapshot,
}: {
  audit: AuditSummary;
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
    <div className="flex flex-col gap-6">
      {/* Hero status row */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="flex flex-col justify-between gap-5 rounded-[var(--radius-card)] border border-accent/35 bg-gradient-to-br from-muted/80 via-background to-muted/35 p-5 sm:p-6 xl:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex flex-col gap-2">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-[0.68rem] font-bold uppercase tracking-[0.08em] text-accent">
                <Sparkles className="size-3 shrink-0" aria-hidden="true" />
                <span>Studio Overview</span>
              </span>
              <h2 className="text-[length:var(--text-h1)] leading-[1.04] text-foreground">
                PROTOCOL 778 CMS
              </h2>
              <p className="max-w-[52ch] text-pretty text-[length:var(--text-small)] leading-[1.55] text-muted-foreground">
                Full-site content studio for every homepage section, player testimonial, alliance contact, FAQ category, media asset, and revision snapshot.
              </p>
            </div>

            <div className="flex min-w-[132px] flex-col items-start rounded-[var(--radius)] border border-foreground/15 bg-background/70 px-4 py-3 sm:items-end">
              <span className="text-[0.66rem] uppercase tracking-[0.08em] text-muted-foreground">
                Content Readiness
              </span>
              <span className="mt-1 font-[family-name:var(--font-heading)] text-[2.25rem] leading-none text-accent tabular-nums">
                {audit.score}%
              </span>
              <span className="mt-1 text-[0.7rem] text-muted-foreground">
                {hasLocalOverrides ? formatRelativeTime(lastSavedAt) : "Using defaults"}
              </span>
            </div>
          </div>

          <div className="h-2 w-full overflow-hidden rounded-full bg-foreground/10">
            <div
              className="h-full rounded-full bg-accent transition-all duration-300"
              style={{ width: `${audit.score}%` }}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={onQuickSnapshot} className="btn-primary min-h-[42px] px-4 text-[0.78rem]">
              <History className="size-4 shrink-0" aria-hidden="true" />
              <span>Save Snapshot</span>
            </button>
            <button type="button" onClick={onQuickExport} className="btn-secondary min-h-[42px] px-4 text-[0.78rem]">
              <Download className="size-4 shrink-0" aria-hidden="true" />
              <span>Export JSON</span>
            </button>
            <button type="button" onClick={() => onNavigate("verification")} className="btn-secondary min-h-[42px] px-4 text-[0.78rem]">
              <ClipboardCheck className="size-4 shrink-0" aria-hidden="true" />
              <span>Verification Log</span>
            </button>
            <Link to="/" className="btn-secondary min-h-[42px] px-4 text-[0.78rem]">
              <ExternalLink className="size-4 shrink-0" aria-hidden="true" />
              <span>View Public Site</span>
            </Link>
          </div>
        </div>

        {/* Storage & Snapshots */}
        <div className="flex flex-col justify-between gap-4 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-5 xl:col-span-4">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[0.7rem] font-bold uppercase tracking-[0.07em] text-muted-foreground">
                <HardDrive className="size-3.5 text-accent" aria-hidden="true" />
                <span>Browser Storage</span>
              </span>
              <span className="text-[0.76rem] font-bold text-foreground tabular-nums">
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
            <p className="text-[0.74rem] leading-[1.45] text-muted-foreground">
              {storagePct}% of typical ~4.5 MB browser quota. Uploaded images are auto-compressed. Export JSON backups regularly.
            </p>
          </div>

          <div className="border-t border-foreground/10 pt-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[0.7rem] font-bold uppercase tracking-[0.07em] text-muted-foreground">
                Saved Snapshots
              </span>
              <button
                type="button"
                onClick={() => onNavigate("history")}
                className="text-[0.72rem] uppercase tracking-[0.05em] text-accent hover:underline"
              >
                Manage ({snapshots.length})
              </button>
            </div>
            {snapshots.length === 0 ? (
              <p className="mt-1.5 text-[0.76rem] text-muted-foreground">
                No restore points saved yet. Save a snapshot before major edits.
              </p>
            ) : (
              <ul className="mt-2 flex flex-col gap-1.5">
                {snapshots.slice(0, 2).map((snap) => (
                  <li
                    key={snap.id}
                    className="flex items-center justify-between gap-2 rounded-[var(--radius)] border border-foreground/10 bg-background/50 px-3 py-2 text-[0.74rem]"
                  >
                    <span className="truncate text-foreground">{snap.label}</span>
                    <span className="shrink-0 text-[0.68rem] text-muted-foreground">
                      {new Date(snap.createdAt).toLocaleDateString()}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigate("visibility")}
          className="flex flex-col gap-1 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-4 text-left transition-colors hover:border-accent/50"
        >
          <span className="text-[0.66rem] font-bold uppercase tracking-[0.08em] text-muted-foreground">
            Visible Sections
          </span>
          <span className="font-[family-name:var(--font-heading)] text-[1.9rem] leading-none text-foreground tabular-nums">
            {audit.visibleSections}/{audit.totalSections}
          </span>
          <span className="text-[0.72rem] text-muted-foreground">Homepage layout controls</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("stories")}
          className="flex flex-col gap-1 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-4 text-left transition-colors hover:border-accent/50"
        >
          <span className="text-[0.66rem] font-bold uppercase tracking-[0.08em] text-muted-foreground">
            Testimonials
          </span>
          <span className="font-[family-name:var(--font-heading)] text-[1.9rem] leading-none text-foreground tabular-nums">
            {audit.approvedStories}/{audit.approvedStories + audit.pendingStories}
          </span>
          <span className="text-[0.72rem] text-muted-foreground">
            {audit.pendingStories} pending approval
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("recruitment")}
          className="flex flex-col gap-1 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-4 text-left transition-colors hover:border-accent/50"
        >
          <span className="text-[0.66rem] font-bold uppercase tracking-[0.08em] text-muted-foreground">
            Live Contacts
          </span>
          <span className="font-[family-name:var(--font-heading)] text-[1.9rem] leading-none text-foreground tabular-nums">
            {audit.liveContacts}/{audit.liveContacts + audit.placeholderContacts}
          </span>
          <span className="text-[0.72rem] text-muted-foreground">
            {audit.placeholderContacts} placeholder slots
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("media")}
          className="flex flex-col gap-1 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-4 text-left transition-colors hover:border-accent/50"
        >
          <span className="text-[0.66rem] font-bold uppercase tracking-[0.08em] text-muted-foreground">
            Media Assets
          </span>
          <span className="font-[family-name:var(--font-heading)] text-[1.9rem] leading-none text-foreground tabular-nums">
            {audit.mediaCount}
          </span>
          <span className="text-[0.72rem] text-muted-foreground">
            {audit.missingAltCount === 0 ? "All alt text set" : `${audit.missingAltCount} missing alt`}
          </span>
        </button>
      </div>

      {/* Global Search */}
      <div className="rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-4 sm:p-5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search across all site copy, players, FAQs, alliances, tiers, and stats..."
            aria-label="Search all CMS content"
            className={cn(FIELD_CLASS, "pl-9")}
          />
        </div>
        {query.trim() && (
          <div className="mt-3 flex flex-col gap-1.5">
            {searchResults.length === 0 ? (
              <p className="py-3 text-center text-[0.78rem] text-muted-foreground">
                No matches found for &ldquo;{query}&rdquo;.
              </p>
            ) : (
              searchResults.slice(0, 10).map((res) => (
                <button
                  key={res.id}
                  type="button"
                  onClick={() => onNavigate(res.tab, res.itemId)}
                  className="flex items-start justify-between gap-3 rounded-[var(--radius)] border border-foreground/10 bg-background/60 px-3.5 py-2.5 text-left transition-colors hover:border-accent/50"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-accent/15 px-1.5 py-0.5 text-[0.62rem] font-bold uppercase tracking-[0.06em] text-accent">
                        {res.sectionLabel}
                      </span>
                      <span className="truncate text-[0.82rem] font-bold text-foreground">
                        {res.title}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-[0.74rem] text-muted-foreground">{res.snippet}</p>
                  </div>
                  <ArrowRight className="mt-1 size-4 shrink-0 text-accent" aria-hidden="true" />
                </button>
              ))
            )}
          </div>
        )}
      </div>

      {/* Audit / Checklist */}
      <div className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-[length:var(--text-h3)] leading-[1.1]">Launch Checklist &amp; Content Audit</h3>
            <p className="mt-1 text-[0.78rem] text-muted-foreground">
              {blockers} critical · {warnings} warning{warnings === 1 ? "" : "s"} · {audit.issues.length} total items to review.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(["all", "blocker", "warning", "info"] as const).map((level) => (
              <button
                key={level}
                type="button"
                aria-pressed={severityFilter === level}
                onClick={() => setSeverityFilter(level)}
                className={cn(
                  "min-h-[34px] rounded-[var(--radius)] border px-3 text-[0.68rem] font-bold uppercase tracking-[0.06em]",
                  severityFilter === level
                    ? "border-accent bg-accent text-accent-foreground"
                    : "border-foreground/15 bg-background/50 text-muted-foreground hover:text-foreground",
                )}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        {filteredIssues.length === 0 ? (
          <div className="flex items-center gap-2.5 rounded-[var(--radius)] border border-accent/40 bg-accent/10 px-4 py-3 text-[0.8rem] text-accent">
            <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
            <span>No issues in this category. Everything looks clean!</span>
          </div>
        ) : (
          <ul className="flex flex-col gap-2">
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
                    className="flex w-full items-start justify-between gap-3 rounded-[var(--radius)] border border-foreground/12 bg-background/60 p-3.5 text-left transition-colors hover:border-accent/55"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <Icon
                        className={cn(
                          "mt-0.5 size-4 shrink-0",
                          issue.severity === "blocker"
                            ? "text-destructive"
                            : issue.severity === "warning"
                              ? "text-accent"
                              : "text-muted-foreground",
                        )}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[0.84rem] font-bold text-foreground">{issue.title}</span>
                          <span className="rounded bg-foreground/10 px-1.5 py-0.5 text-[0.62rem] uppercase tracking-[0.06em] text-muted-foreground">
                            {issue.sectionLabel}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[0.76rem] text-muted-foreground">{issue.detail}</p>
                      </div>
                    </div>
                    <span className="mt-0.5 inline-flex shrink-0 items-center gap-1 text-[0.68rem] font-bold uppercase tracking-[0.06em] text-accent">
                      Fix
                      <ArrowRight className="size-3.5" aria-hidden="true" />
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
