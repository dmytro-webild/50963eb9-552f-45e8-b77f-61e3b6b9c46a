import { useCallback, useEffect, useMemo, useState, type ComponentType } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  BarChart3,
  BookOpen,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Download,
  EyeOff,
  Globe,
  HardDrive,
  History,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LayoutGrid,
  ListChecks,
  Mail,
  Map as MapIcon,
  MessageSquareQuote,
  Quote,
  Radio,
  Redo2,
  Save,
  Search,
  Sparkles,
  Undo2,
  Users,
} from "lucide-react";
import { useProtocolContent } from "@/context/useProtocolContent";
import { runContentAudit, type CmsTabId } from "@/utils/cmsAudit";
import { CmsOverview } from "@/components/cms/CmsOverview";
import { CmsMigrationVerificationLog } from "@/components/cms/CmsMigrationVerificationLog";
import { CmsMediaLibrary } from "@/components/cms/CmsMediaLibrary";
import {
  MIGRATION_LOG_EVENT,
  MIGRATION_LOG_STORAGE_KEY,
  loadMigrationLog,
} from "@/utils/migrationLog";
import { CmsHistoryAndTransfer } from "@/components/cms/CmsHistoryAndTransfer";
import { CmsCommandPalette, type CommandItem } from "@/components/cms/CmsCommandPalette";
import {
  ContactCardEditor,
  GalleryEditor,
  HeroEditor,
  JourneyStepsEditor,
  MetricsEditor,
  MigrationHeaderEditor,
  PlanStepsEditor,
  SiteSettingsEditor,
  StatementEditor,
  TierReferenceEditor,
  VisibilityEditor,
} from "@/components/cms/CmsSiteEditors";
import {
  CommunityEditor,
  FaqEditor,
  RecruitmentEditor,
  StoriesEditor,
} from "@/components/cms/CmsCommunityEditors";
import { CmsTestimonialsAlliancesStudio } from "@/components/cms/CmsTestimonialsAlliancesStudio";
import { CmsStateMigrationGuideEditor } from "@/components/cms/CmsStateMigrationGuideEditor";
import { cn, formatRelativeTime } from "@/components/cms/cmsStyles";
import type { SectionVisibility } from "@/data/protocolContent";

type NavEntry = {
  id: CmsTabId;
  label: string;
  group: "Studio" | "Site & Sections";
  icon: ComponentType<{ className?: string }>;
  visibilityKey?: keyof SectionVisibility;
};

const NAV_ENTRIES: NavEntry[] = [
  { id: "overview", label: "Overview", group: "Studio", icon: LayoutDashboard },
  { id: "verification", label: "Verification Log", group: "Studio", icon: ClipboardCheck },
  { id: "media", label: "Media Library", group: "Studio", icon: ImageIcon },
  { id: "history", label: "History & Backups", group: "Studio", icon: History },
  { id: "visibility", label: "Visibility", group: "Site & Sections", icon: Layers },
  { id: "site", label: "Site & Nav", group: "Site & Sections", icon: Globe },
  { id: "hero", label: "Hero", group: "Site & Sections", icon: Sparkles, visibilityKey: "hero" },
  { id: "statement", label: "Statement Quote", group: "Site & Sections", icon: Quote, visibilityKey: "statement" },
  { id: "plan", label: "Plan Steps", group: "Site & Sections", icon: ListChecks, visibilityKey: "planSteps" },
  { id: "journey", label: "Journey Strip", group: "Site & Sections", icon: Compass, visibilityKey: "conversionJourney" },
  { id: "community", label: "Community", group: "Site & Sections", icon: Users, visibilityKey: "communityShowcase" },
  { id: "gallery", label: "Alliances Gallery", group: "Site & Sections", icon: LayoutGrid, visibilityKey: "alliancesGallery" },
  { id: "tiers", label: "Tier Reference", group: "Site & Sections", icon: Layers, visibilityKey: "tierReference" },
  { id: "migration", label: "Migration Center", group: "Site & Sections", icon: Calculator, visibilityKey: "migrationCenter" },
  { id: "testimonials-alliances", label: "Testimonials & Alliances", group: "Site & Sections", icon: MessageSquareQuote },
  { id: "stories", label: "Testimonials", group: "Site & Sections", icon: MessageSquareQuote, visibilityKey: "playerStories" },
  { id: "metrics", label: "Metrics", group: "Site & Sections", icon: BarChart3, visibilityKey: "metricsOverview" },
  { id: "migration-guide", label: "Migration Guide", group: "Site & Sections", icon: MapIcon, visibilityKey: "stateMigrationGuide" },
  { id: "faq", label: "FAQ Guide", group: "Site & Sections", icon: BookOpen, visibilityKey: "faqGuide" },
  { id: "recruitment", label: "Alliances & Power", group: "Site & Sections", icon: Radio, visibilityKey: "recruitmentDirectory" },
  { id: "contact", label: "Contact Form", group: "Site & Sections", icon: Mail, visibilityKey: "contactCard" },
];

const VALID_TABS = new Set<CmsTabId>(NAV_ENTRIES.map((e) => e.id));

function normalizeTab(value: string | null): CmsTabId {
  if (value && VALID_TABS.has(value as CmsTabId)) {
    return value as CmsTabId;
  }
  return "overview";
}

export default function AdminPage() {
  const {
    content,
    hasLocalOverrides,
    lastSavedAt,
    storageError,
    canUndo,
    canRedo,
    undoCount,
    redoCount,
    undo,
    redo,
    saveSnapshot,
  } = useProtocolContent();

  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = normalizeTab(searchParams.get("tab"));
  const [focusItemId, setFocusItemId] = useState<string | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [pendingVerifications, setPendingVerifications] = useState<number>(() =>
    loadMigrationLog().filter((r) => r.verificationStatus === "pending_review").length,
  );

  useEffect(() => {
    const syncPending = () => {
      setPendingVerifications(
        loadMigrationLog().filter((r) => r.verificationStatus === "pending_review").length,
      );
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === MIGRATION_LOG_STORAGE_KEY) syncPending();
    };
    window.addEventListener(MIGRATION_LOG_EVENT, syncPending);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(MIGRATION_LOG_EVENT, syncPending);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const notify = useCallback((kind: "ok" | "err", text: string) => {
    setStatusMessage({ kind, text });
  }, []);

  useEffect(() => {
    if (!statusMessage) return;
    const timer = window.setTimeout(() => setStatusMessage(null), 4000);
    return () => window.clearTimeout(timer);
  }, [statusMessage]);

  const navigateTab = useCallback(
    (tab: CmsTabId, itemId?: string) => {
      setFocusItemId(itemId ?? null);
      setSearchParams({ tab }, { replace: false });
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [setSearchParams],
  );

  const handleExport = useCallback(() => {
    const blob = new Blob([JSON.stringify(content, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "protocol-778-content.json";
    anchor.click();
    URL.revokeObjectURL(url);
    notify("ok", "Exported full CMS backup (protocol-778-content.json).");
  }, [content, notify]);

  const handleQuickSnapshot = useCallback(() => {
    const res = saveSnapshot(`Checkpoint ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`);
    if (res.ok) {
      notify("ok", "Saved quick restore snapshot.");
    } else {
      notify("err", res.error ?? "Could not save snapshot.");
    }
  }, [saveSnapshot, notify]);

  // Global keyboard shortcuts (Ctrl+K, Ctrl+Z, Ctrl+Shift+Z / Ctrl+Y)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const mod = event.metaKey || event.ctrlKey;
      if (!mod) return;
      const key = event.key.toLowerCase();

      if (key === "k") {
        event.preventDefault();
        setPaletteOpen((prev) => !prev);
        return;
      }

      const target = event.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);
      if (isTyping) return;

      if (key === "z" && !event.shiftKey && canUndo) {
        event.preventDefault();
        undo();
        notify("ok", "Undid last change.");
      } else if (((key === "z" && event.shiftKey) || key === "y") && canRedo) {
        event.preventDefault();
        redo();
        notify("ok", "Redid change.");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [canUndo, canRedo, undo, redo, notify]);

  const audit = useMemo(() => runContentAudit(content), [content]);

  const commands = useMemo<CommandItem[]>(() => {
    const sectionCommands: CommandItem[] = NAV_ENTRIES.map((entry) => ({
      id: `nav-${entry.id}`,
      label: entry.label,
      group: "Sections",
      hint: entry.group,
      onSelect: () => navigateTab(entry.id),
    }));
    const actionCommands: CommandItem[] = [
      { id: "act-snap", label: "Save quick snapshot", group: "Actions", hint: "Local", onSelect: handleQuickSnapshot },
      { id: "act-export", label: "Export JSON backup", group: "Actions", hint: "Download", onSelect: handleExport },
      ...(canUndo
        ? [{ id: "act-undo", label: "Undo last edit", group: "Actions" as const, hint: "Ctrl+Z", onSelect: undo }]
        : []),
      ...(canRedo
        ? [{ id: "act-redo", label: "Redo edit", group: "Actions" as const, hint: "Ctrl+Y", onSelect: redo }]
        : []),
    ];
    return [...actionCommands, ...sectionCommands];
  }, [navigateTab, handleQuickSnapshot, handleExport, canUndo, canRedo, undo, redo]);

  const getBadgeCount = (id: CmsTabId): number | null => {
    if (id === "overview") return audit.issues.filter((i) => i.severity === "blocker").length || null;
    if (id === "verification") return pendingVerifications || null;
    if (id === "stories") return audit.pendingStories || null;
    if (id === "recruitment") return audit.placeholderContacts || null;
    if (id === "faq") return audit.placeholderFaqs || null;
    if (id === "media") return audit.missingAltCount || null;
    return null;
  };

  const studioEntries = NAV_ENTRIES.filter((e) => e.group === "Studio");
  const sectionEntries = NAV_ENTRIES.filter((e) => e.group === "Site & Sections");

  const renderActiveEditor = () => {
    switch (activeTab) {
      case "overview":
        return (
          <CmsOverview
            audit={audit}
            onNavigate={navigateTab}
            onQuickExport={handleExport}
            onQuickSnapshot={handleQuickSnapshot}
          />
        );
      case "verification":
        return (
          <CmsMigrationVerificationLog
            onNotify={notify}
            onCountChange={setPendingVerifications}
          />
        );
      case "visibility":
        return <VisibilityEditor onNotify={notify} />;
      case "site":
        return <SiteSettingsEditor onNotify={notify} />;
      case "hero":
        return <HeroEditor onNotify={notify} />;
      case "statement":
        return <StatementEditor onNotify={notify} />;
      case "plan":
        return <PlanStepsEditor onNotify={notify} />;
      case "journey":
        return <JourneyStepsEditor onNotify={notify} />;
      case "community":
        return <CommunityEditor onNotify={notify} />;
      case "gallery":
        return <GalleryEditor onNotify={notify} />;
      case "tiers":
        return <TierReferenceEditor onNotify={notify} />;
      case "migration":
        return <MigrationHeaderEditor onNotify={notify} />;
      case "testimonials-alliances":
        return <CmsTestimonialsAlliancesStudio onNotify={notify} focusItemId={focusItemId} />;
      case "stories":
        return <StoriesEditor onNotify={notify} focusItemId={focusItemId} />;
      case "metrics":
        return <MetricsEditor onNotify={notify} />;
      case "migration-guide":
        return <CmsStateMigrationGuideEditor onNotify={notify} focusItemId={focusItemId} />;
      case "faq":
        return <FaqEditor onNotify={notify} focusItemId={focusItemId} />;
      case "recruitment":
        return <RecruitmentEditor onNotify={notify} focusItemId={focusItemId} />;
      case "contact":
        return <ContactCardEditor onNotify={notify} />;
      case "media":
        return <CmsMediaLibrary onNavigate={navigateTab} />;
      case "history":
        return <CmsHistoryAndTransfer onNotify={notify} onExportJson={handleExport} />;
      default:
        return null;
    }
  };

  return (
    <section
      aria-label="PROTOCOL 778 Content Management Studio"
      className="relative min-h-[100svh] overflow-x-clip bg-background pb-20 pt-[calc(clamp(1.25rem,2.1vw,1.875rem)+3.25rem)] text-foreground"
    >
      {/* Top Studio Bar */}
      <div className="sticky top-[calc(clamp(1.25rem,2.1vw,1.875rem)+3.25rem)] z-30 border-b border-foreground/12 bg-background/92 backdrop-blur-md">
        <div className="mx-auto flex w-[var(--container)] flex-wrap items-center justify-between gap-2.5 py-2.5">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              to="/"
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-[var(--radius)] border border-foreground/15 bg-muted/40 px-3 text-[0.72rem] font-bold uppercase tracking-[0.06em] text-foreground transition-colors hover:border-accent hover:text-accent"
            >
              <ArrowLeft className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Live Site</span>
            </Link>
            <div className="min-w-0">
              <p className="truncate font-[family-name:var(--font-heading)] text-[1rem] uppercase leading-none tracking-[0.04em] text-foreground sm:text-[1.1rem]">
                Content Studio
              </p>
              <p className="mt-0.5 truncate text-[0.68rem] text-muted-foreground">
                {hasLocalOverrides ? formatRelativeTime(lastSavedAt) : "Default content · local browser save"}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open quick search and commands"
              className="inline-flex min-h-[38px] items-center gap-2 rounded-[var(--radius)] border border-foreground/15 bg-muted/40 px-3 text-[0.72rem] text-muted-foreground transition-colors hover:border-accent hover:text-foreground"
            >
              <Search className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden md:inline">Search</span>
              <kbd className="hidden rounded border border-foreground/15 bg-background/70 px-1.5 py-0.5 font-sans text-[0.62rem] lg:inline">
                ⌘K
              </kbd>
            </button>

            <div className="inline-flex items-center rounded-[var(--radius)] border border-foreground/15 bg-muted/40 p-0.5">
              <button
                type="button"
                disabled={!canUndo}
                onClick={() => {
                  undo();
                  notify("ok", "Undid last change.");
                }}
                title={canUndo ? `Undo (${undoCount})` : "Nothing to undo"}
                aria-label="Undo"
                className="flex size-8 items-center justify-center rounded-[var(--radius)] text-foreground transition-colors hover:bg-background disabled:cursor-not-allowed disabled:opacity-30"
              >
                <Undo2 className="size-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={!canRedo}
                onClick={() => {
                  redo();
                  notify("ok", "Redid change.");
                }}
                title={canRedo ? `Redo (${redoCount})` : "Nothing to redo"}
                aria-label="Redo"
                className="flex size-8 items-center justify-center rounded-[var(--radius)] text-foreground transition-colors hover:bg-background disabled:cursor-not-allowed disabled:opacity-30"
              >
                <Redo2 className="size-3.5" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleQuickSnapshot}
              title="Save local snapshot"
              aria-label="Save snapshot"
              className="hidden min-h-[38px] items-center gap-1.5 rounded-[var(--radius)] border border-foreground/15 bg-muted/40 px-3 text-[0.72rem] font-bold uppercase tracking-[0.05em] text-foreground transition-colors hover:border-accent hover:text-accent sm:inline-flex"
            >
              <Save className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden lg:inline">Snapshot</span>
            </button>

            <button
              type="button"
              onClick={handleExport}
              className="btn-primary min-h-[38px] px-3 text-[0.72rem]"
            >
              <Download className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Export</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Studio Shell */}
      <div className="mx-auto flex w-[var(--container)] flex-col gap-5 pt-5 lg:grid lg:grid-cols-[248px_minmax(0,1fr)] lg:items-start lg:gap-7">
        {/* Desktop Sidebar */}
        <aside
          aria-label="CMS section navigation"
          className="hidden flex-col gap-5 lg:sticky lg:top-[calc(clamp(1.25rem,2.1vw,1.875rem)+8rem)] lg:flex lg:max-h-[calc(100svh-clamp(1.25rem,2.1vw,1.875rem)-9rem)] lg:overflow-y-auto lg:pr-1"
        >
          <div>
            <p className="mb-2 px-2.5 text-[0.62rem] font-bold uppercase tracking-[0.1em] text-muted-foreground">
              Studio
            </p>
            <nav className="flex flex-col gap-0.5">
              {studioEntries.map((entry) => {
                const Icon = entry.icon;
                const active = activeTab === entry.id;
                const badge = getBadgeCount(entry.id);
                return (
                  <button
                    key={entry.id}
                    type="button"
                    aria-current={active ? "page" : undefined}
                    onClick={() => navigateTab(entry.id)}
                    className={cn(
                      "flex min-h-[40px] w-full items-center justify-between gap-2 rounded-[var(--radius)] px-2.5 text-left text-[0.82rem] transition-colors",
                      active
                        ? "bg-accent text-accent-foreground font-bold"
                        : "text-foreground/80 hover:bg-muted/60 hover:text-foreground",
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Icon className="size-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{entry.label}</span>
                    </span>
                    {badge !== null && (
                      <span
                        className={cn(
                          "rounded-full px-1.5 py-0.5 text-[0.62rem] font-bold tabular-nums",
                          active
                            ? "bg-accent-foreground/20 text-accent-foreground"
                            : "bg-foreground/10 text-muted-foreground",
                        )}
                      >
                        {badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div>
            <p className="mb-2 px-2.5 text-[0.62rem] font-bold uppercase tracking-[0.1em] text-muted-foreground">
              Site &amp; Sections
            </p>
            <nav className="flex flex-col gap-0.5">
              {sectionEntries.map((entry) => {
                const Icon = entry.icon;
                const active = activeTab === entry.id;
                const hidden = entry.visibilityKey ? !content.sectionVisibility[entry.visibilityKey] : false;
                const badge = getBadgeCount(entry.id);
                return (
                  <button
                    key={entry.id}
                    type="button"
                    aria-current={active ? "page" : undefined}
                    onClick={() => navigateTab(entry.id)}
                    className={cn(
                      "flex min-h-[38px] w-full items-center justify-between gap-2 rounded-[var(--radius)] px-2.5 text-left text-[0.8rem] transition-colors",
                      active
                        ? "bg-accent text-accent-foreground font-bold"
                        : "text-foreground/80 hover:bg-muted/60 hover:text-foreground",
                      hidden && !active && "opacity-55",
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Icon className="size-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{entry.label}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1">
                      {hidden && <EyeOff className="size-3 opacity-75" aria-label="Hidden section" />}
                      {badge !== null && (
                        <span
                          className={cn(
                            "rounded-full px-1.5 py-0.5 text-[0.6rem] font-bold tabular-nums",
                            active
                              ? "bg-accent-foreground/20 text-accent-foreground"
                              : "bg-foreground/10 text-muted-foreground",
                          )}
                        >
                          {badge}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Mobile / Tablet Horizontal Navigation Strip */}
        <div className="-mx-4 overflow-x-auto px-4 pb-1 lg:hidden">
          <div role="tablist" aria-label="CMS sections" className="flex w-max gap-1.5">
            {NAV_ENTRIES.map((entry) => {
              const Icon = entry.icon;
              const active = activeTab === entry.id;
              return (
                <button
                  key={entry.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => navigateTab(entry.id)}
                  className={cn(
                    "inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-[var(--radius)] border px-3 text-[0.72rem] font-bold uppercase tracking-[0.04em]",
                    active
                      ? "border-accent bg-accent text-accent-foreground"
                      : "border-foreground/15 bg-muted/35 text-foreground/80",
                  )}
                >
                  <Icon className="size-3.5 shrink-0" aria-hidden="true" />
                  <span>{entry.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Workspace Column */}
        <div className="flex min-w-0 flex-col gap-4">
          {/* Honest Storage & Persistence Notice */}
          <div className="flex items-start gap-2.5 rounded-[var(--radius)] border border-foreground/12 bg-muted/25 px-3.5 py-2.5 text-[0.74rem] leading-[1.45] text-muted-foreground">
            <HardDrive className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden="true" />
            <p>
              Edits auto-save in this browser and update the site immediately. For cross-device sync or permanent publishing, export a JSON backup (or TypeScript seed) from{" "}
              <button
                type="button"
                onClick={() => navigateTab("history")}
                className="font-bold text-accent hover:underline"
              >
                History &amp; Backups
              </button>
              .
            </p>
          </div>

          {storageError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-[var(--radius)] border border-destructive/50 bg-destructive/15 px-4 py-3 text-[0.8rem] text-foreground"
            >
              <AlertCircle className="size-4 shrink-0 text-destructive" aria-hidden="true" />
              <span>{storageError}</span>
            </div>
          )}

          {statusMessage && (
            <div
              role="status"
              className={cn(
                "flex items-center gap-2 rounded-[var(--radius)] border px-4 py-2.5 text-[0.8rem]",
                statusMessage.kind === "ok"
                  ? "border-accent/45 bg-accent/10 text-accent"
                  : "border-destructive/50 bg-destructive/15 text-foreground",
              )}
            >
              {statusMessage.kind === "ok" ? (
                <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
              ) : (
                <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
              )}
              <span>{statusMessage.text}</span>
            </div>
          )}

          {renderActiveEditor()}
        </div>
      </div>

      <CmsCommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        commands={commands}
        onNavigate={navigateTab}
      />
    </section>
  );
}
