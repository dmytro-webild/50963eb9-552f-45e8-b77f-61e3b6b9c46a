import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Clock,
  Download,
  FileSpreadsheet,
  HardDrive,
  History,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { CmsEmptyState, CmsSectionHeader } from "@/components/cms/CmsPrimitives";
import { cn, FIELD_CLASS, LABEL_CLASS, TEXTAREA_CLASS } from "@/components/cms/cmsStyles";
import {
  MIGRATION_LOG_EVENT,
  MIGRATION_LOG_STORAGE_KEY,
  STATUS_META,
  clearSampleRecords,
  deleteCandidateRecord,
  exportVerificationLogCsv,
  formatDateTime,
  loadMigrationLog,
  updateCandidateVerification,
  type MigrationCandidateRecord,
  type VerificationStatus,
} from "@/utils/migrationLog";

const STATUS_OPTIONS: VerificationStatus[] = [
  "pending_review",
  "verified",
  "needs_correction",
  "flagged",
];

function formatMillions(value: number): string {
  return `${value >= 0 ? "" : "-"}${Math.abs(value).toFixed(2)}M`;
}

function formatSigned(value: number): string {
  return `${value >= 0 ? "+" : "-"}${Math.abs(value).toFixed(2)}M`;
}

function CandidateReviewCard({
  record,
  expanded,
  onToggleExpand,
  onSaveReview,
  onDelete,
}: {
  record: MigrationCandidateRecord;
  expanded: boolean;
  onToggleExpand: () => void;
  onSaveReview: (id: string, status: VerificationStatus, note: string) => void;
  onDelete: (id: string) => void;
}) {
  const [draftStatus, setDraftStatus] = useState<VerificationStatus>(record.verificationStatus);
  const [draftNote, setDraftNote] = useState(record.reviewerNote);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setDraftStatus(record.verificationStatus);
    setDraftNote(record.reviewerNote);
  }, [record.verificationStatus, record.reviewerNote, record.updatedAt]);

  const statusMeta = STATUS_META[record.verificationStatus];
  const isDirty =
    draftStatus !== record.verificationStatus || draftNote.trim() !== record.reviewerNote;
  const sortedHistory = useMemo(() => [...record.history].reverse(), [record.history]);

  return (
    <article
      className={cn(
        "overflow-hidden rounded-[var(--radius-card)] border transition-colors",
        record.verificationStatus === "flagged"
          ? "border-destructive/45 bg-muted/30"
          : record.verificationStatus === "verified"
            ? "border-foreground/20 bg-muted/30"
            : "border-foreground/15 bg-muted/30",
      )}
    >
      {/* Header Row */}
      <button
        type="button"
        aria-expanded={expanded}
        onClick={onToggleExpand}
        className="flex w-full flex-col gap-3 px-4 py-4 text-left transition-colors hover:bg-background/30 sm:flex-row sm:items-center sm:justify-between sm:px-5"
      >
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[0.72rem] font-bold tracking-[0.04em] text-accent">
              {record.id}
            </span>
            <span
              className={cn(
                "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-[0.06em]",
                statusMeta.badgeClass,
              )}
            >
              {statusMeta.label}
            </span>
            {record.isSample && (
              <span className="inline-flex items-center rounded-full border border-dashed border-foreground/30 px-2 py-0.5 text-[0.62rem] uppercase tracking-[0.06em] text-muted-foreground">
                Sample Data
              </span>
            )}
            <span className="inline-flex items-center gap-1 rounded-full bg-foreground/8 px-2 py-0.5 text-[0.65rem] text-muted-foreground tabular-nums">
              <History className="size-3 shrink-0" aria-hidden="true" />
              <span>
                {record.submissionCount} {record.submissionCount === 1 ? "submission" : "submissions"}
              </span>
            </span>
          </div>

          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
            <h3 className="text-[length:var(--text-h3)] leading-[1.1] text-foreground [overflow-wrap:anywhere]">
              {record.inGameUsername}
            </h3>
            <span className="text-[0.8rem] text-muted-foreground">
              State {record.originState} · Discord: {record.discordUsername}
            </span>
          </div>

          <p className="text-[0.72rem] text-muted-foreground">
            Last updated {formatDateTime(record.updatedAt)} · Consent v{record.consent.termsVersion}/v{record.consent.privacyVersion}
          </p>
        </div>

        <div className="flex shrink-0 items-center justify-between gap-4 border-t border-foreground/10 pt-2.5 sm:justify-end sm:border-t-0 sm:pt-0">
          <div className="text-left sm:text-right">
            <p className="font-[family-name:var(--font-heading)] text-[1.5rem] leading-none text-foreground tabular-nums">
              {formatMillions(record.latestScore)}
            </p>
            <p className="mt-1 text-[0.72rem] uppercase tracking-[0.05em] text-accent tabular-nums">
              {record.latestTierName} · {record.latestPasses} passes
            </p>
          </div>
          <ChevronDown
            className={cn(
              "size-4 shrink-0 text-muted-foreground transition-transform duration-200",
              expanded && "rotate-180 text-accent",
            )}
            aria-hidden="true"
          />
        </div>
      </button>

      {/* Expanded Details */}
      {expanded && (
        <div className="flex flex-col gap-5 border-t border-foreground/12 bg-background/40 p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {/* Panel 1: Submitted Account Details & Formula */}
            <div className="flex flex-col gap-3 rounded-[var(--radius)] border border-foreground/12 bg-muted/25 p-4">
              <div className="flex items-center justify-between gap-2 border-b border-foreground/10 pb-2">
                <p className={LABEL_CLASS}>Submitted Stats &amp; Calculation</p>
                <span className="text-[0.68rem] text-muted-foreground tabular-nums">
                  {record.formulaVersion}
                </span>
              </div>

              <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-[0.8rem] tabular-nums">
                <div>
                  <dt className="text-[0.68rem] uppercase tracking-[0.06em] text-muted-foreground">
                    Building Power
                  </dt>
                  <dd className="font-bold text-foreground">
                    {record.latestStats.buildingPower}M{" "}
                    <span className="font-normal text-muted-foreground">
                      ({formatSigned(record.latestBreakdown.buildingTerm)})
                    </span>
                  </dd>
                </div>
                <div>
                  <dt className="text-[0.68rem] uppercase tracking-[0.06em] text-muted-foreground">
                    Tech Power
                  </dt>
                  <dd className="font-bold text-foreground">
                    {record.latestStats.techPower}M{" "}
                    <span className="font-normal text-muted-foreground">
                      ({formatSigned(record.latestBreakdown.techTerm)})
                    </span>
                  </dd>
                </div>
                <div>
                  <dt className="text-[0.68rem] uppercase tracking-[0.06em] text-muted-foreground">
                    Hero Power
                  </dt>
                  <dd className="font-bold text-foreground">
                    {record.latestStats.heroPower}M{" "}
                    <span className="font-normal text-muted-foreground">
                      ({formatSigned(record.latestBreakdown.heroTerm)})
                    </span>
                  </dd>
                </div>
                <div>
                  <dt className="text-[0.68rem] uppercase tracking-[0.06em] text-muted-foreground">
                    Mod Vehicle Power
                  </dt>
                  <dd className="font-bold text-foreground">
                    {record.latestStats.modVehiclePower}M{" "}
                    <span className="font-normal text-muted-foreground">
                      ({formatSigned(record.latestBreakdown.modVehicleTerm)})
                    </span>
                  </dd>
                </div>
                <div>
                  <dt className="text-[0.68rem] uppercase tracking-[0.06em] text-muted-foreground">
                    T10 Unlocked
                  </dt>
                  <dd className="font-bold text-foreground">
                    {record.latestStats.t10Unlocked ? "Yes (+16.00M)" : "No (0.00M)"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[0.68rem] uppercase tracking-[0.06em] text-muted-foreground">
                    Destroyer EX
                  </dt>
                  <dd className="font-bold text-foreground">
                    {record.latestStats.destroyerEx ? "Yes (+43.00M)" : "No (0.00M)"}
                  </dd>
                </div>
              </dl>

              <div className="mt-1 flex items-center justify-between border-t border-foreground/10 pt-2.5 text-[0.8rem] tabular-nums">
                <span className="text-muted-foreground">
                  Base offset {formatSigned(record.latestBreakdown.baseOffset)} · Result
                </span>
                <span className="font-bold text-accent">
                  {formatMillions(record.latestScore)} ({record.latestTierName})
                </span>
              </div>
            </div>

            {/* Panel 2: Consent & Verification Controls */}
            <div className="flex flex-col gap-3 rounded-[var(--radius)] border border-foreground/12 bg-muted/25 p-4">
              <div className="flex items-center justify-between gap-2 border-b border-foreground/10 pb-2">
                <p className={LABEL_CLASS}>Consent &amp; Verification</p>
                <span className="inline-flex items-center gap-1 text-[0.68rem] font-bold text-accent">
                  <ShieldCheck className="size-3.5 shrink-0" aria-hidden="true" />
                  <span>{record.consent.accepted ? "Accepted" : "Missing"}</span>
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2 rounded-[var(--radius)] border border-foreground/10 bg-background/50 p-3 text-[0.74rem] sm:grid-cols-2">
                <div>
                  <p className="text-[0.64rem] uppercase tracking-[0.06em] text-muted-foreground">
                    Consent Timestamp
                  </p>
                  <p className="mt-0.5 text-foreground tabular-nums">
                    {formatDateTime(record.consent.acceptedAt)}
                  </p>
                </div>
                <div>
                  <p className="text-[0.64rem] uppercase tracking-[0.06em] text-muted-foreground">
                    Policy Versions
                  </p>
                  <p className="mt-0.5 text-foreground tabular-nums">
                    Terms v{record.consent.termsVersion} · Privacy v{record.consent.privacyVersion}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor={`status-${record.id}`} className={LABEL_CLASS}>
                  Verification Status
                </label>
                <select
                  id={`status-${record.id}`}
                  value={draftStatus}
                  onChange={(e) => setDraftStatus(e.target.value as VerificationStatus)}
                  className={cn(FIELD_CLASS, "cursor-pointer bg-background")}
                >
                  {STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status} className="bg-muted text-foreground">
                      {STATUS_META[status].label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor={`note-${record.id}`} className={LABEL_CLASS}>
                  Reviewer Note
                </label>
                <textarea
                  id={`note-${record.id}`}
                  rows={2}
                  value={draftNote}
                  onChange={(e) => setDraftNote(e.target.value)}
                  placeholder="Optional verification notes or follow-up details..."
                  className={cn(TEXTAREA_CLASS, "min-h-[68px]")}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  disabled={!isDirty}
                  onClick={() => onSaveReview(record.id, draftStatus, draftNote)}
                  className={cn(
                    "btn-primary min-h-[38px] px-3.5 text-[0.74rem]",
                    !isDirty && "cursor-not-allowed opacity-45",
                  )}
                >
                  <CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />
                  <span>Save Verification</span>
                </button>

                {confirmDelete ? (
                  <div className="inline-flex items-center gap-1.5 rounded-[var(--radius)] border border-destructive/50 bg-destructive/15 px-2.5 py-1">
                    <span className="text-[0.7rem] text-foreground">Delete record?</span>
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmDelete(false);
                        onDelete(record.id);
                      }}
                      className="min-h-[28px] rounded-[var(--radius)] bg-destructive px-2 text-[0.68rem] font-bold uppercase text-destructive-foreground"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      aria-label="Cancel delete"
                      className="flex size-7 items-center justify-center text-muted-foreground hover:text-foreground"
                    >
                      <X className="size-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[var(--radius)] border border-foreground/15 px-3 text-[0.72rem] text-muted-foreground transition-colors hover:border-destructive/45 hover:bg-destructive/12 hover:text-foreground"
                  >
                    <Trash2 className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Panel 3: Submission & Audit History Timeline */}
          <div className="flex flex-col gap-3 rounded-[var(--radius)] border border-foreground/12 bg-muted/20 p-4">
            <div className="flex items-center justify-between gap-2 border-b border-foreground/10 pb-2">
              <p className={LABEL_CLASS}>Submission &amp; Verification History</p>
              <span className="text-[0.68rem] text-muted-foreground tabular-nums">
                {record.history.length} {record.history.length === 1 ? "event" : "events"}
              </span>
            </div>

            <ol className="flex flex-col gap-3">
              {sortedHistory.map((event) => {
                const isStatusEvent =
                  event.type === "status_changed" || event.type === "note_added";
                return (
                  <li
                    key={event.id}
                    className="flex flex-col gap-1.5 rounded-[var(--radius)] border border-foreground/10 bg-background/50 px-3.5 py-3 text-[0.78rem]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={cn(
                            "rounded px-1.5 py-0.5 text-[0.62rem] font-bold uppercase tracking-[0.06em]",
                            isStatusEvent
                              ? "bg-foreground/10 text-foreground"
                              : "bg-accent/15 text-accent",
                          )}
                        >
                          {event.type.replace("_", " ")}
                        </span>
                        <span className="font-bold text-foreground">{event.summary}</span>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[0.7rem] text-muted-foreground tabular-nums">
                        <Clock className="size-3 shrink-0" aria-hidden="true" />
                        <span>{formatDateTime(event.timestamp)}</span>
                      </span>
                    </div>

                    {event.stats && (
                      <p className="text-[0.72rem] leading-[1.45] text-muted-foreground tabular-nums">
                        Bld {event.stats.buildingPower}M · Tech {event.stats.techPower}M · Hero{" "}
                        {event.stats.heroPower}M · Mod {event.stats.modVehiclePower}M · T10:{" "}
                        {event.stats.t10Unlocked ? "Yes" : "No"} · Destroyer EX:{" "}
                        {event.stats.destroyerEx ? "Yes" : "No"}
                        {event.formulaVersion ? ` · ${event.formulaVersion}` : ""}
                      </p>
                    )}

                    {event.note && (
                      <p className="text-[0.74rem] italic text-foreground/85">
                        Note: {event.note}
                      </p>
                    )}

                    <p className="text-[0.68rem] text-muted-foreground">
                      Actor: {event.actor ?? "System"}
                      {event.consent
                        ? ` · Consent v${event.consent.termsVersion}/v${event.consent.privacyVersion}`
                        : ""}
                    </p>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      )}
    </article>
  );
}

export function CmsMigrationVerificationLog({
  onNotify,
  onCountChange,
}: {
  onNotify: (kind: "ok" | "err", text: string) => void;
  onCountChange?: (pendingCount: number) => void;
}) {
  const [records, setRecords] = useState<MigrationCandidateRecord[]>(() => loadMigrationLog());
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | VerificationStatus>("all");
  const [showSamples, setShowSamples] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(() => {
    const initial = loadMigrationLog();
    return initial[0]?.id ?? null;
  });
  const [confirmClearSamples, setConfirmClearSamples] = useState(false);

  const reload = useCallback(() => {
    const loaded = loadMigrationLog();
    setRecords(loaded);
    onCountChange?.(loaded.filter((r) => r.verificationStatus === "pending_review").length);
  }, [onCountChange]);

  useEffect(() => {
    const onUpdated = () => reload();
    const onStorage = (event: StorageEvent) => {
      if (event.key === MIGRATION_LOG_STORAGE_KEY) {
        reload();
      }
    };
    window.addEventListener(MIGRATION_LOG_EVENT, onUpdated);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(MIGRATION_LOG_EVENT, onUpdated);
      window.removeEventListener("storage", onStorage);
    };
  }, [reload]);

  const counts = useMemo(() => {
    return {
      total: records.length,
      pending: records.filter((r) => r.verificationStatus === "pending_review").length,
      verified: records.filter((r) => r.verificationStatus === "verified").length,
      attention: records.filter(
        (r) =>
          r.verificationStatus === "needs_correction" ||
          r.verificationStatus === "flagged",
      ).length,
      samples: records.filter((r) => r.isSample).length,
    };
  }, [records]);

  const filteredRecords = useMemo(() => {
    const q = query.trim().toLowerCase();
    return records.filter((rec) => {
      if (!showSamples && rec.isSample) return false;
      if (statusFilter !== "all" && rec.verificationStatus !== statusFilter) return false;
      if (!q) return true;
      const haystack = `${rec.id} ${rec.originState} ${rec.inGameUsername} ${rec.discordUsername} ${rec.latestTierName} ${rec.reviewerNote}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [records, query, statusFilter, showSamples]);

  const handleSaveReview = (id: string, status: VerificationStatus, note: string) => {
    const res = updateCandidateVerification(id, status, note);
    if (res.ok) {
      setRecords(res.records);
      onCountChange?.(res.records.filter((r) => r.verificationStatus === "pending_review").length);
      onNotify("ok", `Updated verification status for ${id}.`);
    } else {
      onNotify("err", res.error);
    }
  };

  const handleDelete = (id: string) => {
    const res = deleteCandidateRecord(id);
    if (res.ok) {
      setRecords(res.records);
      if (expandedId === id) setExpandedId(null);
      onCountChange?.(res.records.filter((r) => r.verificationStatus === "pending_review").length);
      onNotify("ok", `Removed record ${id}.`);
    } else {
      onNotify("err", res.error);
    }
  };

  const handleClearSamples = () => {
    const res = clearSampleRecords();
    if (res.ok) {
      setRecords(res.records);
      setConfirmClearSamples(false);
      onCountChange?.(res.records.filter((r) => r.verificationStatus === "pending_review").length);
      onNotify("ok", "Removed sample entries from the verification log.");
    } else {
      onNotify("err", res.error);
    }
  };

  const handleExportCsv = () => {
    if (filteredRecords.length === 0) {
      onNotify("err", "No records match the current filter to export.");
      return;
    }
    const csv = exportVerificationLogCsv(filteredRecords);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `protocol-778-verification-log-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    onNotify("ok", `Exported ${filteredRecords.length} candidate record(s) to CSV.`);
  };

  return (
    <div className="flex flex-col gap-6">
      <CmsSectionHeader
        eyebrow="Audit & Verification"
        title="Migration Verification Log"
        description="Inspect submitted calculator records, consent timestamps, policy versions, verification status, and full submission history for every candidate."
        actions={
          <>
            <button
              type="button"
              onClick={() => {
                reload();
                onNotify("ok", "Refreshed verification log.");
              }}
              className="btn-secondary min-h-[40px] px-3 text-[0.72rem]"
            >
              <RefreshCw className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="btn-primary min-h-[40px] px-3.5 text-[0.72rem]"
            >
              <Download className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
          </>
        }
      />

      {/* Preview Mode Notice */}
      <div className="flex items-start gap-2.5 rounded-[var(--radius)] border border-accent/35 bg-accent/8 px-3.5 py-2.5 text-[0.74rem] leading-[1.5] text-foreground/90">
        <HardDrive className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
        <p>
          Preview verification log stored in this browser. New submissions saved via the Migration Tier Calculator appear here immediately. Connect an external database service to sync records across all administrators and devices. Entries tagged{" "}
          <span className="font-bold text-accent">Sample Data</span> are placeholders to demonstrate the audit trail.
        </p>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="flex flex-col gap-1 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-4">
          <span className="text-[0.66rem] font-bold uppercase tracking-[0.08em] text-muted-foreground">
            Total Candidates
          </span>
          <span className="font-[family-name:var(--font-heading)] text-[1.9rem] leading-none text-foreground tabular-nums">
            {counts.total}
          </span>
          <span className="text-[0.72rem] text-muted-foreground">
            {counts.samples > 0 ? `${counts.samples} sample included` : "Live local records"}
          </span>
        </div>

        <div className="flex flex-col gap-1 rounded-[var(--radius-card)] border border-accent/35 bg-accent/8 p-4">
          <span className="text-[0.66rem] font-bold uppercase tracking-[0.08em] text-accent">
            Pending Review
          </span>
          <span className="font-[family-name:var(--font-heading)] text-[1.9rem] leading-none text-accent tabular-nums">
            {counts.pending}
          </span>
          <span className="text-[0.72rem] text-muted-foreground">Awaiting coordinator check</span>
        </div>

        <div className="flex flex-col gap-1 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-4">
          <span className="text-[0.66rem] font-bold uppercase tracking-[0.08em] text-muted-foreground">
            Verified
          </span>
          <span className="font-[family-name:var(--font-heading)] text-[1.9rem] leading-none text-foreground tabular-nums">
            {counts.verified}
          </span>
          <span className="text-[0.72rem] text-muted-foreground">Confirmed statistics</span>
        </div>

        <div className="flex flex-col gap-1 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-4">
          <span className="inline-flex items-center gap-1 text-[0.66rem] font-bold uppercase tracking-[0.08em] text-muted-foreground">
            {counts.attention > 0 && (
              <AlertTriangle className="size-3 text-destructive" aria-hidden="true" />
            )}
            <span>Flagged / Fix</span>
          </span>
          <span className="font-[family-name:var(--font-heading)] text-[1.9rem] leading-none text-foreground tabular-nums">
            {counts.attention}
          </span>
          <span className="text-[0.72rem] text-muted-foreground">Needs follow-up</span>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/25 p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by Record ID, state, in-game username, or Discord..."
              aria-label="Search verification log"
              className={cn(FIELD_CLASS, "pl-9")}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-[var(--radius)] border border-foreground/15 bg-background/50 px-3 text-[0.74rem] text-foreground">
              <input
                type="checkbox"
                checked={showSamples}
                onChange={(e) => setShowSamples(e.target.checked)}
                className="size-3.5 accent-accent"
              />
              <span>Show sample data</span>
            </label>

            {counts.samples > 0 && (
              confirmClearSamples ? (
                <div className="inline-flex min-h-[42px] items-center gap-1.5 rounded-[var(--radius)] border border-destructive/50 bg-destructive/15 px-3">
                  <span className="text-[0.72rem] text-foreground">Clear samples?</span>
                  <button
                    type="button"
                    onClick={handleClearSamples}
                    className="rounded bg-destructive px-2 py-1 text-[0.68rem] font-bold uppercase text-destructive-foreground"
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearSamples(false)}
                    aria-label="Cancel clear samples"
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <X className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClearSamples(true)}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-[var(--radius)] border border-foreground/15 px-3 text-[0.72rem] text-muted-foreground transition-colors hover:border-destructive/45 hover:text-foreground"
                >
                  <Trash2 className="size-3.5 shrink-0" aria-hidden="true" />
                  <span>Clear Samples</span>
                </button>
              )
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(["all", ...STATUS_OPTIONS] as const).map((filter) => {
            const active = statusFilter === filter;
            const label = filter === "all" ? "All Statuses" : STATUS_META[filter].label;
            return (
              <button
                key={filter}
                type="button"
                aria-pressed={active}
                onClick={() => setStatusFilter(filter)}
                className={cn(
                  "min-h-[34px] rounded-full border px-3 text-[0.7rem] font-bold uppercase tracking-[0.05em] transition-colors",
                  active
                    ? "border-accent bg-accent text-accent-foreground"
                    : "border-foreground/15 bg-background/40 text-muted-foreground hover:border-accent/40 hover:text-foreground",
                )}
              >
                {label}
              </button>
            );
          })}

          <span className="ml-auto inline-flex items-center gap-1 text-[0.72rem] text-muted-foreground tabular-nums">
            <FileSpreadsheet className="size-3.5 shrink-0" aria-hidden="true" />
            <span>{filteredRecords.length} shown</span>
          </span>
        </div>
      </div>

      {/* Candidate List */}
      {filteredRecords.length === 0 ? (
        <CmsEmptyState
          title="No matching candidate records"
          description="Submit a calculation in the Migration Tier Calculator or adjust your search and status filters."
          action={
            query || statusFilter !== "all" || !showSamples ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setStatusFilter("all");
                  setShowSamples(true);
                }}
                className="btn-secondary min-h-[40px] px-4 text-[0.76rem]"
              >
                Reset Filters
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="flex flex-col gap-3">
          {filteredRecords.map((record) => (
            <CandidateReviewCard
              key={record.id}
              record={record}
              expanded={expandedId === record.id}
              onToggleExpand={() =>
                setExpandedId((prev) => (prev === record.id ? null : record.id))
              }
              onSaveReview={handleSaveReview}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
