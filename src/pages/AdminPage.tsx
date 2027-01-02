import { useCallback, useEffect, useMemo, useState, type ComponentType } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  BarChart3,
  BookOpen,
  Calculator,
  CheckCircle2,
  ChevronDown,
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
  ListChecks,
  Lock,
  LogOut,
  Mail,
  Map as MapIcon,
  Menu,
  MessageSquareQuote,
  Quote,
  Radio,
  Redo2,
  Save,
  Search,
  ShieldCheck,
  Sparkles,
  Undo2,
  Users,
  Wifi,
  X,
} from "lucide-react";
import { useProtocolContent } from "@/context/useProtocolContent";
import { formatBytes, runContentAudit, type CmsTabId } from "@/utils/cmsAudit";
import {
  CMS_ACCESS_EVENT,
  CMS_USERS_STORAGE_KEY,
  clearCmsSession,
  getActiveCmsUser,
  getFirstAllowedTab,
  hasTabPermission,
  loadCmsUsers,
  type CmsUser,
} from "@/utils/cmsAccess";
import { CmsOverview, type OverviewSectionGroup } from "@/components/cms/CmsOverview";
import { CmsAccessEditor } from "@/components/cms/CmsAccessEditor";
import { CmsAccessGate } from "@/components/cms/CmsAccessGate";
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
import { CmsTransmissionsEditor } from "@/components/cms/CmsTransmissionsEditor";
import { cn, formatRelativeTime } from "@/components/cms/cmsStyles";
import type { SectionVisibility } from "@/data/protocolContent";

type NavGroupId =
  | "workspace"
  | "brand"
  | "opening"
  | "community"
  | "guides"
  | "contact";

type NavEntry = {
  id: CmsTabId;
  label: string;
  group: NavGroupId;
  icon: ComponentType<{ className?: string }>;
  visibilityKey?: keyof SectionVisibility;
};

const NAV_GROUPS: { id: NavGroupId; label: string }[] = [
  { id: "workspace", label: "Workspace" },
  { id: "brand", label: "Layout & Brand" },
  { id: "opening", label: "Opening & Story" },
  { id: "community", label: "Community & Alliances" },
  { id: "guides", label: "Guides & Stats" },
  { id: "contact", label: "Contact" },
];

const NAV_ENTRIES: NavEntry[] = [
  { id: "overview", label: "Overview", group: "workspace", icon: LayoutDashboard },
  { id: "access", label: "Access & Users", group: "workspace", icon: ShieldCheck },
  { id: "verification", label: "Verification Log", group: "workspace", icon: ClipboardCheck },
  { id: "media", label: "Media Library", group: "workspace", icon: ImageIcon },
  { id: "history", label: "History & Backups", group: "workspace", icon: History },

  { id: "visibility", label: "Visibility", group: "brand", icon: Layers },
  { id: "site", label: "Site & Nav", group: "brand", icon: Globe },

  { id: "hero", label: "Hero", group: "opening", icon: Sparkles, visibilityKey: "hero" },
  { id: "statement", label: "Statement Quote", group: "opening", icon: Quote, visibilityKey: "statement" },
  { id: "plan", label: "Plan Steps", group: "opening", icon: ListChecks, visibilityKey: "planSteps" },
  { id: "journey", label: "Journey Strip", group: "opening", icon: Compass, visibilityKey: "conversionJourney" },
  { id: "migration", label: "Migration Center", group: "opening", icon: Calculator, visibilityKey: "migrationCenter" },

  { id: "community", label: "Community", group: "community", icon: Users, visibilityKey: "communityShowcase" },
  { id: "testimonials-alliances", label: "Voices & Alliances", group: "community", icon: MessageSquareQuote },
  { id: "stories", label: "Testimonials", group: "community", icon: MessageSquareQuote, visibilityKey: "playerStories" },
  { id: "recruitment", label: "Alliances & Power", group: "community", icon: Radio, visibilityKey: "recruitmentDirectory" },
  { id: "transmissions", label: "778 Transmissions", group: "community", icon: Wifi },

  { id: "tiers", label: "Tier Reference", group: "guides", icon: Layers, visibilityKey: "tierReference" },
  { id: "metrics", label: "Metrics", group: "guides", icon: BarChart3, visibilityKey: "metricsOverview" },
  { id: "migration-guide", label: "Migration Guide", group: "guides", icon: MapIcon, visibilityKey: "stateMigrationGuide" },
  { id: "faq", label: "FAQ Guide", group: "guides", icon: BookOpen, visibilityKey: "faqGuide" },

  { id: "contact", label: "Contact Form", group: "contact", icon: Mail, visibilityKey: "contactCard" },
];

const VALID_TABS = new Set<CmsTabId>(NAV_ENTRIES.map((e) => e.id));
const APPROX_STORAGE_LIMIT = 4.5 * 1024 * 1024;

function normalizeTab(value: string | null): CmsTabId {
  if (value && VALID_TABS.has(value as CmsTabId)) {
    return value as CmsTabId;
  }
  return "overview";
}

function groupLabelOf(groupId: NavGroupId): string {
  return NAV_GROUPS.find((g) => g.id === groupId)?.label ?? "Sections";
}

export default function AdminPage() {
  const {
    content,
    hasLocalOverrides,
    lastSavedAt,
    storageBytes,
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
  const activeEntry = useMemo(
    () => NAV_ENTRIES.find((entry) => entry.id === activeTab) ?? NAV_ENTRIES[0],
    [activeTab],
  );

  const [focusItemId, setFocusItemId] = useState<string | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [navFilter, setNavFilter] = useState("");
  const [noticeDismissed, setNoticeDismissed] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<NavGroupId, boolean>>({
    workspace: false,
    brand: false,
    opening: false,
    community: false,
    guides: false,
    contact: false,
  });
  const [statusMessage, setStatusMessage] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [pendingVerifications, setPendingVerifications] = useState<number>(() =>
    loadMigrationLog().filter((r) => r.verificationStatus === "pending_review").length,
  );
  const [cmsUsers, setCmsUsers] = useState<CmsUser[]>(() => loadCmsUsers());
  const [currentUser, setCurrentUser] = useState<CmsUser | null>(() => getActiveCmsUser());

  const syncAccessState = useCallback(() => {
    setCmsUsers(loadCmsUsers());
    setCurrentUser(getActiveCmsUser());
  }, []);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === CMS_USERS_STORAGE_KEY || event.key === null) {
        syncAccessState();
      }
    };
    window.addEventListener(CMS_ACCESS_EVENT, syncAccessState);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(CMS_ACCESS_EVENT, syncAccessState);
      window.removeEventListener("storage", onStorage);
    };
  }, [syncAccessState]);

  const handleSignOut = useCallback(() => {
    clearCmsSession();
    setCurrentUser(null);
    setMobileNavOpen(false);
    setPaletteOpen(false);
  }, []);

  const handleAuthenticated = useCallback(
    (user: CmsUser) => {
      setCmsUsers(loadCmsUsers());
      setCurrentUser(user);
      if (!hasTabPermission(user, activeTab)) {
        setSearchParams({ tab: getFirstAllowedTab(user) }, { replace: true });
      }
    },
    [activeTab, setSearchParams],
  );

  // Ensure the group containing the active tab is expanded
  useEffect(() => {
    setCollapsedGroups((prev) =>
      prev[activeEntry.group] ? { ...prev, [activeEntry.group]: false } : prev,
    );
  }, [activeEntry.group]);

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

  // Lock body scroll briefly when mobile glass drawer is open
  useEffect(() => {
    if (!mobileNavOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileNavOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileNavOpen]);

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
      setMobileNavOpen(false);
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
    const res = saveSnapshot(
      `Checkpoint ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`,
    );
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
  const storagePct = Math.min(100, Math.round((storageBytes / APPROX_STORAGE_LIMIT) * 100));

  const getBadgeCount = useCallback(
    (id: CmsTabId): number | null => {
      if (id === "overview") return audit.issues.filter((i) => i.severity === "blocker").length || null;
      if (id === "access") return cmsUsers.length || null;
      if (id === "verification") return pendingVerifications || null;
      if (id === "stories") return audit.pendingStories || null;
      if (id === "recruitment") return audit.placeholderContacts || null;
      if (id === "faq") return audit.placeholderFaqs || null;
      if (id === "media") return audit.missingAltCount || null;
      return null;
    },
    [audit, cmsUsers.length, pendingVerifications],
  );

  const allowedNavEntries = useMemo(
    () => NAV_ENTRIES.filter((entry) => hasTabPermission(currentUser, entry.id)),
    [currentUser],
  );

  const overviewGroups = useMemo<OverviewSectionGroup[]>(
    () =>
      NAV_GROUPS.filter((g) => g.id !== "workspace")
        .map((group) => ({
          id: group.id,
          label: group.label,
          items: allowedNavEntries
            .filter((entry) => entry.group === group.id)
            .map((entry) => ({
              id: entry.id,
              label: entry.label,
              visibilityKey: entry.visibilityKey,
              badge: getBadgeCount(entry.id) ?? undefined,
            })),
        }))
        .filter((g) => g.items.length > 0),
    [allowedNavEntries, getBadgeCount],
  );

  const commands = useMemo<CommandItem[]>(() => {
    const sectionCommands: CommandItem[] = allowedNavEntries.map((entry) => ({
      id: `nav-${entry.id}`,
      label: entry.label,
      group: "Sections",
      hint: groupLabelOf(entry.group),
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
  }, [allowedNavEntries, navigateTab, handleQuickSnapshot, handleExport, canUndo, canRedo, undo, redo]);

  const filteredGroups = useMemo(() => {
    const q = navFilter.trim().toLowerCase();
    return NAV_GROUPS.map((group) => ({
      ...group,
      items: allowedNavEntries.filter((entry) => {
        if (entry.group !== group.id) return false;
        if (!q) return true;
        return entry.label.toLowerCase().includes(q) || group.label.toLowerCase().includes(q);
      }),
    })).filter((g) => g.items.length > 0);
  }, [allowedNavEntries, navFilter]);

  // Sibling pills shown in the compact mobile horizontal strip
  const mobileQuickEntries = useMemo(() => {
    const currentSiblings = allowedNavEntries.filter((e) => e.group === activeEntry.group);
    const workspaceCore = allowedNavEntries.filter(
      (e) => e.id === "overview" || e.id === "access" || e.id === "verification",
    );
    const seen = new Set<CmsTabId>();
    const list: NavEntry[] = [];
    for (const item of [...workspaceCore, ...currentSiblings]) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        list.push(item);
      }
    }
    return list;
  }, [allowedNavEntries, activeEntry.group]);

  const renderNavGroups = (isMobileDrawer = false) => (
    <div className="flex flex-col gap-2">
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          type="search"
          value={navFilter}
          onChange={(e) => setNavFilter(e.target.value)}
          placeholder="Filter sections..."
          aria-label="Filter CMS sections"
          className="w-full min-h-[32px] rounded-[var(--radius)] border border-foreground/12 bg-background/45 pl-8 pr-2.5 text-[0.74rem] text-foreground placeholder:text-muted-foreground/70 outline-none focus:border-accent/70"
        />
      </div>

      {filteredGroups.length === 0 ? (
        <p className="px-2 py-4 text-center text-[0.72rem] text-muted-foreground">
          No sections match &ldquo;{navFilter}&rdquo;.
        </p>
      ) : (
        filteredGroups.map((group) => {
          const isFiltering = navFilter.trim().length > 0;
          const isCollapsed = isFiltering ? false : collapsedGroups[group.id];
          const groupBadgeTotal = group.items.reduce((sum, item) => sum + (getBadgeCount(item.id) ?? 0), 0);
          return (
            <div
              key={group.id}
              className="cms-glass-subtle overflow-hidden rounded-[var(--radius)]"
            >
              <button
                type="button"
                aria-expanded={!isCollapsed}
                onClick={() =>
                  setCollapsedGroups((prev) => ({ ...prev, [group.id]: !prev[group.id] }))
                }
                className="flex min-h-[32px] w-full items-center justify-between gap-2 px-2.5 py-1.5 text-left transition-colors hover:bg-background/35"
              >
                <span className="text-[0.6rem] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                  {group.label}
                </span>
                <span className="flex items-center gap-1.5">
                  {isCollapsed && groupBadgeTotal > 0 && (
                    <span className="rounded-full bg-accent/20 px-1.5 py-0.5 text-[0.58rem] font-bold text-accent tabular-nums">
                      {groupBadgeTotal}
                    </span>
                  )}
                  <ChevronDown
                    className={cn(
                      "size-3 text-muted-foreground transition-transform duration-150",
                      !isCollapsed && "rotate-180",
                    )}
                    aria-hidden="true"
                  />
                </span>
              </button>

              {!isCollapsed && (
                <nav aria-label={group.label} className="flex flex-col gap-0.5 border-t border-foreground/8 p-1">
                  {group.items.map((entry) => {
                    const Icon = entry.icon;
                    const active = activeTab === entry.id;
                    const hidden = entry.visibilityKey
                      ? !content.sectionVisibility[entry.visibilityKey]
                      : false;
                    const badge = getBadgeCount(entry.id);
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        aria-current={active ? "page" : undefined}
                        onClick={() => navigateTab(entry.id)}
                        className={cn(
                          "flex w-full items-center justify-between gap-2 rounded-[var(--radius)] px-2 text-left transition-colors",
                          isMobileDrawer ? "min-h-[38px] text-[0.8rem]" : "min-h-[32px] text-[0.76rem]",
                          active
                            ? "bg-accent font-bold text-accent-foreground shadow-sm"
                            : "text-foreground/85 hover:bg-background/45 hover:text-foreground",
                          hidden && !active && "opacity-55",
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <Icon className="size-3.5 shrink-0" aria-hidden="true" />
                          <span className="truncate">{entry.label}</span>
                        </span>
                        <span className="flex shrink-0 items-center gap-1">
                          {hidden && <EyeOff className="size-3 opacity-75" aria-label="Hidden section" />}
                          {badge !== null && (
                            <span
                              className={cn(
                                "rounded-full px-1.5 py-0.5 text-[0.58rem] font-bold leading-none tabular-nums",
                                active
                                  ? "bg-accent-foreground/22 text-accent-foreground"
                                  : "bg-foreground/12 text-muted-foreground",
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
              )}
            </div>
          );
        })
      )}

      {/* Active session card */}
      {currentUser && (
        <div className="cms-glass-subtle flex items-center justify-between gap-2 rounded-[var(--radius)] px-2.5 py-2">
          <div className="min-w-0">
            <p className="truncate text-[0.7rem] font-bold text-foreground">
              {currentUser.name}
            </p>
            <p className="truncate text-[0.6rem] uppercase tracking-[0.06em] text-accent">
              {currentUser.role === "guest" ? "Guest · Passcode" : currentUser.role}
            </p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            title="Lock / Sign out"
            aria-label="Lock CMS and sign out"
            className="flex size-7 shrink-0 items-center justify-center rounded-[var(--radius)] border border-foreground/14 bg-background/45 text-muted-foreground transition-colors hover:border-accent hover:text-accent"
          >
            <LogOut className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Compact storage meter */}
      <button
        type="button"
        onClick={() => navigateTab("history")}
        className="cms-glass-subtle flex flex-col gap-1.5 rounded-[var(--radius)] px-2.5 py-2 text-left transition-colors hover:!border-accent/50"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 text-[0.6rem] font-bold uppercase tracking-[0.08em] text-muted-foreground">
            <HardDrive className="size-3 text-accent" aria-hidden="true" />
            <span>Storage</span>
          </span>
          <span className="text-[0.66rem] font-bold text-foreground tabular-nums">
            {formatBytes(storageBytes)}
          </span>
        </div>
        <div className="h-1 w-full overflow-hidden rounded-full bg-foreground/10">
          <div
            className={cn("h-full rounded-full transition-all", storagePct > 75 ? "bg-destructive" : "bg-accent")}
            style={{ width: `${Math.max(2, storagePct)}%` }}
          />
        </div>
      </button>
    </div>
  );

  if (!currentUser) {
    return (
      <CmsAccessGate
        hasAnyUsers={cmsUsers.length > 0}
        hasAnyGuests={cmsUsers.some((u) => u.role === "guest" && u.enabled)}
        onAuthenticated={handleAuthenticated}
      />
    );
  }

  const canViewActiveTab = hasTabPermission(currentUser, activeTab);
  const canViewAccess = hasTabPermission(currentUser, "access");
  const firstAllowed = getFirstAllowedTab(currentUser);

  const renderActiveEditor = () => {
    if (!canViewActiveTab) {
      return (
        <div className="cms-glass flex flex-col items-start gap-3 rounded-[var(--radius-card)] p-5 sm:p-6">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-destructive/45 bg-destructive/15 px-2.5 py-0.5 text-[0.62rem] font-bold uppercase tracking-[0.08em] text-foreground">
            <Lock className="size-3 shrink-0" aria-hidden="true" />
            <span>Permission Required</span>
          </span>
          <h2 className="text-[1.4rem] leading-tight text-foreground">
            Section Restricted
          </h2>
          <p className="max-w-[52ch] text-[0.8rem] leading-[1.5] text-muted-foreground">
            Your account ({currentUser.name}) does not have permission to edit{" "}
            <strong className="text-foreground">{activeEntry.label}</strong>. Ask an Owner to update your permissions in Access &amp; Users.
          </p>
          <button
            type="button"
            onClick={() => navigateTab(firstAllowed)}
            className="btn-primary min-h-[36px] px-4 text-[0.72rem]"
          >
            Go to Allowed Section
          </button>
        </div>
      );
    }

    switch (activeTab) {
      case "overview":
        return (
          <CmsOverview
            audit={audit}
            sectionGroups={overviewGroups}
            accessUserCount={canViewAccess ? cmsUsers.length : undefined}
            onNavigate={navigateTab}
            onQuickExport={handleExport}
            onQuickSnapshot={handleQuickSnapshot}
          />
        );
      case "access":
        return (
          <CmsAccessEditor
            currentUser={currentUser}
            onNotify={notify}
            onSignOut={handleSignOut}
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
      case "transmissions":
        return <CmsTransmissionsEditor onNotify={notify} />;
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
      className="cms-shell relative min-h-[100svh] overflow-x-clip pb-16 pt-[calc(clamp(1.25rem,2.1vw,1.875rem)+3.5rem)] text-foreground"
    >
      {/* Compact Sticky Glass Header */}
      <div className="sticky top-[calc(clamp(1.25rem,2.1vw,1.875rem)+3rem)] z-30 mx-auto w-[var(--container)] pt-2">
        <div className="cms-glass-strong flex items-center justify-between gap-2 rounded-[var(--radius-card)] px-2.5 py-2 sm:px-3.5">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open sections menu"
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-[var(--radius)] border border-foreground/14 bg-background/45 text-foreground transition-colors hover:border-accent hover:text-accent lg:hidden"
            >
              <Menu className="size-4" aria-hidden="true" />
            </button>

            <Link
              to="/"
              title="Back to live site"
              className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-[var(--radius)] border border-foreground/14 bg-background/45 px-2.5 text-[0.68rem] font-bold uppercase tracking-[0.06em] text-foreground transition-colors hover:border-accent hover:text-accent"
            >
              <ArrowLeft className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Site</span>
            </Link>

            <div className="min-w-0 pl-0.5">
              <div className="flex items-center gap-1.5">
                <p className="truncate font-[family-name:var(--font-heading)] text-[0.95rem] uppercase leading-none tracking-[0.04em] text-foreground sm:text-[1.05rem]">
                  {activeEntry.label}
                </p>
                <span className="hidden rounded-full border border-accent/30 bg-accent/12 px-2 py-0.5 text-[0.58rem] font-bold uppercase tracking-[0.07em] text-accent sm:inline-flex">
                  {groupLabelOf(activeEntry.group)}
                </span>
              </div>
              <p className="mt-0.5 flex items-center gap-1.5 truncate text-[0.64rem] text-muted-foreground">
                <span className="size-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                <span className="truncate">
                  {hasLocalOverrides ? formatRelativeTime(lastSavedAt) : "Auto-saved locally"}
                </span>
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open quick search and commands"
              className="inline-flex min-h-[32px] items-center gap-1.5 rounded-[var(--radius)] border border-foreground/14 bg-background/45 px-2.5 text-[0.7rem] text-muted-foreground transition-colors hover:border-accent hover:text-foreground"
            >
              <Search className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden md:inline">Search</span>
              <kbd className="hidden rounded border border-foreground/15 bg-background/60 px-1 py-0.5 font-sans text-[0.58rem] lg:inline">
                ⌘K
              </kbd>
            </button>

            <div className="inline-flex items-center rounded-[var(--radius)] border border-foreground/14 bg-background/45 p-0.5">
              <button
                type="button"
                disabled={!canUndo}
                onClick={() => {
                  undo();
                  notify("ok", "Undid last change.");
                }}
                title={canUndo ? `Undo (${undoCount})` : "Nothing to undo"}
                aria-label="Undo"
                className="flex size-7 items-center justify-center rounded-[var(--radius)] text-foreground transition-colors hover:bg-background/70 disabled:cursor-not-allowed disabled:opacity-30"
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
                className="flex size-7 items-center justify-center rounded-[var(--radius)] text-foreground transition-colors hover:bg-background/70 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <Redo2 className="size-3.5" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleQuickSnapshot}
              title="Save local snapshot"
              aria-label="Save snapshot"
              className="hidden min-h-[32px] items-center gap-1.5 rounded-[var(--radius)] border border-foreground/14 bg-background/45 px-2.5 text-[0.68rem] font-bold uppercase tracking-[0.05em] text-foreground transition-colors hover:border-accent hover:text-accent sm:inline-flex"
            >
              <Save className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden xl:inline">Snapshot</span>
            </button>

            <button
              type="button"
              onClick={handleExport}
              className="btn-primary min-h-[32px] px-2.5 text-[0.68rem]"
            >
              <Download className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Export</span>
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              title={`Signed in as ${currentUser.name} — Click to lock`}
              aria-label="Lock CMS and sign out"
              className="inline-flex min-h-[32px] items-center gap-1.5 rounded-[var(--radius)] border border-foreground/14 bg-background/45 px-2.5 text-[0.68rem] font-bold uppercase tracking-[0.05em] text-foreground transition-colors hover:border-accent hover:text-accent"
            >
              <LogOut className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden xl:inline">{currentUser.name}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Responsive Glass Layout */}
      <div className="mx-auto flex w-[var(--container)] flex-col gap-3 pt-3 lg:grid lg:grid-cols-[232px_minmax(0,1fr)] lg:items-start lg:gap-4">
        {/* Desktop Grouped Glass Sidebar */}
        <aside
          aria-label="CMS section navigation"
          className="cms-glass hidden rounded-[var(--radius-card)] p-2.5 lg:sticky lg:top-[calc(clamp(1.25rem,2.1vw,1.875rem)+7.4rem)] lg:block lg:max-h-[calc(100svh-clamp(1.25rem,2.1vw,1.875rem)-8.6rem)] lg:overflow-y-auto"
        >
          {renderNavGroups(false)}
        </aside>

        {/* Mobile / Tablet Compact Quick-Switch Pill Bar */}
        <div className="-mx-4 overflow-x-auto px-4 lg:hidden">
          <div className="flex w-max items-center gap-1.5 pb-0.5">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="cms-glass inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-full px-3 text-[0.68rem] font-bold uppercase tracking-[0.05em] text-accent"
            >
              <Layers className="size-3 shrink-0" aria-hidden="true" />
              <span>All Sections</span>
            </button>
            {mobileQuickEntries.map((entry) => {
              const Icon = entry.icon;
              const active = activeTab === entry.id;
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => navigateTab(entry.id)}
                  className={cn(
                    "inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-full border px-3 text-[0.68rem] font-bold uppercase tracking-[0.04em] backdrop-blur-md transition-colors",
                    active
                      ? "border-accent bg-accent text-accent-foreground"
                      : "border-foreground/12 bg-background/45 text-foreground/80",
                  )}
                >
                  <Icon className="size-3 shrink-0" aria-hidden="true" />
                  <span>{entry.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Glass Workspace */}
        <div className="cms-workspace flex min-w-0 flex-col gap-3">
          {!noticeDismissed && (
            <div className="cms-glass-subtle flex items-start justify-between gap-2.5 rounded-[var(--radius)] px-3 py-2 text-[0.7rem] leading-[1.4] text-muted-foreground sm:items-center">
              <div className="flex min-w-0 items-start gap-2 sm:items-center">
                <HardDrive className="mt-0.5 size-3.5 shrink-0 text-accent sm:mt-0" aria-hidden="true" />
                <p className="min-w-0 break-words">
                  Changes auto-save in this browser. Export backups from{" "}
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
              <button
                type="button"
                onClick={() => setNoticeDismissed(true)}
                aria-label="Dismiss storage notice"
                className="flex size-5 shrink-0 items-center justify-center rounded text-muted-foreground hover:text-foreground"
              >
                <X className="size-3" aria-hidden="true" />
              </button>
            </div>
          )}

          {storageError && (
            <div
              role="alert"
              className="cms-glass flex items-center gap-2 rounded-[var(--radius)] !border-destructive/50 !bg-destructive/15 !bg-none px-3.5 py-2.5 text-[0.78rem] text-foreground"
            >
              <AlertCircle className="size-4 shrink-0 text-destructive" aria-hidden="true" />
              <span>{storageError}</span>
            </div>
          )}

          {statusMessage && (
            <div
              role="status"
              className={cn(
                "cms-glass flex items-center gap-2 rounded-[var(--radius)] px-3.5 py-2 text-[0.76rem]",
                statusMessage.kind === "ok"
                  ? "!border-accent/45 text-accent"
                  : "!border-destructive/50 text-foreground",
              )}
            >
              {statusMessage.kind === "ok" ? (
                <CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <AlertCircle className="size-3.5 shrink-0 text-destructive" aria-hidden="true" />
              )}
              <span>{statusMessage.text}</span>
            </div>
          )}

          {renderActiveEditor()}
        </div>
      </div>

      {/* Mobile Glass Sections Drawer */}
      {mobileNavOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="CMS sections navigation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileNavOpen(false);
          }}
          className="fixed inset-0 z-[80] flex bg-background/55 backdrop-blur-md lg:hidden"
        >
          <div className="cms-glass-strong flex h-full w-[min(86vw,300px)] flex-col gap-3 overflow-y-auto p-3.5">
            <div className="flex items-center justify-between gap-2 border-b border-foreground/12 pb-2.5">
              <div>
                <p className="font-[family-name:var(--font-heading)] text-[1.05rem] uppercase leading-none text-foreground">
                  CMS Sections
                </p>
                <p className="mt-0.5 text-[0.65rem] text-muted-foreground">
                  Organized by page group
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close sections menu"
                className="flex size-8 items-center justify-center rounded-[var(--radius)] border border-foreground/14 bg-background/45 text-muted-foreground hover:text-foreground"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
            {renderNavGroups(true)}
          </div>
        </div>
      )}

      <CmsCommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        commands={commands}
        onNavigate={navigateTab}
      />
    </section>
  );
}
