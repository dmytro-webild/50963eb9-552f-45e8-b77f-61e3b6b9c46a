import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowDownUp,
  ArrowLeft,
  ArrowUpRight,
  Lock,
  Search,
  Shield,
  Trophy,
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
import { cn, FIELD_CLASS } from "@/components/cms/cmsStyles";

type StatusFilter = "All" | "Featured" | RecruitmentStatus;
type SortMode = "rank" | "power-asc" | "name";

const STATUS_BADGE: Record<RecruitmentStatus, string> = {
  Open: "border-accent/50 bg-accent/15 text-accent",
  Selective: "border-foreground/30 bg-foreground/10 text-foreground",
  Pending: "border-foreground/20 bg-transparent text-muted-foreground",
};

function getNumericPower(alliance: AllianceContact): number {
  return typeof alliance.globalPower === "number" &&
    Number.isFinite(alliance.globalPower) &&
    alliance.globalPower > 0
    ? alliance.globalPower
    : 0;
}

export default function AlliancesPage() {
  const { content } = useProtocolContent();
  const reduce = useReducedMotion();
  const kit = useKitMotion();

  const alliances = useMemo(
    () =>
      content.allianceContacts.filter(
        (c) => c.allianceCode.trim().toUpperCase() !== "OPEN",
      ),
    [content.allianceContacts],
  );

  const [publicFilter, setPublicFilter] = useState<StatusFilter>("All");
  const [search, setSearch] = useState("");
  const [sortMode, setSortMode] = useState<SortMode>("rank");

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

    for (const item of rankedAlliances) {
      const p = getNumericPower(item);
      if (p > 0) {
        totalPower += p;
        reportedCount += 1;
        if (p > maxPower) maxPower = p;
      }
      if (item.status === "Open") openCount += 1;
      if (item.status === "Selective") selectiveCount += 1;
    }

    return {
      totalCount: rankedAlliances.length,
      totalPower,
      maxPower,
      reportedCount,
      openCount,
      selectiveCount,
      topAlliance: rankedAlliances[0] ?? null,
    };
  }, [rankedAlliances]);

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
    const q = search.trim().toLowerCase();
    const filtered = rankedAlliances.filter((item) => {
      if (activePublicFilter === "Featured" && !item.featured) return false;
      if (
        activePublicFilter !== "All" &&
        activePublicFilter !== "Featured" &&
        item.status !== activePublicFilter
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
  }, [rankedAlliances, activePublicFilter, search, sortMode]);

  const podiumAlliances = useMemo(() => rankedAlliances.slice(0, 3), [rankedAlliances]);

  const cycleSort = () => {
    setSortMode((prev) =>
      prev === "rank" ? "power-asc" : prev === "power-asc" ? "name" : "rank",
    );
  };

  const sortLabel =
    sortMode === "rank"
      ? "Power: High → Low"
      : sortMode === "power-asc"
        ? "Power: Low → High"
        : "Tag: A → Z";

  return (
    <div className="min-h-[100svh] bg-background text-foreground">
      {/* Page Hero & KPI Overview */}
      <section
        id="alliance-rankings-header"
        data-section="alliance-rankings-header"
        aria-label="Operation 778 Alliance Rankings"
        className="relative overflow-x-clip border-b border-foreground/12 pb-12 pt-[calc(clamp(1.25rem,2.1vw,1.875rem)+5.5rem)]"
      >
        <div className="mx-auto flex w-[var(--container)] flex-col gap-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link to="/" className="btn-secondary min-h-[40px] px-3.5 text-[0.76rem]">
              <ArrowLeft className="size-4 shrink-0" aria-hidden="true" />
              <span>Back to Home</span>
            </Link>

            <Link
              to="/admin?tab=recruitment"
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-foreground/15 bg-muted/40 px-3 py-1 text-[0.68rem] font-bold uppercase tracking-[0.06em] text-muted-foreground transition-colors hover:border-accent/50 hover:text-accent"
            >
              <Lock className="size-3 shrink-0" aria-hidden="true" />
              <span>Admin CMS</span>
            </Link>
          </div>

          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-4">
              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-4 py-1.5 text-[length:var(--text-small)] uppercase tracking-[0.06em] text-accent">
                <Shield className="size-3.5 shrink-0" aria-hidden="true" />
                <span>Operation 778 · Public Standings</span>
              </div>
              <MaskedLineReveal
                tag="h1"
                text="Alliance Rankings"
                from="110%"
                duration={0.6}
                stagger={0.04}
                ease={[0.16, 1, 0.3, 1]}
                className="text-[clamp(2.25rem,1.6rem+2.5vw,3.5rem)] leading-[1.04]"
              />
            </div>

            <p className="max-w-[44ch] text-pretty text-[length:var(--text-body)] leading-[1.55] text-muted-foreground">
              Official public power rankings across State 778. Every alliance is ordered automatically from highest to lowest reported global power and synced live from the Content Studio.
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
              <span className="text-[0.72rem] text-muted-foreground">
                Verified roster entries
              </span>
            </div>

            <div className="flex flex-col gap-1 border-t border-foreground/12 px-5 py-4 sm:border-l sm:border-t-0">
              <span className="text-[0.68rem] font-bold uppercase tracking-[0.08em] text-muted-foreground">
                #01 Top Alliance
              </span>
              <span className="truncate font-[family-name:var(--font-heading)] text-[length:var(--text-h2)] uppercase leading-none text-foreground">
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
                  : "Pending updates"}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Public Leaderboard Section */}
      <section
        id="public-ranking"
        data-section="public-ranking"
        aria-label="Public State 778 Alliance Rankings"
        className="relative overflow-x-clip bg-muted/20 py-[var(--section-space)] text-foreground"
      >
        <div className="mx-auto flex w-[var(--container)] flex-col gap-[clamp(2rem,4vw,3.5rem)]">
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
                          <h2 className="truncate text-[length:var(--text-h3)] leading-[1.1] text-foreground">
                            {alliance.allianceCode}
                          </h2>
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

          {/* Read-only Filter, Search & Sort Controls */}
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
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

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative sm:w-56">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search tag or name..."
                  aria-label="Search alliances"
                  className={cn(FIELD_CLASS, "pl-9")}
                />
              </div>
              <button
                type="button"
                onClick={cycleSort}
                className="btn-secondary min-h-[38px] shrink-0 px-3.5 text-[0.72rem]"
              >
                <ArrowDownUp className="size-3.5 shrink-0" aria-hidden="true" />
                <span>{sortLabel}</span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 text-[length:var(--text-small)] text-muted-foreground tabular-nums">
            <span>
              Showing {publicRows.length} of {stats.totalCount} alliances
            </span>
          </div>

          {/* Complete Public Leaderboard */}
          {publicRows.length === 0 ? (
            <div className="rounded-[var(--radius-card)] border border-foreground/15 bg-background/60 px-6 py-12 text-center text-[length:var(--text-small)] text-muted-foreground">
              No alliances match your current search or filter.
            </div>
          ) : (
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
          )}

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
