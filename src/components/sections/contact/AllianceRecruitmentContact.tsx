import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { ArrowDownUp, ArrowUpRight, Shield, Trophy } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import MaskedLineReveal from "@/components/animation/MaskedLineReveal";
import { useKitMotion } from "@/components/kit/kitMotion";
import { AllianceEmblem } from "@/components/sections/testimonials/AllianceEmblem";
import {
  formatGlobalPower,
  formatGlobalPowerCompact,
  getAllianceMeta,
} from "@/components/sections/testimonials/allianceMeta";
import type { AllianceContact, RecruitmentStatus } from "@/data/protocolContent";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

type AllianceRecruitmentContactProps = {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  contacts: AllianceContact[];
  ariaLabel?: string;
  className?: string;
};

type FilterValue = "All" | "Featured" | RecruitmentStatus;
type SortMode = "power-desc" | "power-asc" | "name";

const STATUS_STYLE: Record<RecruitmentStatus, string> = {
  Open: "border-accent/50 bg-accent/15 text-accent",
  Selective: "border-foreground/30 bg-foreground/10 text-foreground",
  Pending: "border-foreground/20 bg-transparent text-muted-foreground",
};

const AllianceRecruitmentContact = ({
  eyebrow = "Alliance Directory",
  title = "Find Your Alliance in 778",
  subtitle = "Compare active State 778 alliances by global power, focus, and current recruitment status.",
  contacts,
  ariaLabel,
  className,
}: AllianceRecruitmentContactProps) => {
  const reduce = useReducedMotion();
  const kit = useKitMotion();
  const [filter, setFilter] = useState<FilterValue>("All");
  const [sortMode, setSortMode] = useState<SortMode>("power-desc");

  const alliances = useMemo(
    () => contacts.filter((c) => c.allianceCode.trim().toUpperCase() !== "OPEN"),
    [contacts],
  );

  const filterOptions: FilterValue[] = [
    "All",
    ...(alliances.some((c) => c.featured) ? (["Featured"] as FilterValue[]) : []),
    ...(["Open", "Selective", "Pending"] as RecruitmentStatus[]).filter((status) =>
      alliances.some((c) => c.status === status),
    ),
  ];

  const activeFilter = filterOptions.includes(filter) ? filter : "All";

  const { maxPower, totalPower, reportedPowerCount, openCount } = useMemo(() => {
    let max = 0;
    let total = 0;
    let reported = 0;
    let open = 0;
    for (const item of alliances) {
      const power = typeof item.globalPower === "number" && Number.isFinite(item.globalPower) && item.globalPower > 0 ? item.globalPower : 0;
      if (power > max) max = power;
      if (power > 0) reported += 1;
      total += power;
      if (item.status === "Open") open += 1;
    }
    return { maxPower: max, totalPower: total, reportedPowerCount: reported, openCount: open };
  }, [alliances]);

  const rankedPowerMap = useMemo(() => {
    const sorted = [...alliances].sort((a, b) => (b.globalPower ?? 0) - (a.globalPower ?? 0));
    const map = new Map<string, number>();
    sorted.forEach((item, idx) => map.set(item.id, idx + 1));
    return map;
  }, [alliances]);

  const visibleAlliances = useMemo(() => {
    const filtered = alliances.filter((item) => {
      if (activeFilter === "All") return true;
      if (activeFilter === "Featured") return item.featured;
      return item.status === activeFilter;
    });

    return filtered.sort((a, b) => {
      if (sortMode === "name") {
        return a.allianceCode.localeCompare(b.allianceCode);
      }
      const pa = typeof a.globalPower === "number" && Number.isFinite(a.globalPower) ? a.globalPower : -1;
      const pb = typeof b.globalPower === "number" && Number.isFinite(b.globalPower) ? b.globalPower : -1;
      return sortMode === "power-desc" ? pb - pa : pa - pb;
    });
  }, [alliances, activeFilter, sortMode]);

  const cycleSort = () => {
    setSortMode((prev) =>
      prev === "power-desc" ? "power-asc" : prev === "power-asc" ? "name" : "power-desc",
    );
  };

  const sortLabel =
    sortMode === "power-desc"
      ? "Power: High → Low"
      : sortMode === "power-asc"
        ? "Power: Low → High"
        : "Sort: A → Z";

  return (
    <section
      aria-label={ariaLabel ?? title}
      className={cn("relative overflow-x-clip bg-background py-[var(--section-space)] text-foreground", className)}
    >
      <div className="mx-auto flex w-[var(--container)] flex-col gap-[clamp(2rem,4vw,3.5rem)]">
        {/* Section Header */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-4">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-4 py-1.5 text-[length:var(--text-small)] uppercase tracking-[0.06em] text-accent">
              <Shield className="size-3.5 shrink-0" aria-hidden="true" />
              <span>{eyebrow}</span>
            </div>
            <MaskedLineReveal
              tag="h2"
              text={title}
              from="110%"
              duration={0.6}
              stagger={0.04}
              ease={[0.16, 1, 0.3, 1]}
              className="max-w-[18ch] text-balance text-[length:var(--text-h1)] leading-[1.06] [overflow-wrap:anywhere]"
            />
          </div>
          <p className="max-w-[34em] text-pretty text-[length:var(--text-body)] leading-[1.55] text-muted-foreground">
            {subtitle}
          </p>
        </div>

        {/* Summary Metrics Bar */}
        <div className="grid grid-cols-1 divide-y divide-foreground/12 border border-foreground/15 bg-muted/30 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="flex items-center justify-between gap-3 px-5 py-4 sm:flex-col sm:items-start sm:gap-1">
            <p className="text-[0.7rem] font-bold uppercase tracking-[0.08em] text-muted-foreground">
              Listed Alliances
            </p>
            <p className="font-[family-name:var(--font-heading)] text-[length:var(--text-h2)] uppercase leading-none tabular-nums text-foreground">
              {alliances.length}
            </p>
          </div>
          <div className="flex items-center justify-between gap-3 px-5 py-4 sm:flex-col sm:items-start sm:gap-1">
            <p className="text-[0.7rem] font-bold uppercase tracking-[0.08em] text-muted-foreground">
              Open Rosters
            </p>
            <p className="font-[family-name:var(--font-heading)] text-[length:var(--text-h2)] uppercase leading-none tabular-nums text-accent">
              {openCount}
            </p>
          </div>
          <div className="flex items-center justify-between gap-3 px-5 py-4 sm:flex-col sm:items-start sm:gap-1">
            <p className="text-[0.7rem] font-bold uppercase tracking-[0.08em] text-muted-foreground">
              {reportedPowerCount > 0 && reportedPowerCount < alliances.length
                ? `Reported Power (${reportedPowerCount}/${alliances.length})`
                : "Combined Global Power"}
            </p>
            <p className="font-[family-name:var(--font-heading)] text-[length:var(--text-h2)] uppercase leading-none tabular-nums text-foreground">
              {totalPower > 0 ? formatGlobalPowerCompact(totalPower) : "TBD"}
            </p>
          </div>
        </div>

        {/* Controls: Filter Pills + Sort */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter alliances">
            {filterOptions.map((option) => {
              const active = activeFilter === option;
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(option)}
                  className={cn(
                    "min-h-[42px] rounded-[var(--radius)] border px-4 text-[length:var(--text-small)] uppercase tracking-[0.04em] transition-colors duration-200",
                    active
                      ? "border-accent bg-accent font-bold text-accent-foreground"
                      : "border-foreground/15 bg-muted/30 text-foreground/80 hover:border-accent/50 hover:text-foreground",
                  )}
                >
                  {option}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={cycleSort}
            className="inline-flex min-h-[42px] w-fit items-center gap-2 rounded-[var(--radius)] border border-foreground/15 bg-muted/30 px-4 text-[length:var(--text-small)] uppercase tracking-[0.04em] text-foreground/85 transition-colors hover:border-accent/50 hover:text-accent"
          >
            <ArrowDownUp className="size-3.5 shrink-0 text-accent" aria-hidden="true" />
            <span>{sortLabel}</span>
          </button>
        </div>

        {/* Ranked Alliance Power List */}
        {visibleAlliances.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 rounded-[var(--radius-card)] border border-dashed border-foreground/25 bg-muted/20 px-6 py-12 text-center">
            <p className="font-[family-name:var(--font-heading)] text-[length:var(--text-h3)] uppercase leading-[1.1] text-foreground">
              No {activeFilter} Alliances Listed
            </p>
            <p className="max-w-[38ch] text-pretty text-[length:var(--text-small)] leading-[1.5] text-muted-foreground">
              No alliances currently match the &ldquo;{activeFilter}&rdquo; filter. View all State 778 alliances to compare global power.
            </p>
            <button
              type="button"
              onClick={() => setFilter("All")}
              className="btn-secondary min-h-[44px] px-5"
            >
              Show All Alliances
            </button>
          </div>
        ) : (
          <div className="overflow-hidden rounded-[var(--radius-card)] border border-foreground/15 bg-muted/20">
            {/* Desktop table header */}
            <div className="hidden grid-cols-[3.5rem_minmax(0,1.5fr)_minmax(0,1.25fr)_7.5rem_14.5rem] items-center gap-4 border-b border-foreground/15 bg-muted/50 px-6 py-3 text-[0.68rem] font-bold uppercase tracking-[0.09em] text-muted-foreground lg:grid">
              <span>Rank</span>
              <span>Alliance</span>
              <span>Focus</span>
              <span>Status</span>
              <span className="text-right">Global Power</span>
            </div>

            <ul className="divide-y divide-foreground/12">
              {visibleAlliances.map((alliance, index) => {
                const meta = getAllianceMeta(alliance.allianceCode);
                const rank = rankedPowerMap.get(alliance.id) ?? index + 1;
                const powerVal =
                  typeof alliance.globalPower === "number" &&
                  Number.isFinite(alliance.globalPower) &&
                  alliance.globalPower > 0
                    ? alliance.globalPower
                    : 0;
                const barPct = maxPower > 0 && powerVal > 0 ? Math.max(4, (powerVal / maxPower) * 100) : 0;
                const isTopRank = rank === 1 && powerVal > 0;

                return (
                  <motion.li
                    key={alliance.id}
                    initial={reduce ? false : { opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "0px 0px -6% 0px" }}
                    transition={{ duration: 0.45, ease: kit.ease, delay: Math.min(index, 5) * 0.04 }}
                    className={cn(
                      "relative grid grid-cols-1 gap-4 px-5 py-5 transition-colors hover:bg-muted/40 lg:grid-cols-[3.5rem_minmax(0,1.5fr)_minmax(0,1.25fr)_7.5rem_14.5rem] lg:items-center lg:gap-4 lg:px-6",
                      alliance.featured && "bg-accent/[0.03]",
                    )}
                  >
                    {isTopRank && (
                      <div
                        aria-hidden="true"
                        className="absolute inset-y-0 left-0 w-[3px] bg-accent"
                      />
                    )}

                    {/* Rank + Emblem + Name (paired on mobile) */}
                    <div className="flex items-center justify-between gap-3 lg:contents">
                      <div className="flex items-center gap-3">
                        <span
                          className={cn(
                            "inline-flex min-w-[3.5rem] w-auto shrink-0 items-center gap-1 font-[family-name:var(--font-heading)] text-[1.15rem] leading-none tabular-nums",
                            isTopRank ? "text-accent" : "text-muted-foreground",
                          )}
                        >
                          {isTopRank && <Trophy className="size-3.5 shrink-0" aria-hidden="true" />}
                          <span>#{String(rank).padStart(2, "0")}</span>
                        </span>

                        <div className="flex min-w-0 items-center gap-3 lg:hidden">
                          <span
                            className={cn(
                              "flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius)] border",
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
                          </span>
                          <div className="min-w-0">
                            <p className="font-[family-name:var(--font-heading)] text-[0.8rem] uppercase tracking-[0.08em] text-accent">
                              {alliance.allianceCode}
                            </p>
                            <h3 className="truncate text-[1.05rem] leading-[1.15] text-foreground">
                              {alliance.allianceName}
                            </h3>
                          </div>
                        </div>
                      </div>

                      <span
                        className={cn(
                          "shrink-0 rounded-full border px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-[0.06em] lg:hidden",
                          STATUS_STYLE[alliance.status],
                        )}
                      >
                        {alliance.status}
                      </span>
                    </div>

                    {/* Desktop Alliance Column */}
                    <div className="hidden min-w-0 items-center gap-3.5 lg:flex">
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
                        <div className="flex items-center gap-2">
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

                    {/* Focus + Notes */}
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

                    {/* Desktop Status */}
                    <div className="hidden lg:flex">
                      <span
                        className={cn(
                          "shrink-0 rounded-full border px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-[0.06em]",
                          STATUS_STYLE[alliance.status],
                        )}
                      >
                        {alliance.status}
                      </span>
                    </div>

                    {/* Global Power */}
                    <div className="flex flex-col gap-1.5 border-t border-foreground/10 pt-3 lg:items-end lg:border-t-0 lg:pt-0">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 lg:flex-col lg:flex-nowrap lg:items-end lg:gap-0.5">
                        <span className="text-[0.68rem] font-bold uppercase tracking-[0.08em] text-muted-foreground lg:hidden">
                          Global Power
                        </span>
                        <div className="flex flex-wrap items-baseline justify-end gap-x-2 gap-y-0.5">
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
                          transition={{ duration: 0.7, ease: kit.ease, delay: 0.1 + Math.min(index, 5) * 0.04 }}
                          className={cn("h-full rounded-full", isTopRank ? "bg-accent" : "bg-foreground/45")}
                        />
                      </div>
                    </div>
                  </motion.li>
                );
              })}
            </ul>
          </div>
        )}

        <div className="flex flex-col gap-3 border-t border-foreground/10 pt-5 text-[length:var(--text-small)] leading-[1.5] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            {reportedPowerCount < alliances.length
              ? "Confirmed global power values are shown above; remaining alliances display TBD until updated in Alliance Management."
              : "Global power values reflect the current State 778 alliance roster and can be updated anytime in Alliance Management."}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              to="/alliances"
              className="btn-primary min-h-[40px] px-4 text-[0.76rem]"
            >
              <span>Manage All Alliances</span>
              <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
            </Link>
            <a
              href="#testimonials-alliances"
              className="w-fit font-bold uppercase tracking-[0.06em] text-accent underline underline-offset-4 hover:opacity-80"
            >
              Quick Edit
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AllianceRecruitmentContact;
