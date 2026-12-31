import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertCircle,
  ArrowDownUp,
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  Download,
  HardDrive,
  ImagePlus,
  Plus,
  Redo2,
  RotateCcw,
  Search,
  Shield,
  SlidersHorizontal,
  Star,
  Trash2,
  Trophy,
  Undo2,
  X,
} from "lucide-react";
import MaskedLineReveal from "@/components/animation/MaskedLineReveal";
import { useKitMotion } from "@/components/kit/kitMotion";
import { AllianceEmblem } from "@/components/sections/testimonials/AllianceEmblem";
import {
  formatGlobalPower,
  formatGlobalPowerCompact,
  getAllianceMeta,
} from "@/components/sections/testimonials/allianceMeta";
import { useProtocolContent } from "@/context/useProtocolContent";
import type { AllianceContact, RecruitmentStatus } from "@/data/protocolContent";
import { readCmsImageFile } from "@/utils/portraitUpload";
import {
  cn,
  FIELD_CLASS,
  formatRelativeTime,
  LABEL_CLASS,
  makeId,
  TEXTAREA_CLASS,
} from "@/components/cms/cmsStyles";

type StatusFilter = "All" | "Featured" | RecruitmentStatus;
type SortMode = "rank" | "power-asc" | "name";

const STATUS_BADGE: Record<RecruitmentStatus, string> = {
  Open: "border-accent/50 bg-accent/15 text-accent",
  Selective: "border-foreground/30 bg-foreground/10 text-foreground",
  Pending: "border-foreground/20 bg-transparent text-muted-foreground",
};

type NewAllianceDraft = {
  allianceCode: string;
  allianceName: string;
  focusLabel: string;
  status: RecruitmentStatus;
  globalPowerRaw: string;
  logoSrc: string;
  logoAlt: string;
  notes: string;
  featured: boolean;
};

const EMPTY_DRAFT: NewAllianceDraft = {
  allianceCode: "",
  allianceName: "",
  focusLabel: "",
  status: "Open",
  globalPowerRaw: "",
  logoSrc: "",
  logoAlt: "",
  notes: "",
  featured: false,
};

function parsePowerValue(raw: string): number | undefined {
  const cleaned = raw.replace(/[,_\s]/g, "").trim();
  if (!cleaned) return undefined;
  const num = Number(cleaned);
  if (!Number.isFinite(num) || num < 0) return undefined;
  return Math.round(num);
}

function getNumericPower(alliance: AllianceContact): number {
  return typeof alliance.globalPower === "number" &&
    Number.isFinite(alliance.globalPower) &&
    alliance.globalPower > 0
    ? alliance.globalPower
    : 0;
}

function PowerInput({
  id,
  allianceCode,
  value,
  onCommit,
  className,
}: {
  id: string;
  allianceCode: string;
  value: number | undefined;
  onCommit: (next: number | undefined) => void;
  className?: string;
}) {
  const externalValue =
    typeof value === "number" && Number.isFinite(value) ? String(value) : "";
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(externalValue);
  const skipCommitRef = useRef(false);

  const commit = () => {
    const raw = draft.trim();
    if (!raw) {
      if (value !== undefined) onCommit(undefined);
      return;
    }
    const parsed = Number(raw);
    if (Number.isFinite(parsed) && parsed >= 0) {
      const rounded = Math.round(parsed);
      if (rounded !== value) onCommit(rounded);
    }
  };

  return (
    <input
      id={id}
      type="number"
      min="0"
      step="1"
      inputMode="numeric"
      placeholder="TBD"
      title="Press Enter or leave field to apply and auto-rank"
      value={editing ? draft : externalValue}
      onFocus={() => {
        skipCommitRef.current = false;
        setDraft(externalValue);
        setEditing(true);
      }}
      onChange={(e) => setDraft(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          e.currentTarget.blur();
        } else if (e.key === "Escape") {
          e.preventDefault();
          skipCommitRef.current = true;
          setEditing(false);
          e.currentTarget.blur();
        }
      }}
      onBlur={() => {
        if (skipCommitRef.current) {
          skipCommitRef.current = false;
          setEditing(false);
          return;
        }
        commit();
        setEditing(false);
      }}
      aria-label={`Global power for ${allianceCode}`}
      className={className}
    />
  );
}

export default function AlliancesPage() {
  const {
    content,
    lastSavedAt,
    storageError,
    canUndo,
    canRedo,
    undoCount,
    redoCount,
    undo,
    redo,
    setAllianceContacts,
    resetSection,
  } = useProtocolContent();
  const reduce = useReducedMotion();
  const kit = useKitMotion();

  const alliances = content.allianceContacts;

  // Management table controls
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [sortMode, setSortMode] = useState<SortMode>("rank");
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Add new alliance panel
  const [showAddForm, setShowAddForm] = useState(false);
  const [draft, setDraft] = useState<NewAllianceDraft>(EMPTY_DRAFT);
  const [draftError, setDraftError] = useState<string | null>(null);

  // Public ranking independent filter
  const [publicFilter, setPublicFilter] = useState<StatusFilter>("All");

  // Toast/status banner
  const [notice, setNotice] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const notify = (kind: "ok" | "err", text: string) => {
    setNotice({ kind, text });
  };

  // Automatic ranking strictly by globalPower descending, with stable fallback by tag/name
  const rankedAlliances = useMemo(() => {
    return [...alliances].sort((a, b) => {
      const pa = getNumericPower(a);
      const pb = getNumericPower(b);
      if (pb !== pa) return pb - pa;
      const aConfirmed = !a.isPlaceholder ? 1 : 0;
      const bConfirmed = !b.isPlaceholder ? 1 : 0;
      if (bConfirmed !== aConfirmed) return bConfirmed - aConfirmed;
      return a.allianceCode.localeCompare(b.allianceCode);
    });
  }, [alliances]);

  const rankMap = useMemo(() => {
    const map = new Map<string, number>();
    rankedAlliances.forEach((item, index) => {
      map.set(item.id, index + 1);
    });
    return map;
  }, [rankedAlliances]);

  const stats = useMemo(() => {
    let totalPower = 0;
    let maxPower = 0;
    let reportedCount = 0;
    let openCount = 0;
    let selectiveCount = 0;
    let customLogoCount = 0;

    for (const item of rankedAlliances) {
      const p = getNumericPower(item);
      if (p > 0) {
        totalPower += p;
        reportedCount += 1;
        if (p > maxPower) maxPower = p;
      }
      if (item.status === "Open") openCount += 1;
      if (item.status === "Selective") selectiveCount += 1;
      if (item.logoSrc && item.logoSrc.trim().length > 0) customLogoCount += 1;
    }

    return {
      totalCount: rankedAlliances.length,
      totalPower,
      maxPower,
      reportedCount,
      openCount,
      selectiveCount,
      customLogoCount,
      topAlliance: rankedAlliances[0] ?? null,
    };
  }, [rankedAlliances]);

  const managedRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = rankedAlliances.filter((item) => {
      if (statusFilter === "Featured" && !item.featured) return false;
      if (
        statusFilter !== "All" &&
        statusFilter !== "Featured" &&
        item.status !== statusFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.allianceCode.toLowerCase().includes(q) ||
        item.allianceName.toLowerCase().includes(q) ||
        item.focusLabel.toLowerCase().includes(q) ||
        item.notes.toLowerCase().includes(q)
      );
    });

    if (sortMode === "rank") return filtered;
    if (sortMode === "name") {
      return [...filtered].sort((a, b) => a.allianceCode.localeCompare(b.allianceCode));
    }
    return [...filtered].sort((a, b) => {
      const pa = getNumericPower(a);
      const pb = getNumericPower(b);
      if (pa === 0 && pb === 0) return a.allianceCode.localeCompare(b.allianceCode);
      if (pa === 0) return 1;
      if (pb === 0) return -1;
      return pa - pb;
    });
  }, [rankedAlliances, search, statusFilter, sortMode]);

  const publicFilterOptions: StatusFilter[] = [
    "All",
    ...(rankedAlliances.some((a) => a.featured) ? (["Featured"] as StatusFilter[]) : []),
    ...(["Open", "Selective", "Pending"] as RecruitmentStatus[]).filter((s) =>
      rankedAlliances.some((a) => a.status === s),
    ),
  ];

  const activePublicFilter = publicFilterOptions.includes(publicFilter)
    ? publicFilter
    : "All";

  const publicRows = useMemo(() => {
    return rankedAlliances.filter((item) => {
      if (activePublicFilter === "All") return true;
      if (activePublicFilter === "Featured") return item.featured;
      return item.status === activePublicFilter;
    });
  }, [rankedAlliances, activePublicFilter]);

  const podiumAlliances = useMemo(() => rankedAlliances.slice(0, 3), [rankedAlliances]);

  const updateAlliance = (id: string, patch: Partial<AllianceContact>) => {
    setAllianceContacts(
      alliances.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  };

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleRowLogoUpload = async (
    event: ChangeEvent<HTMLInputElement>,
    alliance: AllianceContact,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const dataUrl = await readCmsImageFile(file, {
        maxDimension: 256,
        quality: 0.88,
        mimeType: "image/webp",
      });
      updateAlliance(alliance.id, {
        logoSrc: dataUrl,
        logoAlt: alliance.logoAlt?.trim() || `${alliance.allianceCode || "Alliance"} logo`,
      });
      notify("ok", `Logo updated for ${alliance.allianceCode || alliance.allianceName}.`);
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "Could not upload logo.");
    }
  };

  const handleDraftLogoUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const dataUrl = await readCmsImageFile(file, {
        maxDimension: 256,
        quality: 0.88,
        mimeType: "image/webp",
      });
      setDraft((prev) => ({
        ...prev,
        logoSrc: dataUrl,
        logoAlt: prev.logoAlt.trim() || `${prev.allianceCode.trim() || "Alliance"} logo`,
      }));
      notify("ok", `Loaded logo ${file.name}.`);
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "Could not load logo.");
    }
  };

  const handleAddAlliance = () => {
    const code = draft.allianceCode.trim();
    const name = draft.allianceName.trim();
    if (!code) {
      setDraftError("Enter an alliance tag (for example, VNGD or A12).");
      return;
    }
    if (!name) {
      setDraftError("Enter the full alliance name.");
      return;
    }

    const parsedPower = parsePowerValue(draft.globalPowerRaw);
    const focus = draft.focusLabel.trim() || "Active Growth · State Coordination";
    const id = makeId("alliance");

    const created: AllianceContact = {
      id,
      allianceCode: code,
      allianceName: name,
      focusLabel: focus,
      status: draft.status,
      globalPower: parsedPower,
      logoSrc: draft.logoSrc.trim() || undefined,
      logoAlt: draft.logoAlt.trim() || (draft.logoSrc.trim() ? `${code} logo` : undefined),
      contactLabel: "Alliance Focus",
      contactHandle: focus,
      notes: draft.notes.trim(),
      featured: draft.featured,
      isPlaceholder: false,
    };

    setAllianceContacts([...alliances, created]);
    setDraft(EMPTY_DRAFT);
    setDraftError(null);
    setShowAddForm(false);
    setExpandedIds((prev) => new Set(prev).add(id));
    notify("ok", `Added ${code} · ${name} and updated automatic rankings.`);
  };

  const handleRemoveAlliance = (alliance: AllianceContact) => {
    setAllianceContacts(alliances.filter((item) => item.id !== alliance.id));
    setConfirmDeleteId(null);
    setExpandedIds((prev) => {
      const next = new Set(prev);
      next.delete(alliance.id);
      return next;
    });
    notify("ok", `Removed ${alliance.allianceCode} · ${alliance.allianceName}.`);
  };

  const handleExportJson = () => {
    const payload = JSON.stringify({ allianceContacts: rankedAlliances }, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `operation-778-alliances-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify("ok", "Exported alliance roster as JSON.");
  };

  const cycleSort = () => {
    setSortMode((prev) =>
      prev === "rank" ? "power-asc" : prev === "power-asc" ? "name" : "rank",
    );
  };

  const sortLabel =
    sortMode === "rank"
      ? "Auto Rank (Power ↓)"
      : sortMode === "power-asc"
        ? "Power: Low → High"
        : "Tag: A → Z";

  return (
    <div className="min-h-[100svh] bg-background text-foreground">
      {/* Page Hero & KPI Overview */}
      <section
        id="alliance-manager-header"
        data-section="alliance-manager-header"
        aria-label="Operation 778 Alliance Management"
        className="relative overflow-x-clip border-b border-foreground/12 pb-12 pt-[calc(clamp(1.25rem,2.1vw,1.875rem)+5.5rem)]"
      >
        <div className="mx-auto flex w-[var(--container)] flex-col gap-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <Link to="/" className="btn-secondary min-h-[40px] px-3.5 text-[0.76rem]">
                <ArrowLeft className="size-4 shrink-0" aria-hidden="true" />
                <span>Back to Home</span>
              </Link>
              <a
                href="#public-ranking"
                className="btn-secondary min-h-[40px] px-3.5 text-[0.76rem]"
              >
                <Trophy className="size-3.5 shrink-0 text-accent" aria-hidden="true" />
                <span>Public Ranking</span>
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-foreground/15 bg-muted/40 px-3 py-1.5 text-[0.68rem] uppercase tracking-[0.06em] text-muted-foreground">
                <HardDrive className="size-3.5 shrink-0 text-accent" aria-hidden="true" />
                <span>{formatRelativeTime(lastSavedAt)}</span>
              </span>
              <Link
                to="/admin?tab=recruitment"
                className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-[0.68rem] font-bold uppercase tracking-[0.06em] text-accent hover:bg-accent hover:text-accent-foreground transition-colors"
              >
                <span>Content Studio</span>
                <ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-4">
              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-4 py-1.5 text-[length:var(--text-small)] uppercase tracking-[0.06em] text-accent">
                <Shield className="size-3.5 shrink-0" aria-hidden="true" />
                <span>Operation 778 · Roster Command</span>
              </div>
              <MaskedLineReveal
                tag="h1"
                text="Alliance Management"
                from="110%"
                duration={0.6}
                stagger={0.04}
                ease={[0.16, 1, 0.3, 1]}
                className="text-[clamp(2.25rem,1.6rem+2.5vw,3.5rem)] leading-[1.04]"
              />
            </div>

            <p className="max-w-[44ch] text-pretty text-[length:var(--text-body)] leading-[1.55] text-muted-foreground">
              Manage all State 778 alliances in one place—edit names, tags, logos, status, and global power values. Ranks recalculate automatically and update the public standings below and on the homepage right away.
            </p>
          </div>

          {/* KPI Summary Bar */}
          <div className="grid grid-cols-2 border border-foreground/15 bg-muted/30 sm:grid-cols-4">
            <div className="flex flex-col gap-1 px-5 py-4">
              <span className="text-[0.68rem] font-bold uppercase tracking-[0.08em] text-muted-foreground">
                Total Alliances
              </span>
              <span className="font-[family-name:var(--font-heading)] text-[length:var(--text-h2)] uppercase leading-none tabular-nums text-foreground">
                {stats.totalCount}
              </span>
              <span className="text-[0.72rem] text-muted-foreground tabular-nums">
                {stats.openCount} Open · {stats.selectiveCount} Selective
              </span>
            </div>

            <div className="flex flex-col gap-1 border-l border-foreground/12 px-5 py-4">
              <span className="text-[0.68rem] font-bold uppercase tracking-[0.08em] text-muted-foreground">
                Power Reported
              </span>
              <span className="font-[family-name:var(--font-heading)] text-[length:var(--text-h2)] uppercase leading-none tabular-nums text-accent">
                {stats.reportedCount}/{stats.totalCount}
              </span>
              <span className="text-[0.72rem] text-muted-foreground tabular-nums">
                {stats.customLogoCount} custom logos set
              </span>
            </div>

            <div className="flex flex-col gap-1 border-t border-foreground/12 px-5 py-4 sm:border-l sm:border-t-0">
              <span className="text-[0.68rem] font-bold uppercase tracking-[0.08em] text-muted-foreground">
                #01 Top Alliance
              </span>
              <span className="font-[family-name:var(--font-heading)] text-[length:var(--text-h2)] uppercase leading-none text-foreground truncate">
                {stats.topAlliance ? stats.topAlliance.allianceCode : "—"}
              </span>
              <span className="text-[0.72rem] text-muted-foreground tabular-nums">
                {stats.topAlliance && getNumericPower(stats.topAlliance) > 0
                  ? formatGlobalPowerCompact(getNumericPower(stats.topAlliance))
                  : "Power TBD"}
              </span>
            </div>

            <div className="flex flex-col gap-1 border-l border-t border-foreground/12 px-5 py-4 sm:border-t-0">
              <span className="text-[0.68rem] font-bold uppercase tracking-[0.08em] text-muted-foreground">
                Combined Power
              </span>
              <span className="font-[family-name:var(--font-heading)] text-[length:var(--text-h2)] uppercase leading-none tabular-nums text-foreground">
                {stats.totalPower > 0 ? formatGlobalPowerCompact(stats.totalPower) : "TBD"}
              </span>
              <span className="text-[0.72rem] text-muted-foreground tabular-nums">
                {stats.totalPower > 0
                  ? formatGlobalPower(stats.totalPower)
                  : "Enter values below"}
              </span>
            </div>
          </div>

          {storageError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-[var(--radius)] border border-destructive/50 bg-destructive/15 px-4 py-3 text-[length:var(--text-small)] text-foreground"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
              <span>{storageError}</span>
            </div>
          )}

          {notice && (
            <div
              role="status"
              className={cn(
                "flex items-center gap-2 rounded-[var(--radius)] border px-4 py-2.5 text-[length:var(--text-small)]",
                notice.kind === "ok"
                  ? "border-accent/45 bg-accent/10 text-accent"
                  : "border-destructive/50 bg-destructive/15 text-foreground",
              )}
            >
              {notice.kind === "ok" ? (
                <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
              ) : (
                <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
              )}
              <span>{notice.text}</span>
            </div>
          )}
        </div>
      </section>

      {/* Alliance Management Table Section */}
      <section
        id="alliance-management"
        data-section="alliance-management"
        aria-label="Alliance Management Table"
        className="relative overflow-x-clip bg-background py-[clamp(3rem,5vw,5rem)]"
      >
        <div className="mx-auto flex w-[var(--container)] flex-col gap-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-2">
              <div className="inline-flex w-fit items-center gap-2 text-[0.72rem] font-bold uppercase tracking-[0.08em] text-accent">
                <SlidersHorizontal className="size-3.5 shrink-0" aria-hidden="true" />
                <span>Live Roster Editor</span>
              </div>
              <h2 className="text-[length:var(--text-h2)] leading-[1.08] text-foreground">
                Management Table
              </h2>
              <p className="max-w-[56ch] text-[length:var(--text-small)] leading-[1.5] text-muted-foreground">
                Edit any tag, name, logo, status, or power value inline. Rankings update automatically whenever power values change.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={!canUndo}
                onClick={() => {
                  undo();
                  notify("ok", "Undid last roster change.");
                }}
                title={canUndo ? `Undo (${undoCount})` : "Nothing to undo"}
                className="btn-secondary min-h-[42px] px-3 text-[0.72rem] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Undo2 className="size-3.5 shrink-0" aria-hidden="true" />
                <span>Undo</span>
              </button>
              <button
                type="button"
                disabled={!canRedo}
                onClick={() => {
                  redo();
                  notify("ok", "Redid roster change.");
                }}
                title={canRedo ? `Redo (${redoCount})` : "Nothing to redo"}
                className="btn-secondary min-h-[42px] px-3 text-[0.72rem] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Redo2 className="size-3.5 shrink-0" aria-hidden="true" />
                <span>Redo</span>
              </button>
              <button
                type="button"
                onClick={handleExportJson}
                className="btn-secondary min-h-[42px] px-3 text-[0.72rem]"
              >
                <Download className="size-3.5 shrink-0" aria-hidden="true" />
                <span>Export</span>
              </button>
              {confirmReset ? (
                <div className="flex items-center gap-1.5 rounded-[var(--radius)] border border-destructive/50 bg-destructive/15 px-2.5 py-1.5">
                  <span className="text-[0.68rem] font-bold uppercase tracking-[0.04em] text-foreground">
                    Reset 11?
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      resetSection("allianceContacts");
                      setConfirmReset(false);
                      notify("ok", "Restored the 11 default State 778 alliances.");
                    }}
                    className="rounded-[var(--radius)] bg-destructive px-2.5 py-1 text-[0.66rem] font-bold uppercase tracking-[0.04em] text-destructive-foreground"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    aria-label="Cancel reset"
                    onClick={() => setConfirmReset(false)}
                    className="p-1 text-muted-foreground hover:text-foreground"
                  >
                    <X className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="btn-secondary min-h-[42px] px-3 text-[0.72rem]"
                >
                  <RotateCcw className="size-3.5 shrink-0" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              )}
              <button
                type="button"
                aria-expanded={showAddForm}
                onClick={() => {
                  setShowAddForm((prev) => !prev);
                  setDraftError(null);
                }}
                className="btn-primary min-h-[42px] px-4 text-[0.76rem]"
              >
                {showAddForm ? (
                  <X className="size-4 shrink-0" aria-hidden="true" />
                ) : (
                  <Plus className="size-4 shrink-0" aria-hidden="true" />
                )}
                <span>{showAddForm ? "Close Form" : "Add Alliance"}</span>
              </button>
            </div>
          </div>

          {/* Add Alliance Creator Panel */}
          <AnimatePresence initial={false}>
            {showAddForm && (
              <motion.div
                key="add-alliance-panel"
                initial={reduce ? false : { opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: kit.ease }}
                className="rounded-[var(--radius-card)] border border-accent/40 bg-muted/40 p-5 sm:p-6"
              >
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-[length:var(--text-h3)] leading-none text-foreground">
                      Add New Alliance
                    </h3>
                    <p className="mt-1 text-[length:var(--text-small)] text-muted-foreground">
                      New alliances are automatically placed in the power rankings upon saving.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                  <div className="flex flex-col gap-1.5 md:col-span-2">
                    <label htmlFor="new-alliance-tag" className={LABEL_CLASS}>
                      Tag *
                    </label>
                    <input
                      id="new-alliance-tag"
                      type="text"
                      maxLength={12}
                      placeholder="e.g. VNGD"
                      value={draft.allianceCode}
                      onChange={(e) => {
                        setDraft((prev) => ({ ...prev, allianceCode: e.target.value }));
                        setDraftError(null);
                      }}
                      className={FIELD_CLASS}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5 md:col-span-4">
                    <label htmlFor="new-alliance-name" className={LABEL_CLASS}>
                      Alliance Name *
                    </label>
                    <input
                      id="new-alliance-name"
                      type="text"
                      placeholder="e.g. VNGD · Vanguard Division"
                      value={draft.allianceName}
                      onChange={(e) => {
                        setDraft((prev) => ({ ...prev, allianceName: e.target.value }));
                        setDraftError(null);
                      }}
                      className={FIELD_CLASS}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5 md:col-span-3">
                    <label htmlFor="new-alliance-power" className={LABEL_CLASS}>
                      Global Power
                    </label>
                    <input
                      id="new-alliance-power"
                      type="number"
                      min="0"
                      step="1"
                      inputMode="numeric"
                      placeholder="Optional numeric value"
                      value={draft.globalPowerRaw}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, globalPowerRaw: e.target.value }))
                      }
                      className={cn(FIELD_CLASS, "tabular-nums")}
                    />
                    <span className="text-[0.68rem] text-muted-foreground tabular-nums">
                      {parsePowerValue(draft.globalPowerRaw)
                        ? `Ranks as ${formatGlobalPowerCompact(parsePowerValue(draft.globalPowerRaw))}`
                        : "Leave blank for Power TBD"}
                    </span>
                  </div>

                  <div className="flex flex-col gap-1.5 md:col-span-3">
                    <label htmlFor="new-alliance-status" className={LABEL_CLASS}>
                      Recruitment Status
                    </label>
                    <select
                      id="new-alliance-status"
                      value={draft.status}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          status: e.target.value as RecruitmentStatus,
                        }))
                      }
                      className={FIELD_CLASS}
                    >
                      <option value="Open">Open</option>
                      <option value="Selective">Selective</option>
                      <option value="Pending">Pending</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5 md:col-span-6">
                    <label htmlFor="new-alliance-focus" className={LABEL_CLASS}>
                      Focus / Role
                    </label>
                    <input
                      id="new-alliance-focus"
                      type="text"
                      placeholder="e.g. SvS · Buster Day · EU/NA"
                      value={draft.focusLabel}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, focusLabel: e.target.value }))
                      }
                      className={FIELD_CLASS}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5 md:col-span-6">
                    <span className={LABEL_CLASS}>Logo (Upload or URL)</span>
                    <div className="flex items-center gap-2">
                      <span className="flex size-[42px] shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius)] border border-foreground/15 bg-background/75 p-1 text-accent">
                        <AllianceEmblem
                          code={draft.allianceCode || "778"}
                          logoSrc={draft.logoSrc}
                          logoAlt={draft.logoAlt}
                          className={draft.logoSrc ? "size-full" : "size-6"}
                        />
                      </span>
                      <input
                        type="url"
                        placeholder="Paste logo image URL..."
                        value={draft.logoSrc}
                        onChange={(e) =>
                          setDraft((prev) => ({ ...prev, logoSrc: e.target.value }))
                        }
                        className={cn(FIELD_CLASS, "flex-1")}
                      />
                      <label className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-1.5 rounded-[var(--radius)] border border-accent/45 bg-accent/10 px-3 text-[0.7rem] font-bold uppercase tracking-[0.05em] text-accent hover:bg-accent hover:text-accent-foreground transition-colors">
                        <ImagePlus className="size-3.5 shrink-0" aria-hidden="true" />
                        <span>Upload</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => void handleDraftLogoUpload(e)}
                        />
                      </label>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5 md:col-span-12">
                    <label htmlFor="new-alliance-notes" className={LABEL_CLASS}>
                      Description / Notes
                    </label>
                    <textarea
                      id="new-alliance-notes"
                      placeholder="Short recruitment overview shown in the public ranking..."
                      value={draft.notes}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, notes: e.target.value }))
                      }
                      className={cn(TEXTAREA_CLASS, "min-h-[76px]")}
                    />
                  </div>
                </div>

                {draftError && (
                  <p className="mt-3 flex items-center gap-1.5 text-[length:var(--text-small)] text-destructive">
                    <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
                    <span>{draftError}</span>
                  </p>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-foreground/12 pt-4">
                  <button
                    type="button"
                    aria-pressed={draft.featured}
                    onClick={() =>
                      setDraft((prev) => ({ ...prev, featured: !prev.featured }))
                    }
                    className={cn(
                      "inline-flex min-h-[38px] items-center gap-1.5 rounded-[var(--radius)] border px-3 text-[0.7rem] font-bold uppercase tracking-[0.05em]",
                      draft.featured
                        ? "border-accent bg-accent/15 text-accent"
                        : "border-foreground/20 text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <Star
                      className={cn("size-3.5 shrink-0", draft.featured && "fill-current")}
                      aria-hidden="true"
                    />
                    <span>{draft.featured ? "Featured Alliance" : "Mark as Featured"}</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setDraft(EMPTY_DRAFT);
                        setDraftError(null);
                        setShowAddForm(false);
                      }}
                      className="btn-secondary min-h-[42px] px-4 text-[0.74rem]"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleAddAlliance}
                      className="btn-primary min-h-[42px] px-5 text-[0.74rem]"
                    >
                      <Plus className="size-4 shrink-0" aria-hidden="true" />
                      <span>Add to Roster</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Search, Filter & Sort Controls */}
          <div className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/25 p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1 lg:max-w-sm">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tag, name, or focus..."
                aria-label="Search alliances"
                className={cn(FIELD_CLASS, "pl-9")}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(["All", "Featured", "Open", "Selective", "Pending"] as StatusFilter[]).map(
                (opt) => {
                  const active = statusFilter === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setStatusFilter(opt)}
                      className={cn(
                        "min-h-[38px] rounded-[var(--radius)] border px-3 text-[0.72rem] uppercase tracking-[0.05em] transition-colors",
                        active
                          ? "border-accent bg-accent font-bold text-accent-foreground"
                          : "border-foreground/15 bg-background/50 text-foreground/80 hover:border-accent/45 hover:text-foreground",
                      )}
                    >
                      {opt}
                    </button>
                  );
                },
              )}

              <button
                type="button"
                onClick={cycleSort}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[var(--radius)] border border-foreground/20 bg-background/50 px-3 text-[0.72rem] uppercase tracking-[0.05em] text-foreground/85 hover:border-accent/50 hover:text-accent transition-colors"
              >
                <ArrowDownUp className="size-3.5 shrink-0 text-accent" aria-hidden="true" />
                <span>{sortLabel}</span>
              </button>
            </div>
          </div>

          {/* Complete Editable Ranking Table */}
          {managedRows.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-[var(--radius-card)] border border-dashed border-foreground/25 bg-muted/20 px-6 py-12 text-center">
              <p className="font-[family-name:var(--font-heading)] text-[length:var(--text-h3)] uppercase text-foreground">
                No Matching Alliances
              </p>
              <p className="max-w-[40ch] text-[length:var(--text-small)] text-muted-foreground">
                Clear the search or status filter to view all {alliances.length} alliances.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("All");
                }}
                className="btn-secondary min-h-[40px] px-4 text-[0.74rem]"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="overflow-hidden rounded-[var(--radius-card)] border border-foreground/15 bg-muted/15">
              {/* Desktop Column Header */}
              <div className="hidden grid-cols-[3.5rem_3.25rem_4.75rem_minmax(0,1.35fr)_minmax(0,1.15fr)_6.75rem_10.5rem_6rem] items-center gap-3 border-b border-foreground/15 bg-muted/55 px-4 py-3 text-[0.68rem] font-bold uppercase tracking-[0.08em] text-muted-foreground xl:grid">
                <span>Rank</span>
                <span>Logo</span>
                <span>Tag</span>
                <span>Alliance Name</span>
                <span>Focus</span>
                <span>Status</span>
                <span>Global Power</span>
                <span className="text-right">Actions</span>
              </div>

              <ul className="divide-y divide-foreground/12">
                {managedRows.map((alliance) => {
                  const meta = getAllianceMeta(alliance.allianceCode);
                  const autoRank = rankMap.get(alliance.id) ?? 1;
                  const powerVal = getNumericPower(alliance);
                  const isTop = autoRank === 1 && powerVal > 0;
                  const expanded = expandedIds.has(alliance.id);
                  const isConfirmingDelete = confirmDeleteId === alliance.id;
                  const barPct =
                    stats.maxPower > 0 && powerVal > 0
                      ? Math.max(4, (powerVal / stats.maxPower) * 100)
                      : 0;

                  return (
                    <li
                      key={alliance.id}
                      className={cn(
                        "relative transition-colors",
                        alliance.featured && "bg-accent/[0.025]",
                        alliance.isPlaceholder && "bg-muted/15",
                      )}
                    >
                      {isTop && (
                        <div
                          aria-hidden="true"
                          className="absolute inset-y-0 left-0 w-[3px] bg-accent"
                        />
                      )}

                      <div className="grid grid-cols-1 gap-3 px-4 py-3.5 xl:grid-cols-[3.5rem_3.25rem_4.75rem_minmax(0,1.35fr)_minmax(0,1.15fr)_6.75rem_10.5rem_6rem] xl:items-center xl:gap-3">
                        {/* Rank + Mobile/Tablet Header */}
                        <div className="flex items-center justify-between gap-3 xl:contents">
                          <div className="flex items-center gap-2.5 xl:contents">
                            <span
                              title="Automatic rank based on global power"
                              className={cn(
                                "inline-flex items-center gap-1 font-[family-name:var(--font-heading)] text-[1.1rem] leading-none tabular-nums",
                                isTop ? "text-accent" : "text-muted-foreground",
                              )}
                            >
                              {isTop && (
                                <Trophy className="size-3.5 shrink-0" aria-hidden="true" />
                              )}
                              <span>#{String(autoRank).padStart(2, "0")}</span>
                            </span>

                            {/* Logo with quick upload overlay */}
                            <label
                              title="Upload custom alliance logo"
                              className={cn(
                                "group relative flex size-11 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[var(--radius)] border transition-colors hover:border-accent",
                                meta.borderClass,
                                meta.surfaceClass,
                                meta.accentClass,
                              )}
                            >
                              <AllianceEmblem
                                code={alliance.allianceCode}
                                logoSrc={alliance.logoSrc}
                                logoAlt={alliance.logoAlt}
                                className={alliance.logoSrc ? "size-full p-0.5" : "size-5"}
                              />
                              <span
                                aria-hidden="true"
                                className="absolute inset-0 flex items-center justify-center bg-background/80 text-accent opacity-0 transition-opacity group-hover:opacity-100"
                              >
                                <ImagePlus className="size-4" />
                              </span>
                              <input
                                type="file"
                                accept="image/*"
                                aria-label={`Upload logo for ${alliance.allianceCode}`}
                                className="hidden"
                                onChange={(e) => void handleRowLogoUpload(e, alliance)}
                              />
                            </label>

                            {alliance.isPlaceholder && (
                              <span className="rounded-full border border-foreground/20 px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-[0.06em] text-muted-foreground xl:hidden">
                                Draft Slot
                              </span>
                            )}
                          </div>

                          {/* Mobile/Tablet quick actions */}
                          <div className="flex items-center gap-1 xl:hidden">
                            <button
                              type="button"
                              aria-pressed={alliance.featured}
                              aria-label={
                                alliance.featured
                                  ? `Unfeature ${alliance.allianceCode}`
                                  : `Feature ${alliance.allianceCode}`
                              }
                              onClick={() =>
                                updateAlliance(alliance.id, { featured: !alliance.featured })
                              }
                              className={cn(
                                "flex size-9 items-center justify-center rounded-[var(--radius)] border border-transparent",
                                alliance.featured
                                  ? "text-accent"
                                  : "text-muted-foreground hover:text-foreground",
                              )}
                            >
                              <Star
                                className={cn("size-4", alliance.featured && "fill-current")}
                                aria-hidden="true"
                              />
                            </button>
                            <button
                              type="button"
                              aria-expanded={expanded}
                              aria-label={`Edit details for ${alliance.allianceCode}`}
                              onClick={() => toggleExpanded(alliance.id)}
                              className="flex size-9 items-center justify-center rounded-[var(--radius)] border border-foreground/15 text-muted-foreground hover:text-foreground"
                            >
                              <ChevronDown
                                className={cn(
                                  "size-4 transition-transform duration-200",
                                  expanded && "rotate-180",
                                )}
                                aria-hidden="true"
                              />
                            </button>
                            {isConfirmingDelete ? (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleRemoveAlliance(alliance)}
                                  className="h-8 rounded-[var(--radius)] bg-destructive px-2 text-[0.65rem] font-bold uppercase text-destructive-foreground"
                                >
                                  Delete
                                </button>
                                <button
                                  type="button"
                                  aria-label="Cancel delete"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="flex size-7 items-center justify-center text-muted-foreground hover:text-foreground"
                                >
                                  <X className="size-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                aria-label={`Remove ${alliance.allianceCode}`}
                                onClick={() => setConfirmDeleteId(alliance.id)}
                                className="flex size-9 items-center justify-center rounded-[var(--radius)] text-muted-foreground hover:bg-destructive/15 hover:text-foreground"
                              >
                                <Trash2 className="size-4" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Editable Fields Grid (stacked on <xl, direct table cells on xl:) */}
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 xl:contents">
                          {/* Tag */}
                          <div className="flex flex-col gap-1 sm:col-span-3 lg:col-span-2 xl:col-span-1">
                            <label
                              htmlFor={`mgr-tag-${alliance.id}`}
                              className="text-[0.62rem] font-bold uppercase tracking-[0.07em] text-muted-foreground xl:hidden"
                            >
                              Tag
                            </label>
                            <input
                              id={`mgr-tag-${alliance.id}`}
                              type="text"
                              maxLength={12}
                              value={alliance.allianceCode}
                              onChange={(e) =>
                                updateAlliance(alliance.id, { allianceCode: e.target.value })
                              }
                              aria-label={`Tag for ${alliance.allianceName}`}
                              className={cn(
                                FIELD_CLASS,
                                "min-h-[38px] px-2.5 font-[family-name:var(--font-heading)] uppercase tracking-[0.04em]",
                              )}
                            />
                          </div>

                          {/* Name */}
                          <div className="flex flex-col gap-1 sm:col-span-9 lg:col-span-5 xl:col-span-1">
                            <label
                              htmlFor={`mgr-name-${alliance.id}`}
                              className="text-[0.62rem] font-bold uppercase tracking-[0.07em] text-muted-foreground xl:hidden"
                            >
                              Alliance Name
                            </label>
                            <input
                              id={`mgr-name-${alliance.id}`}
                              type="text"
                              value={alliance.allianceName}
                              onChange={(e) =>
                                updateAlliance(alliance.id, { allianceName: e.target.value })
                              }
                              aria-label={`Alliance name for ${alliance.allianceCode}`}
                              className={cn(FIELD_CLASS, "min-h-[38px] px-2.5")}
                            />
                          </div>

                          {/* Focus */}
                          <div className="flex flex-col gap-1 sm:col-span-12 lg:col-span-5 xl:col-span-1">
                            <label
                              htmlFor={`mgr-focus-${alliance.id}`}
                              className="text-[0.62rem] font-bold uppercase tracking-[0.07em] text-muted-foreground xl:hidden"
                            >
                              Focus
                            </label>
                            <input
                              id={`mgr-focus-${alliance.id}`}
                              type="text"
                              value={alliance.focusLabel}
                              onChange={(e) =>
                                updateAlliance(alliance.id, {
                                  focusLabel: e.target.value,
                                  contactHandle: e.target.value,
                                })
                              }
                              aria-label={`Focus for ${alliance.allianceCode}`}
                              className={cn(FIELD_CLASS, "min-h-[38px] px-2.5")}
                            />
                          </div>

                          {/* Status */}
                          <div className="flex flex-col gap-1 sm:col-span-5 lg:col-span-6 xl:col-span-1">
                            <label
                              htmlFor={`mgr-status-${alliance.id}`}
                              className="text-[0.62rem] font-bold uppercase tracking-[0.07em] text-muted-foreground xl:hidden"
                            >
                              Status
                            </label>
                            <select
                              id={`mgr-status-${alliance.id}`}
                              value={alliance.status}
                              onChange={(e) =>
                                updateAlliance(alliance.id, {
                                  status: e.target.value as RecruitmentStatus,
                                })
                              }
                              aria-label={`Status for ${alliance.allianceCode}`}
                              className={cn(FIELD_CLASS, "min-h-[38px] px-2.5")}
                            >
                              <option value="Open">Open</option>
                              <option value="Selective">Selective</option>
                              <option value="Pending">Pending</option>
                            </select>
                          </div>

                          {/* Global Power (buffered locally; commits & auto-ranks on blur or Enter) */}
                          <div className="flex flex-col gap-1 sm:col-span-7 lg:col-span-6 xl:col-span-1">
                            <label
                              htmlFor={`mgr-power-${alliance.id}`}
                              className="text-[0.62rem] font-bold uppercase tracking-[0.07em] text-muted-foreground xl:hidden"
                            >
                              Global Power
                            </label>
                            <PowerInput
                              id={`mgr-power-${alliance.id}`}
                              allianceCode={alliance.allianceCode}
                              value={alliance.globalPower}
                              onCommit={(nextPower) =>
                                updateAlliance(alliance.id, { globalPower: nextPower })
                              }
                              className={cn(
                                FIELD_CLASS,
                                "min-h-[38px] px-2.5 text-right tabular-nums",
                              )}
                            />
                            <div className="flex items-center justify-between gap-2">
                              <div className="h-1 flex-1 overflow-hidden rounded-full bg-foreground/10">
                                <div
                                  style={{ width: `${barPct}%` }}
                                  className={cn(
                                    "h-full rounded-full transition-all duration-300",
                                    isTop ? "bg-accent" : "bg-foreground/45",
                                  )}
                                />
                              </div>
                              <span className="shrink-0 text-[0.66rem] font-bold tabular-nums text-muted-foreground">
                                {powerVal > 0 ? formatGlobalPowerCompact(powerVal) : "TBD"}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Desktop Actions */}
                        <div className="hidden items-center justify-end gap-1 xl:flex">
                          <button
                            type="button"
                            aria-pressed={alliance.featured}
                            title={alliance.featured ? "Featured" : "Mark featured"}
                            aria-label={
                              alliance.featured
                                ? `Unfeature ${alliance.allianceCode}`
                                : `Feature ${alliance.allianceCode}`
                            }
                            onClick={() =>
                              updateAlliance(alliance.id, { featured: !alliance.featured })
                            }
                            className={cn(
                              "flex size-8 items-center justify-center rounded-[var(--radius)] transition-colors",
                              alliance.featured
                                ? "text-accent"
                                : "text-muted-foreground hover:text-foreground",
                            )}
                          >
                            <Star
                              className={cn("size-3.5", alliance.featured && "fill-current")}
                              aria-hidden="true"
                            />
                          </button>

                          <button
                            type="button"
                            aria-expanded={expanded}
                            title="Logo URL, notes & slot options"
                            aria-label={`Expand details for ${alliance.allianceCode}`}
                            onClick={() => toggleExpanded(alliance.id)}
                            className={cn(
                              "flex size-8 items-center justify-center rounded-[var(--radius)] border transition-colors",
                              expanded
                                ? "border-accent/50 bg-accent/10 text-accent"
                                : "border-transparent text-muted-foreground hover:border-foreground/15 hover:text-foreground",
                            )}
                          >
                            <ChevronDown
                              className={cn(
                                "size-3.5 transition-transform duration-200",
                                expanded && "rotate-180",
                              )}
                              aria-hidden="true"
                            />
                          </button>

                          {isConfirmingDelete ? (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleRemoveAlliance(alliance)}
                                className="h-7 rounded-[var(--radius)] bg-destructive px-2 text-[0.62rem] font-bold uppercase text-destructive-foreground"
                              >
                                Del
                              </button>
                              <button
                                type="button"
                                aria-label="Cancel delete"
                                onClick={() => setConfirmDeleteId(null)}
                                className="flex size-6 items-center justify-center text-muted-foreground hover:text-foreground"
                              >
                                <X className="size-3" aria-hidden="true" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              title={`Remove ${alliance.allianceCode}`}
                              aria-label={`Remove ${alliance.allianceCode}`}
                              onClick={() => setConfirmDeleteId(alliance.id)}
                              className="flex size-8 items-center justify-center rounded-[var(--radius)] text-muted-foreground transition-colors hover:bg-destructive/15 hover:text-foreground"
                            >
                              <Trash2 className="size-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Expandable Details Drawer: Full Logo Controls, Notes, Draft Toggle */}
                      <AnimatePresence initial={false}>
                        {expanded && (
                          <motion.div
                            initial={reduce ? false : { opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={reduce ? undefined : { opacity: 0, height: 0 }}
                            transition={{ duration: 0.22, ease: kit.ease }}
                            className="overflow-hidden border-t border-foreground/10 bg-background/55"
                          >
                            <div className="grid grid-cols-1 gap-4 p-4 sm:p-5 lg:grid-cols-12">
                              <div className="flex flex-col gap-2 lg:col-span-6">
                                <span className={LABEL_CLASS}>Alliance Logo</span>
                                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                                  <span className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius)] border border-foreground/15 bg-muted p-1 text-accent">
                                    <AllianceEmblem
                                      code={alliance.allianceCode}
                                      logoSrc={alliance.logoSrc}
                                      logoAlt={alliance.logoAlt}
                                      className={alliance.logoSrc ? "size-full" : "size-7"}
                                    />
                                  </span>
                                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                                    <input
                                      type="url"
                                      placeholder="Paste logo URL or upload an image file..."
                                      value={alliance.logoSrc ?? ""}
                                      onChange={(e) =>
                                        updateAlliance(alliance.id, { logoSrc: e.target.value })
                                      }
                                      className={FIELD_CLASS}
                                    />
                                    <input
                                      type="text"
                                      placeholder={`${alliance.allianceCode || "Alliance"} logo alt text`}
                                      value={alliance.logoAlt ?? ""}
                                      onChange={(e) =>
                                        updateAlliance(alliance.id, { logoAlt: e.target.value })
                                      }
                                      className={FIELD_CLASS}
                                    />
                                  </div>
                                </div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-[var(--radius)] border border-accent/45 bg-accent/10 px-3 text-[0.68rem] font-bold uppercase tracking-[0.06em] text-accent hover:bg-accent hover:text-accent-foreground transition-colors">
                                    <ImagePlus className="size-3.5 shrink-0" aria-hidden="true" />
                                    <span>Upload Logo</span>
                                    <input
                                      type="file"
                                      accept="image/*"
                                      className="hidden"
                                      onChange={(e) => void handleRowLogoUpload(e, alliance)}
                                    />
                                  </label>
                                  {alliance.logoSrc && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        updateAlliance(alliance.id, {
                                          logoSrc: "",
                                          logoAlt: "",
                                        });
                                        notify(
                                          "ok",
                                          `Reverted ${alliance.allianceCode} to default crest.`,
                                        );
                                      }}
                                      className="inline-flex min-h-[36px] items-center rounded-[var(--radius)] border border-foreground/20 px-3 text-[0.68rem] uppercase tracking-[0.05em] text-muted-foreground hover:text-foreground"
                                    >
                                      Reset to Default Crest
                                    </button>
                                  )}
                                </div>
                              </div>

                              <div className="flex flex-col gap-2 lg:col-span-6">
                                <label
                                  htmlFor={`mgr-notes-${alliance.id}`}
                                  className={LABEL_CLASS}
                                >
                                  Public Description / Recruitment Notes
                                </label>
                                <textarea
                                  id={`mgr-notes-${alliance.id}`}
                                  value={alliance.notes}
                                  onChange={(e) =>
                                    updateAlliance(alliance.id, { notes: e.target.value })
                                  }
                                  className={cn(TEXTAREA_CLASS, "min-h-[88px]")}
                                />
                                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                                  <button
                                    type="button"
                                    aria-pressed={!alliance.isPlaceholder}
                                    onClick={() =>
                                      updateAlliance(alliance.id, {
                                        isPlaceholder: !alliance.isPlaceholder,
                                      })
                                    }
                                    className={cn(
                                      "min-h-[34px] rounded-[var(--radius)] border px-3 text-[0.68rem] font-bold uppercase tracking-[0.05em]",
                                      alliance.isPlaceholder
                                        ? "border-foreground/25 text-muted-foreground hover:text-foreground"
                                        : "border-accent bg-accent/15 text-accent",
                                    )}
                                  >
                                    {alliance.isPlaceholder
                                      ? "Draft Slot · Click to Confirm"
                                      : "Confirmed Alliance"}
                                  </button>
                                  <span className="text-[0.7rem] text-muted-foreground tabular-nums">
                                    Auto Rank: <strong className="text-foreground">#{String(autoRank).padStart(2, "0")}</strong> ·{" "}
                                    {powerVal > 0
                                      ? formatGlobalPower(powerVal)
                                      : "Power TBD"}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          <p className="flex items-center gap-2 text-[0.76rem] leading-[1.45] text-muted-foreground">
            <HardDrive className="size-3.5 shrink-0 text-accent" aria-hidden="true" />
            <span>
              All edits save automatically in this browser and sync live to the Public Ranking section below and the homepage. Use Export above to keep a JSON backup.
            </span>
          </p>
        </div>
      </section>

      {/* Separate Public-Facing Alliance Ranking Section */}
      <section
        id="public-ranking"
        data-section="public-ranking"
        aria-label="Public State 778 Alliance Rankings"
        className="relative overflow-x-clip border-t border-foreground/15 bg-muted/20 py-[var(--section-space)] text-foreground"
      >
        <div className="mx-auto flex w-[var(--container)] flex-col gap-[clamp(2rem,4vw,3.5rem)]">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-4">
              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-4 py-1.5 text-[length:var(--text-small)] uppercase tracking-[0.06em] text-accent">
                <Trophy className="size-3.5 shrink-0" aria-hidden="true" />
                <span>Public Standings · Live</span>
              </div>
              <MaskedLineReveal
                tag="h2"
                text="State 778 Alliance Rankings"
                from="110%"
                duration={0.6}
                stagger={0.04}
                ease={[0.16, 1, 0.3, 1]}
                className="max-w-[20ch] text-balance text-[length:var(--text-h1)] leading-[1.06]"
              />
            </div>

            <p className="max-w-[38ch] text-pretty text-[length:var(--text-body)] leading-[1.55] text-muted-foreground">
              Official public view ranked automatically from highest to lowest reported global power. Every update made in the management table above appears here instantly.
            </p>
          </div>

          {/* Top 3 Podium Spotlight */}
          {podiumAlliances.length > 0 && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {podiumAlliances.map((alliance, idx) => {
                const rank = idx + 1;
                const powerVal = getNumericPower(alliance);
                const meta = getAllianceMeta(alliance.allianceCode);
                const isFirst = rank === 1;

                return (
                  <motion.article
                    key={alliance.id}
                    initial={reduce ? false : { opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "0px 0px -6% 0px" }}
                    transition={{ duration: 0.45, ease: kit.ease, delay: idx * 0.06 }}
                    className={cn(
                      "relative flex flex-col gap-4 overflow-hidden rounded-[var(--radius-card)] border p-5 sm:p-6",
                      isFirst
                        ? "border-accent/55 bg-accent/[0.06]"
                        : "border-foreground/15 bg-background/70",
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span
                          className={cn(
                            "flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius)] border",
                            meta.borderClass,
                            meta.surfaceClass,
                            meta.accentClass,
                          )}
                        >
                          <AllianceEmblem
                            code={alliance.allianceCode}
                            logoSrc={alliance.logoSrc}
                            logoAlt={alliance.logoAlt}
                            className={alliance.logoSrc ? "size-full p-0.5" : "size-6"}
                          />
                        </span>
                        <div className="min-w-0">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 font-[family-name:var(--font-heading)] text-[0.78rem] uppercase tracking-[0.08em]",
                              isFirst ? "text-accent" : "text-muted-foreground",
                            )}
                          >
                            {isFirst && (
                              <Trophy className="size-3.5 shrink-0" aria-hidden="true" />
                            )}
                            <span>Rank #{String(rank).padStart(2, "0")}</span>
                          </span>
                          <h3 className="truncate text-[length:var(--text-h3)] leading-[1.1] text-foreground">
                            {alliance.allianceCode}
                          </h3>
                        </div>
                      </div>
                      <span
                        className={cn(
                          "shrink-0 rounded-full border px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.06em]",
                          STATUS_BADGE[alliance.status],
                        )}
                      >
                        {alliance.status}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-[length:var(--text-small)] font-bold text-foreground">
                        {alliance.allianceName}
                      </p>
                      <p className="mt-0.5 truncate text-[0.78rem] text-muted-foreground">
                        {alliance.focusLabel}
                      </p>
                    </div>

                    <div className="mt-auto flex flex-col gap-1 border-t border-foreground/12 pt-3">
                      <span className="text-[0.65rem] font-bold uppercase tracking-[0.08em] text-muted-foreground">
                        Global Power
                      </span>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span
                          className={cn(
                            "font-[family-name:var(--font-heading)] text-[1.65rem] uppercase leading-none tabular-nums",
                            isFirst ? "text-accent" : "text-foreground",
                          )}
                        >
                          {powerVal > 0 ? formatGlobalPowerCompact(powerVal) : "TBD"}
                        </span>
                        {powerVal > 0 && (
                          <span className="text-[0.74rem] tabular-nums text-muted-foreground">
                            {formatGlobalPower(powerVal)}
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}

          {/* Public Filter Pills */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter public rankings">
              {publicFilterOptions.map((opt) => {
                const active = activePublicFilter === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setPublicFilter(opt)}
                    className={cn(
                      "min-h-[40px] rounded-[var(--radius)] border px-4 text-[length:var(--text-small)] uppercase tracking-[0.04em] transition-colors",
                      active
                        ? "border-accent bg-accent font-bold text-accent-foreground"
                        : "border-foreground/15 bg-background/60 text-foreground/80 hover:border-accent/50 hover:text-foreground",
                    )}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            <span className="text-[length:var(--text-small)] text-muted-foreground tabular-nums">
              Showing {publicRows.length} of {stats.totalCount} alliances
            </span>
          </div>

          {/* Complete Public Leaderboard */}
          <div className="overflow-hidden rounded-[var(--radius-card)] border border-foreground/15 bg-background/80">
            <div className="hidden grid-cols-[4rem_minmax(0,1.5fr)_minmax(0,1.3fr)_7.5rem_14.5rem] items-center gap-4 border-b border-foreground/15 bg-muted/50 px-6 py-3 text-[0.68rem] font-bold uppercase tracking-[0.09em] text-muted-foreground lg:grid">
              <span>Rank</span>
              <span>Alliance</span>
              <span>Focus</span>
              <span>Status</span>
              <span className="text-right">Global Power</span>
            </div>

            <ul className="divide-y divide-foreground/12">
              {publicRows.map((alliance, idx) => {
                const rank = rankMap.get(alliance.id) ?? idx + 1;
                const powerVal = getNumericPower(alliance);
                const meta = getAllianceMeta(alliance.allianceCode);
                const isTop = rank === 1 && powerVal > 0;
                const barPct =
                  stats.maxPower > 0 && powerVal > 0
                    ? Math.max(4, (powerVal / stats.maxPower) * 100)
                    : 0;

                return (
                  <motion.li
                    key={alliance.id}
                    initial={reduce ? false : { opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "0px 0px -6% 0px" }}
                    transition={{
                      duration: 0.4,
                      ease: kit.ease,
                      delay: Math.min(idx, 5) * 0.03,
                    }}
                    className={cn(
                      "relative grid grid-cols-1 gap-4 px-5 py-5 transition-colors hover:bg-muted/35 lg:grid-cols-[4rem_minmax(0,1.5fr)_minmax(0,1.3fr)_7.5rem_14.5rem] lg:items-center lg:px-6",
                      alliance.featured && "bg-accent/[0.03]",
                    )}
                  >
                    {isTop && (
                      <div
                        aria-hidden="true"
                        className="absolute inset-y-0 left-0 w-[3px] bg-accent"
                      />
                    )}

                    <div className="flex items-center justify-between gap-3 lg:contents">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 font-[family-name:var(--font-heading)] text-[1.15rem] leading-none tabular-nums",
                          isTop ? "text-accent" : "text-muted-foreground",
                        )}
                      >
                        {isTop && <Trophy className="size-3.5 shrink-0" aria-hidden="true" />}
                        <span>#{String(rank).padStart(2, "0")}</span>
                      </span>

                      <span
                        className={cn(
                          "shrink-0 rounded-full border px-2.5 py-1 text-[0.66rem] font-bold uppercase tracking-[0.06em] lg:hidden",
                          STATUS_BADGE[alliance.status],
                        )}
                      >
                        {alliance.status}
                      </span>
                    </div>

                    <div className="flex min-w-0 items-center gap-3.5">
                      <span
                        className={cn(
                          "flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius)] border",
                          meta.borderClass,
                          meta.surfaceClass,
                          meta.accentClass,
                        )}
                      >
                        <AllianceEmblem
                          code={alliance.allianceCode}
                          logoSrc={alliance.logoSrc}
                          logoAlt={alliance.logoAlt}
                          className={alliance.logoSrc ? "size-full p-0.5" : "size-6"}
                        />
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-[family-name:var(--font-heading)] text-[length:var(--text-h3)] uppercase leading-none text-foreground">
                            {alliance.allianceCode}
                          </span>
                          {alliance.featured && (
                            <span className="rounded-full border border-accent/40 bg-accent/10 px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-[0.06em] text-accent">
                              Featured
                            </span>
                          )}
                          {alliance.isPlaceholder && (
                            <span className="rounded-full border border-foreground/20 px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-[0.06em] text-muted-foreground">
                              Draft Slot
                            </span>
                          )}
                        </div>
                        <p className="mt-1 truncate text-[length:var(--text-small)] text-muted-foreground">
                          {alliance.allianceName}
                        </p>
                      </div>
                    </div>

                    <div className="min-w-0">
                      <p className="text-[length:var(--text-small)] font-bold text-foreground/90">
                        {alliance.focusLabel}
                      </p>
                      {alliance.notes && (
                        <p className="mt-1 line-clamp-2 text-[0.8rem] leading-[1.45] text-muted-foreground">
                          {alliance.notes}
                        </p>
                      )}
                    </div>

                    <div className="hidden lg:flex">
                      <span
                        className={cn(
                          "shrink-0 rounded-full border px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-[0.06em]",
                          STATUS_BADGE[alliance.status],
                        )}
                      >
                        {alliance.status}
                      </span>
                    </div>

                    <div className="flex flex-col gap-1.5 border-t border-foreground/10 pt-3 lg:items-end lg:border-t-0 lg:pt-0">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 lg:flex-col lg:items-end lg:gap-0.5">
                        <span className="text-[0.68rem] font-bold uppercase tracking-[0.08em] text-muted-foreground lg:hidden">
                          Global Power
                        </span>
                        <div className="flex flex-wrap items-baseline justify-end gap-x-2">
                          <span className="font-[family-name:var(--font-heading)] text-[1.4rem] uppercase leading-none tabular-nums text-foreground">
                            {powerVal > 0 ? formatGlobalPowerCompact(powerVal) : "TBD"}
                          </span>
                          {powerVal > 0 && (
                            <span className="text-[0.72rem] tabular-nums text-muted-foreground">
                              {formatGlobalPower(powerVal)}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-foreground/10 lg:max-w-[11.5rem]">
                        <motion.div
                          initial={reduce ? false : { width: 0 }}
                          whileInView={{ width: `${barPct}%` }}
                          viewport={{ once: true, margin: "0px 0px -6% 0px" }}
                          transition={{
                            duration: 0.6,
                            ease: kit.ease,
                            delay: 0.08 + Math.min(idx, 5) * 0.03,
                          }}
                          className={cn(
                            "h-full rounded-full",
                            isTop ? "bg-accent" : "bg-foreground/45",
                          )}
                        />
                      </div>
                    </div>
                  </motion.li>
                );
              })}
            </ul>
          </div>

          <div className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-foreground/15 bg-background/60 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-1">
              <p className="font-[family-name:var(--font-heading)] text-[length:var(--text-h3)] uppercase leading-tight text-foreground">
                Ready to join State 778?
              </p>
              <p className="text-[length:var(--text-small)] text-muted-foreground">
                Estimate your pass bracket first, then send your migration application to State 778 coordinators.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                to="/#migration-center"
                className="btn-secondary min-h-[44px] px-4 text-[0.76rem]"
              >
                Calculate Your Tier
              </Link>
              <Link
                to="/#migration-application"
                className="btn-primary min-h-[44px] px-5 text-[0.76rem]"
              >
                <span>Apply Now</span>
                <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
