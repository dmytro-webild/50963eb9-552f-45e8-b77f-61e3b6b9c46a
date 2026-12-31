import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  ChevronDown,
  Clock,
  Compass,
  Flame,
  Map as MapIcon,
  RotateCcw,
  Shield,
  Swords,
  Target,
  Trophy,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import MaskedLineReveal from "@/components/animation/MaskedLineReveal";
import { useKitMotion } from "@/components/kit/kitMotion";
import NickhoRollLabel from "@/components/kit/NickhoRollLabel";
import type { StateMigrationGuideContent } from "@/data/protocolContent";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

type StateMigrationGuideProps = {
  guide: StateMigrationGuideContent;
  ariaLabel?: string;
  className?: string;
};

function getArrivalIcon(title: string, category: string, index: number): LucideIcon {
  const key = `${title} ${category}`.toLowerCase();
  if (key.includes("shield") || key.includes("defense")) return Shield;
  if (key.includes("rank") || key.includes("leaderboard")) return Trophy;
  if (key.includes("arena") || key.includes("pvp")) return Swords;
  if (key.includes("duel") || key.includes("weekly")) return Flame;
  if (key.includes("preparedness") || key.includes("daily")) return Target;
  if (key.includes("bounty") || key.includes("mission")) return Compass;
  if (key.includes("trade") || key.includes("truck") || key.includes("logistics")) return Truck;
  const fallbacks: LucideIcon[] = [Shield, Trophy, Swords, Flame, Target, Compass, Truck];
  return fallbacks[index % fallbacks.length];
}

function isExternalHref(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

const StateMigrationGuide = ({
  guide,
  ariaLabel,
  className,
}: StateMigrationGuideProps) => {
  const id = useId();
  const reduce = useReducedMotion();
  const kit = useKitMotion();

  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [openFaqId, setOpenFaqId] = useState<string | null>(guide.faqItems[0]?.id ?? null);

  const checkedSet = new Set(checkedIds);
  const completedCount = guide.requirements.filter((req) => checkedSet.has(req.id)).length;
  const totalReqs = guide.requirements.length;
  const progressPct = totalReqs > 0 ? Math.round((completedCount / totalReqs) * 100) : 0;

  const toggleRequirement = (reqId: string) => {
    setCheckedIds((prev) =>
      prev.includes(reqId) ? prev.filter((item) => item !== reqId) : [...prev, reqId],
    );
  };

  const quickNav = [
    { href: `#${id}-phases`, label: `${guide.phasesLabel} ${guide.phasesTitle}` },
    { href: `#${id}-deadlines`, label: `${guide.deadlinesLabel} ${guide.deadlinesTitle}` },
    { href: `#${id}-requirements`, label: `${guide.requirementsLabel} Requirements` },
    { href: `#${id}-arrival`, label: `${guide.arrivalLabel} ${guide.arrivalTitle}` },
    { href: `#${id}-faq`, label: `${guide.faqLabel} FAQ` },
    { href: `#${id}-tiers`, label: `${guide.tierTableLabel} Tier Reference` },
  ];

  const cardMotion = (delay = 0) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.15 },
          transition: { duration: 0.45, delay, ease: kit.ease },
        };

  return (
    <section
      aria-label={ariaLabel ?? guide.title}
      data-surface="deep"
      className={cn(
        "relative overflow-x-clip bg-deep py-[var(--section-space)] text-deep-foreground",
        className,
      )}
    >
      <div className="mx-auto flex w-[var(--container)] flex-col gap-[clamp(3rem,6vw,5rem)]">
        {/* Section Hero Header */}
        <div className="flex flex-col gap-6 border-b border-foreground/15 pb-8 lg:pb-10">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-4">
              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-4 py-1.5 text-[length:var(--text-small)] uppercase tracking-[0.06em] text-accent">
                <MapIcon className="size-3.5 shrink-0" aria-hidden="true" />
                <span>{guide.eyebrow}</span>
              </div>
              <MaskedLineReveal
                tag="h2"
                text={guide.title}
                from="110%"
                duration={0.6}
                stagger={0.04}
                ease={[0.16, 1, 0.3, 1]}
                className="max-w-[16ch] text-balance text-[length:var(--text-h1)] leading-[1.03] [overflow-wrap:anywhere]"
              />
            </div>

            <p className="max-w-[40ch] text-pretty text-[length:var(--text-body)] leading-[1.58] text-muted-foreground">
              {guide.subtitle}
            </p>
          </div>

          {/* Quick section index strip */}
          <nav
            aria-label="State Migration Guide sections"
            className="-mx-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0"
          >
            <div className="flex w-max gap-2 sm:w-full sm:flex-wrap">
              {quickNav.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="inline-flex min-h-[38px] shrink-0 items-center whitespace-nowrap rounded-[var(--radius)] border border-foreground/15 bg-muted/40 px-3.5 text-[0.74rem] font-bold uppercase tracking-[0.05em] text-foreground/85 transition-colors duration-200 hover:border-accent/60 hover:bg-accent/10 hover:text-accent"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </nav>
        </div>

        {/* 01 THE THREE PHASES */}
        <div id={`${id}-phases`} className="scroll-mt-28 flex flex-col gap-6">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div className="flex items-baseline gap-3">
              <span className="font-[family-name:var(--font-heading)] text-[length:var(--text-h3)] leading-none text-accent tabular-nums">
                {guide.phasesLabel}
              </span>
              <h3 className="text-[length:var(--text-h2)] leading-[1.08]">{guide.phasesTitle}</h3>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-5">
            {guide.phases.map((phase, idx) => (
              <motion.article
                key={phase.id}
                {...cardMotion(idx * 0.06)}
                className="group relative flex flex-col justify-between gap-5 overflow-hidden rounded-[var(--radius-card)] border border-foreground/15 bg-muted/35 p-6 transition-colors duration-200 hover:border-accent/50"
              >
                <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-accent/70 via-accent/25 to-transparent" />
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex w-fit items-center rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-[0.72rem] font-bold uppercase tracking-[0.08em] text-accent">
                      {phase.phaseNumber}
                    </span>
                    <span className="font-[family-name:var(--font-heading)] text-[1.45rem] leading-none text-foreground/20 tabular-nums">
                      0{idx + 1}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-[family-name:var(--font-heading)] text-[length:var(--text-h3)] uppercase leading-[1.1] text-foreground">
                      {phase.title}
                    </h4>
                    {phase.subtitle && (
                      <p className="mt-1 text-[0.76rem] font-bold uppercase tracking-[0.06em] text-muted-foreground">
                        {phase.subtitle}
                      </p>
                    )}
                  </div>
                  <p className="text-pretty text-[length:var(--text-body)] leading-[1.58] text-muted-foreground">
                    {phase.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 border-t border-foreground/10 pt-3.5 text-[0.72rem] uppercase tracking-[0.06em] text-foreground/60">
                  <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
                  <span>
                    Stage {idx + 1} of {guide.phases.length}
                  </span>
                </div>
              </motion.article>
            ))}
          </div>
        </div>

        {/* 02 CRITICAL DEADLINES */}
        <div
          id={`${id}-deadlines`}
          className="scroll-mt-28 flex flex-col gap-6 border-t border-foreground/15 pt-[clamp(2.5rem,5vw,4rem)]"
        >
          <div className="flex items-baseline gap-3">
            <span className="font-[family-name:var(--font-heading)] text-[length:var(--text-h3)] leading-none text-accent tabular-nums">
              {guide.deadlinesLabel}
            </span>
            <h3 className="text-[length:var(--text-h2)] leading-[1.08]">{guide.deadlinesTitle}</h3>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
            {guide.deadlines.map((item, idx) => (
              <motion.article
                key={item.id}
                {...cardMotion(idx * 0.06)}
                className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-accent/30 bg-gradient-to-br from-muted/65 via-muted/35 to-background p-6 transition-colors duration-200 hover:border-accent/65"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[0.72rem] font-bold uppercase tracking-[0.08em] text-accent">
                    <Clock className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>{item.title}</span>
                  </span>
                </div>

                <div className="flex flex-wrap items-baseline gap-2.5 border-b border-foreground/12 pb-4">
                  <span className="font-[family-name:var(--font-heading)] text-[clamp(3rem,2.4rem+2.5vw,4.5rem)] leading-[0.9] text-accent tabular-nums">
                    {item.value}
                  </span>
                  <span className="font-[family-name:var(--font-heading)] text-[clamp(1.25rem,1.05rem+0.6vw,1.65rem)] uppercase leading-none text-foreground">
                    {item.unit}
                  </span>
                </div>

                <p className="text-pretty text-[length:var(--text-small)] leading-[1.55] text-muted-foreground">
                  {item.description}
                </p>
              </motion.article>
            ))}
          </div>
        </div>

        {/* 03 MIGRATION REQUIREMENTS */}
        <div
          id={`${id}-requirements`}
          className="scroll-mt-28 flex flex-col gap-6 border-t border-foreground/15 pt-[clamp(2.5rem,5vw,4rem)]"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-2">
              <div className="flex items-baseline gap-3">
                <span className="font-[family-name:var(--font-heading)] text-[length:var(--text-h3)] leading-none text-accent tabular-nums">
                  {guide.requirementsLabel}
                </span>
                <h3 className="text-[length:var(--text-h2)] leading-[1.08]">
                  {guide.requirementsTitle}
                </h3>
              </div>
              <p className="max-w-[52ch] text-pretty text-[length:var(--text-body)] leading-[1.5] text-muted-foreground">
                {guide.requirementsSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-3 rounded-[var(--radius)] border border-foreground/15 bg-muted/40 px-3.5 py-2">
                <div className="h-1.5 w-20 overflow-hidden rounded-full bg-foreground/15">
                  <div
                    className="h-full rounded-full bg-accent transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <span className="text-[0.74rem] font-bold uppercase tracking-[0.06em] text-foreground tabular-nums">
                  {completedCount}/{totalReqs} Ready
                </span>
              </div>
              {completedCount > 0 && (
                <button
                  type="button"
                  onClick={() => setCheckedIds([])}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[var(--radius)] border border-foreground/15 px-3 text-[0.7rem] font-bold uppercase tracking-[0.06em] text-muted-foreground transition-colors hover:border-foreground/35 hover:text-foreground"
                >
                  <RotateCcw className="size-3 shrink-0" aria-hidden="true" />
                  <span>Clear</span>
                </button>
              )}
            </div>
          </div>

          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
            {guide.requirements.map((req, idx) => {
              const checked = checkedSet.has(req.id);
              return (
                <motion.li key={req.id} {...cardMotion(idx * 0.04)}>
                  <button
                    type="button"
                    aria-pressed={checked}
                    onClick={() => toggleRequirement(req.id)}
                    className={cn(
                      "flex h-full w-full items-start gap-4 rounded-[var(--radius-card)] border p-4.5 text-left transition-colors duration-200 sm:p-5",
                      checked
                        ? "border-accent/60 bg-accent/10"
                        : "border-foreground/15 bg-muted/35 hover:border-accent/45",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-[var(--radius)] border transition-colors duration-200",
                        checked
                          ? "border-accent bg-accent text-accent-foreground"
                          : "border-foreground/30 bg-background/60 text-transparent",
                      )}
                    >
                      <Check className="size-3.5 stroke-[3]" />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <span
                        className={cn(
                          "font-[family-name:var(--font-heading)] text-[1.05rem] uppercase leading-[1.15] transition-colors",
                          checked ? "text-accent" : "text-foreground",
                        )}
                      >
                        {req.title}
                      </span>
                      <span className="text-pretty text-[length:var(--text-small)] leading-[1.52] text-muted-foreground">
                        {req.detail}
                      </span>
                    </span>
                  </button>
                </motion.li>
              );
            })}
          </ul>
        </div>

        {/* 04 AFTER ARRIVAL */}
        <div
          id={`${id}-arrival`}
          className="scroll-mt-28 flex flex-col gap-6 border-t border-foreground/15 pt-[clamp(2.5rem,5vw,4rem)]"
        >
          <div className="flex items-baseline gap-3">
            <span className="font-[family-name:var(--font-heading)] text-[length:var(--text-h3)] leading-none text-accent tabular-nums">
              {guide.arrivalLabel}
            </span>
            <h3 className="text-[length:var(--text-h2)] leading-[1.08]">{guide.arrivalTitle}</h3>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
            {guide.arrivalCards.map((card, idx) => {
              const Icon = getArrivalIcon(card.title, card.category, idx);
              const spanLead = idx === 0 && guide.arrivalCards.length === 7;
              return (
                <motion.article
                  key={card.id}
                  {...cardMotion(idx * 0.04)}
                  className={cn(
                    "flex flex-col gap-3.5 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/35 p-5 transition-colors duration-200 hover:border-accent/50",
                    spanLead && "border-accent/35 bg-gradient-to-br from-muted/65 to-muted/25 sm:col-span-2 lg:col-span-2",
                  )}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-[var(--radius)] border border-accent/35 bg-accent/10 text-accent">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <span className="text-[0.68rem] font-bold uppercase tracking-[0.08em] text-muted-foreground">
                      {card.category}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <h4 className="font-[family-name:var(--font-heading)] text-[1.15rem] uppercase leading-[1.12] text-foreground">
                      {card.title}
                    </h4>
                    <p className="text-pretty text-[length:var(--text-small)] leading-[1.54] text-muted-foreground">
                      {card.description}
                    </p>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>

        {/* 05 MIGRATION FAQ */}
        <div
          id={`${id}-faq`}
          className="scroll-mt-28 grid grid-cols-1 gap-8 border-t border-foreground/15 pt-[clamp(2.5rem,5vw,4rem)] lg:grid-cols-12 lg:gap-12"
        >
          <div className="flex flex-col gap-4 lg:col-span-4">
            <div className="flex items-baseline gap-3">
              <span className="font-[family-name:var(--font-heading)] text-[length:var(--text-h3)] leading-none text-accent tabular-nums">
                {guide.faqLabel}
              </span>
              <h3 className="text-[length:var(--text-h2)] leading-[1.08]">{guide.faqTitle}</h3>
            </div>
            <p className="text-pretty text-[length:var(--text-body)] leading-[1.55] text-muted-foreground">
              {guide.faqSubtitle}
            </p>
          </div>

          <div className="flex flex-col border-t border-foreground/15 lg:col-span-8 lg:border-t-0">
            {guide.faqItems.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div key={item.id} className="border-b border-foreground/15">
                  <h4>
                    <button
                      type="button"
                      id={`${id}-faq-q-${item.id}`}
                      aria-expanded={isOpen}
                      aria-controls={`${id}-faq-a-${item.id}`}
                      onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                      className="flex min-h-[60px] w-full items-center justify-between gap-4 py-5 text-left transition-colors duration-200 hover:text-accent"
                    >
                      <span className="font-[family-name:var(--font-heading)] text-[length:var(--text-h3)] uppercase leading-[1.15] [overflow-wrap:anywhere]">
                        {item.question}
                      </span>
                      <ChevronDown
                        aria-hidden="true"
                        className={cn(
                          "size-5 shrink-0 text-accent transition-transform duration-300",
                          isOpen && "rotate-180",
                        )}
                      />
                    </button>
                  </h4>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`${id}-faq-a-${item.id}`}
                        role="region"
                        aria-labelledby={`${id}-faq-q-${item.id}`}
                        initial={reduce ? { opacity: 1 } : { height: 0, opacity: 0 }}
                        animate={reduce ? { opacity: 1 } : { height: "auto", opacity: 1 }}
                        exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                        transition={{ duration: reduce ? 0.1 : 0.3, ease: kit.ease }}
                        className="overflow-hidden"
                      >
                        <p className="max-w-[60ch] pb-6 text-pretty text-[length:var(--text-body)] leading-[1.62] text-muted-foreground">
                          {item.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>

        {/* 06 HISTORICAL TIER REFERENCE */}
        <div
          id={`${id}-tiers`}
          className="scroll-mt-28 flex flex-col gap-6 border-t border-foreground/15 pt-[clamp(2.5rem,5vw,4rem)]"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-[family-name:var(--font-heading)] text-[length:var(--text-h3)] leading-none text-accent tabular-nums">
                  {guide.tierTableLabel}
                </span>
                <h3 className="text-[length:var(--text-h2)] leading-[1.08]">
                  {guide.tierTableTitle}
                </h3>
              </div>
            </div>
            <span className="inline-flex w-fit shrink-0 items-center rounded-full border border-accent/45 bg-accent/12 px-4 py-1.5 text-[0.76rem] font-bold uppercase tracking-[0.07em] text-accent">
              {guide.tierTableEraBadge}
            </span>
          </div>

          <div className="overflow-hidden rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[320px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-foreground/15 bg-muted/60">
                    <th
                      scope="col"
                      className="px-4 py-3.5 font-[family-name:var(--font-heading)] text-[0.82rem] uppercase tracking-[0.06em] text-muted-foreground sm:px-6"
                    >
                      {guide.tierTableColumns.tier}
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-3.5 font-[family-name:var(--font-heading)] text-[0.82rem] uppercase tracking-[0.06em] text-muted-foreground sm:px-6"
                    >
                      {guide.tierTableColumns.score}
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-3.5 text-right font-[family-name:var(--font-heading)] text-[0.82rem] uppercase tracking-[0.06em] text-muted-foreground sm:px-6"
                    >
                      {guide.tierTableColumns.passes}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {guide.tierRows.map((row) => (
                    <tr
                      key={row.id}
                      className={cn(
                        "border-b border-foreground/10 last:border-b-0 transition-colors",
                        row.highlighted ? "bg-accent/8" : "hover:bg-muted/45",
                      )}
                    >
                      <td className="px-4 py-4 sm:px-6">
                        <div className="flex flex-col gap-0.5">
                          <span
                            className={cn(
                              "font-[family-name:var(--font-heading)] text-[1.15rem] uppercase leading-[1.1]",
                              row.highlighted ? "text-accent" : "text-foreground",
                            )}
                          >
                            {row.tier}
                          </span>
                          {row.note && (
                            <span className="text-[0.74rem] text-muted-foreground">{row.note}</span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4 text-[length:var(--text-body)] text-foreground/90 tabular-nums sm:px-6">
                        {row.scoreRange}
                      </td>
                      <td className="px-4 py-4 text-right sm:px-6">
                        <span
                          className={cn(
                            "inline-flex min-w-[3.25rem] items-center justify-center rounded-[var(--radius)] border px-2.5 py-1 font-[family-name:var(--font-heading)] text-[1.1rem] leading-none tabular-nums",
                            row.highlighted
                              ? "border-accent/50 bg-accent/15 text-accent"
                              : "border-foreground/15 bg-background/55 text-foreground",
                          )}
                        >
                          {row.passes}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-3 rounded-[var(--radius)] border border-foreground/15 bg-muted/35 p-4 text-[length:var(--text-small)] leading-[1.52] text-muted-foreground lg:max-w-[66ch]">
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
              <p>{guide.tierTableDisclaimer}</p>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row lg:shrink-0">
              {guide.ctaPrimaryText && guide.ctaPrimaryHref && (
                <a
                  href={guide.ctaPrimaryHref}
                  target={isExternalHref(guide.ctaPrimaryHref) ? "_blank" : undefined}
                  rel={isExternalHref(guide.ctaPrimaryHref) ? "noopener noreferrer" : undefined}
                  className="btn-primary group min-h-[48px]"
                >
                  <NickhoRollLabel text={guide.ctaPrimaryText} />
                  {isExternalHref(guide.ctaPrimaryHref) && (
                    <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
                  )}
                </a>
              )}
              {guide.ctaSecondaryText && guide.ctaSecondaryHref && (
                <a
                  href={guide.ctaSecondaryHref}
                  target={isExternalHref(guide.ctaSecondaryHref) ? "_blank" : undefined}
                  rel={isExternalHref(guide.ctaSecondaryHref) ? "noopener noreferrer" : undefined}
                  className="btn-secondary group min-h-[48px]"
                >
                  <NickhoRollLabel text={guide.ctaSecondaryText} />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default StateMigrationGuide;
