import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  CheckCircle2,
  Clock,
  MessageSquareQuote,
  Pencil,
  Sparkles,
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import MaskedLineReveal from "@/components/animation/MaskedLineReveal";
import { useKitMotion } from "@/components/kit/kitMotion";
import {
  AllianceEmblem,
  PlayerAvatar,
} from "@/components/sections/testimonials/AllianceEmblem";
import { getAllianceMeta } from "@/components/sections/testimonials/allianceMeta";
import type {
  PlayerCardVariant,
  PlayerStory,
} from "@/data/protocolContent";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

type PlayerStoriesProps = {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  stories: PlayerStory[];
  ariaLabel?: string;
  className?: string;
};

const CARD_VARIANTS: PlayerCardVariant[] = ["monolith", "editorial", "signal", "dossier"];

function isPendingApproval(story: PlayerStory): boolean {
  if (story.approvalStatus === "approved") return false;
  if (story.approvalStatus === "pending") return true;
  return story.isPlaceholder;
}

function getEffectiveVariant(story: PlayerStory, index: number): PlayerCardVariant {
  if (story.cardVariant && CARD_VARIANTS.includes(story.cardVariant)) {
    return story.cardVariant;
  }
  if (story.featured) return "monolith";
  return CARD_VARIANTS[(index % (CARD_VARIANTS.length - 1)) + 1];
}

function ApprovalBadge({ pending, compact = false }: { pending: boolean; compact?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border uppercase tracking-[0.06em]",
        compact ? "px-2 py-0.5 text-[0.65rem]" : "px-2.5 py-1 text-[0.68rem]",
        pending
          ? "border-foreground/25 bg-background/70 text-muted-foreground"
          : "border-accent/50 bg-accent/15 text-accent",
      )}
    >
      {pending ? (
        <Clock className="size-3 shrink-0" aria-hidden="true" />
      ) : (
        <CheckCircle2 className="size-3 shrink-0" aria-hidden="true" />
      )}
      <span>{pending ? "Draft · Pending Approval" : "Approved"}</span>
    </span>
  );
}

function EditCardTrigger({
  nickname,
  onClick,
}: {
  nickname: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Edit testimonial for ${nickname}`}
      className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-[var(--radius)] border border-accent/45 bg-accent/10 px-2.5 text-[0.7rem] font-bold uppercase tracking-[0.06em] text-accent transition-colors hover:bg-accent hover:text-accent-foreground"
    >
      <Pencil className="size-3.5 shrink-0" aria-hidden="true" />
      <span>Edit</span>
    </button>
  );
}

function TestimonialCard({
  story,
  index,
  editMode,
  onEdit,
  totalVisible,
}: {
  story: PlayerStory;
  index: number;
  editMode: boolean;
  onEdit: (story: PlayerStory) => void;
  totalVisible: number;
}) {
  const reduce = useReducedMotion();
  const kit = useKitMotion();
  const meta = getAllianceMeta(story.destinationAlliance, story.allianceName);
  const pending = isPendingApproval(story);
  const variant = getEffectiveVariant(story, index);
  const canSpanTwo = variant === "monolith" && totalVisible >= 2;

  const baseMotion = {
    initial: reduce ? false : { opacity: 0, y: kit.distance },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "0px 0px -8% 0px" },
    transition: { duration: 0.6, ease: kit.ease, delay: (index % 3) * 0.06 },
  };

  if (variant === "monolith") {
    return (
      <motion.li
        layout={!reduce}
        {...baseMotion}
        className={cn(
          "group relative flex min-w-0 flex-col justify-between gap-6 overflow-hidden rounded-[var(--radius-card)] border bg-gradient-to-br from-muted/80 via-background to-muted/40 p-6 sm:p-8",
          pending ? "border-foreground/20" : "border-accent/45",
          canSpanTwo && "md:col-span-2 lg:col-span-2",
        )}
      >
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-accent to-transparent",
            pending ? "opacity-60" : "opacity-100",
          )}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-6 -right-3 select-none font-[family-name:var(--font-heading)] text-[clamp(4.5rem,10vw,8.5rem)] uppercase leading-none text-foreground/[0.045]"
        >
          {meta.code}
        </span>

        <div className="relative flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {story.theme && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/35 bg-accent/10 px-2.5 py-1 text-[0.68rem] uppercase tracking-[0.07em] text-accent">
                <Sparkles className="size-3 shrink-0" aria-hidden="true" />
                <span>{story.theme}</span>
              </span>
            )}
            <ApprovalBadge pending={pending} />
          </div>
          {editMode && <EditCardTrigger nickname={story.playerNickname} onClick={() => onEdit(story)} />}
        </div>

        <blockquote className="relative max-w-[44ch] text-pretty font-sans text-[1.1rem] leading-[1.6] text-foreground/95 sm:text-[1.25rem]">
          {pending ? story.testimonial : `“${story.testimonial}”`}
        </blockquote>

        <div className="relative flex flex-wrap items-center justify-between gap-4 border-t border-foreground/12 pt-5">
          <div className="flex min-w-0 items-center gap-4">
            <PlayerAvatar
              nickname={story.playerNickname}
              allianceCode={story.destinationAlliance}
              imageSrc={story.imageSrc}
              imageAlt={story.imageAlt}
              size="lg"
            />
            <div className="min-w-0">
              <p className="truncate font-[family-name:var(--font-heading)] text-[length:var(--text-h2)] uppercase leading-[1.05] text-foreground">
                {story.playerNickname}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[length:var(--text-small)] text-muted-foreground">
                <span className={cn("inline-flex items-center gap-1.5 font-bold", meta.accentClass)}>
                  <AllianceEmblem code={story.destinationAlliance} className="size-4" />
                  <span>{meta.label}</span>
                </span>
                {story.originState && (
                  <>
                    <span aria-hidden="true" className="text-foreground/25">
                      ·
                    </span>
                    <span>{story.originState}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div
            className={cn(
              "hidden items-center gap-2 rounded-[var(--radius)] border px-3 py-2 sm:inline-flex",
              meta.borderClass,
              meta.surfaceClass,
            )}
          >
            <AllianceEmblem code={story.destinationAlliance} className={cn("size-6", meta.accentClass)} />
            <div className="leading-none">
              <p className="text-[0.65rem] uppercase tracking-[0.08em] text-muted-foreground">Alliance</p>
              <p className="mt-1 font-[family-name:var(--font-heading)] text-[0.95rem] uppercase text-foreground">
                {meta.code}
              </p>
            </div>
          </div>
        </div>
      </motion.li>
    );
  }

  if (variant === "editorial") {
    return (
      <motion.li
        layout={!reduce}
        {...baseMotion}
        className={cn(
          "relative flex min-w-0 flex-col justify-between gap-5 overflow-hidden rounded-[var(--radius-card)] border border-foreground/15 bg-background/80 p-6 pl-7 sm:p-7 sm:pl-8",
          pending && "border-dashed border-foreground/25",
        )}
      >
        <div
          aria-hidden="true"
          className={cn(
            "absolute inset-y-6 left-0 w-[3px]",
            pending ? "bg-foreground/30" : "bg-accent",
          )}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-5 top-4 select-none font-[family-name:var(--font-heading)] text-[3.5rem] leading-none text-foreground/[0.06]"
        >
          “
        </span>

        <div className="relative flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[0.7rem] font-bold uppercase tracking-[0.1em] text-accent">
              {story.theme ?? "Community Voice"}
            </p>
            {editMode && <EditCardTrigger nickname={story.playerNickname} onClick={() => onEdit(story)} />}
          </div>
          <ApprovalBadge pending={pending} compact />
        </div>

        <blockquote className="relative text-pretty text-[length:var(--text-body)] leading-[1.65] text-foreground/90">
          {pending ? story.testimonial : `“${story.testimonial}”`}
        </blockquote>

        <div className="relative flex items-center justify-between gap-3 border-t border-foreground/10 pt-4">
          <div className="flex min-w-0 items-center gap-3">
            <PlayerAvatar
              nickname={story.playerNickname}
              allianceCode={story.destinationAlliance}
              imageSrc={story.imageSrc}
              imageAlt={story.imageAlt}
              size="md"
            />
            <div className="min-w-0">
              <p className="truncate font-[family-name:var(--font-heading)] text-[length:var(--text-h3)] uppercase leading-[1.08] text-foreground">
                {story.playerNickname}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-[length:var(--text-small)] text-muted-foreground">
                <span className={cn("font-bold", meta.accentClass)}>{meta.label}</span>
                {story.originState && <span>· {story.originState}</span>}
              </p>
            </div>
          </div>
        </div>
      </motion.li>
    );
  }

  if (variant === "signal") {
    return (
      <motion.li
        layout={!reduce}
        {...baseMotion}
        className={cn(
          "relative flex min-w-0 flex-col justify-between gap-5 overflow-hidden rounded-[var(--radius-card)] border bg-muted/55 p-6",
          pending ? "border-foreground/18" : "border-accent/40",
        )}
      >
        <div className="flex items-center justify-between gap-3 border-b border-foreground/10 pb-4">
          <div className="flex min-w-0 items-center gap-3">
            <PlayerAvatar
              nickname={story.playerNickname}
              allianceCode={story.destinationAlliance}
              imageSrc={story.imageSrc}
              imageAlt={story.imageAlt}
              size="sm"
            />
            <div className="min-w-0">
              <p className="truncate font-[family-name:var(--font-heading)] text-[1.2rem] uppercase leading-[1.1] text-foreground">
                {story.playerNickname}
              </p>
              <div className="mt-0.5 flex items-center gap-1.5 text-[0.72rem] uppercase tracking-[0.06em]">
                <span className={cn("inline-flex items-center gap-1 font-bold", meta.accentClass)}>
                  <AllianceEmblem code={story.destinationAlliance} className="size-3.5" />
                  <span>{meta.label}</span>
                </span>
                {story.originState && <span className="text-muted-foreground">· {story.originState}</span>}
              </div>
            </div>
          </div>
          {editMode ? (
            <EditCardTrigger nickname={story.playerNickname} onClick={() => onEdit(story)} />
          ) : (
            <span
              aria-hidden="true"
              className={cn(
                "size-2 shrink-0 rounded-full",
                pending ? "bg-foreground/35" : "bg-accent",
              )}
            />
          )}
        </div>

        <blockquote className="text-pretty text-[length:var(--text-body)] leading-[1.6] text-foreground/90">
          {pending ? story.testimonial : `“${story.testimonial}”`}
        </blockquote>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-foreground/10 pt-3.5">
          <span className="text-[0.68rem] uppercase tracking-[0.08em] text-muted-foreground">
            {story.theme ?? "State 778"}
          </span>
          <ApprovalBadge pending={pending} compact />
        </div>
      </motion.li>
    );
  }

  // "dossier" variant — framed metallic card with corner registration ticks
  return (
    <motion.li
      layout={!reduce}
      {...baseMotion}
      className={cn(
        "relative flex min-w-0 flex-col justify-between gap-5 rounded-[var(--radius-card)] border bg-gradient-to-b from-muted/40 to-background p-6",
        pending ? "border-foreground/22" : "border-accent/45",
      )}
    >
      {/* Corner ticks */}
      <span aria-hidden="true" className="pointer-events-none absolute left-2 top-2 size-2.5 border-l border-t border-accent/60" />
      <span aria-hidden="true" className="pointer-events-none absolute right-2 top-2 size-2.5 border-r border-t border-accent/60" />
      <span aria-hidden="true" className="pointer-events-none absolute bottom-2 left-2 size-2.5 border-b border-l border-accent/60" />
      <span aria-hidden="true" className="pointer-events-none absolute bottom-2 right-2 size-2.5 border-b border-r border-accent/60" />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-[var(--radius)] border px-2.5 py-1 text-[0.7rem] font-bold uppercase tracking-[0.08em]",
            meta.borderClass,
            meta.surfaceClass,
            meta.accentClass,
          )}
        >
          <AllianceEmblem code={story.destinationAlliance} className="size-3.5" />
          <span>{meta.label}</span>
        </span>
        {editMode ? (
          <EditCardTrigger nickname={story.playerNickname} onClick={() => onEdit(story)} />
        ) : (
          <span className="text-[0.68rem] uppercase tracking-[0.08em] text-muted-foreground">
            {story.theme ?? "Member Profile"}
          </span>
        )}
      </div>

      <blockquote className="rounded-[var(--radius)] border border-foreground/10 bg-muted/35 p-4 text-pretty text-[length:var(--text-body)] leading-[1.58] text-foreground/90">
        {pending ? story.testimonial : `“${story.testimonial}”`}
      </blockquote>

      <div className="flex flex-col gap-3">
        <div className="flex min-w-0 items-center gap-3.5">
          <PlayerAvatar
            nickname={story.playerNickname}
            allianceCode={story.destinationAlliance}
            imageSrc={story.imageSrc}
            imageAlt={story.imageAlt}
            size="md"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate font-[family-name:var(--font-heading)] text-[length:var(--text-h3)] uppercase leading-[1.08] text-foreground">
              {story.playerNickname}
            </p>
            {story.originState ? (
              <p className="mt-0.5 text-[length:var(--text-small)] text-muted-foreground">{story.originState}</p>
            ) : (
              <p className="mt-0.5 text-[0.72rem] uppercase tracking-[0.06em] text-muted-foreground">
                State 778 Roster
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-foreground/10 pt-3">
          <span className="text-[0.68rem] uppercase tracking-[0.07em] text-muted-foreground">
            {story.theme ?? "Community"}
          </span>
          <ApprovalBadge pending={pending} compact />
        </div>
      </div>
    </motion.li>
  );
}

const PlayerStories = ({
  eyebrow = "WHAT OUR PLAYERS SAY ABOUT STATE 778",
  title = "11 ALLIANCES. ONE COMMUNITY. REAL PEOPLE.",
  subtitle = "Voices from across State 778—players sharing what keeps their alliances active, organized, and worth logging in for.",
  stories,
  ariaLabel,
  className,
}: PlayerStoriesProps) => {
  const [selectedAlliance, setSelectedAlliance] = useState<string>("All");

  const allianceCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const story of stories) {
      const code = story.destinationAlliance.trim() || "778";
      counts.set(code, (counts.get(code) ?? 0) + 1);
    }
    return Array.from(counts.entries());
  }, [stories]);

  const activeAlliance =
    selectedAlliance === "All" || allianceCounts.some(([code]) => code === selectedAlliance)
      ? selectedAlliance
      : "All";

  const visibleStories = useMemo(() => {
    if (activeAlliance === "All") return stories;
    return stories.filter((story) => (story.destinationAlliance.trim() || "778") === activeAlliance);
  }, [stories, activeAlliance]);

  if (stories.length === 0) return null;

  return (
    <section
      aria-label={ariaLabel ?? eyebrow}
      className={cn("relative overflow-x-clip bg-background py-[var(--section-space)] text-foreground", className)}
    >
      <div className="mx-auto flex w-[var(--container)] flex-col gap-[clamp(2rem,4vw,3.5rem)]">
        {/* Header */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end lg:gap-8">
          <div className="flex flex-col gap-4 lg:col-span-7">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-4 py-1.5 text-[length:var(--text-small)] uppercase tracking-[0.06em] text-accent">
              <MessageSquareQuote className="size-3.5 shrink-0" aria-hidden="true" />
              <span>{eyebrow}</span>
            </div>
            <MaskedLineReveal
              tag="h2"
              text={title}
              from="110%"
              duration={0.6}
              stagger={0.04}
              ease={[0.16, 1, 0.3, 1]}
              className="max-w-[16ch] text-balance text-[length:var(--text-h1)] leading-[1.04] [overflow-wrap:anywhere]"
            />
          </div>

          <div className="flex flex-col gap-5 lg:col-span-5">
            <p className="max-w-[38ch] text-pretty text-[length:var(--text-body)] leading-[1.55] text-muted-foreground">
              {subtitle}
            </p>
          </div>
        </div>

        {/* Alliance Filter Tabs (mobile horizontal swipe) */}
        <div className="-mx-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
          <div role="tablist" aria-label="Filter testimonials by alliance" className="flex w-max gap-2 sm:w-full sm:flex-wrap">
            <button
              type="button"
              role="tab"
              aria-selected={activeAlliance === "All"}
              onClick={() => setSelectedAlliance("All")}
              className={cn(
                "inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-[var(--radius)] border px-4 font-[family-name:var(--font-heading)] text-[length:var(--text-small)] uppercase leading-none tracking-[0.04em] transition-colors",
                activeAlliance === "All"
                  ? "border-accent bg-accent text-accent-foreground"
                  : "border-foreground/15 bg-muted/35 text-foreground/85 hover:border-accent/50",
              )}
            >
              <span>All Voices</span>
              <span className="font-sans text-[0.72rem] font-bold tabular-nums opacity-80">
                {stories.length}
              </span>
            </button>

            {allianceCounts.map(([code, count]) => {
              const active = activeAlliance === code;
              const meta = getAllianceMeta(code);
              return (
                <button
                  key={code}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedAlliance(code)}
                  className={cn(
                    "inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-[var(--radius)] border px-4 font-[family-name:var(--font-heading)] text-[length:var(--text-small)] uppercase leading-none tracking-[0.04em] transition-colors",
                    active
                      ? "border-accent bg-accent text-accent-foreground"
                      : "border-foreground/15 bg-muted/35 text-foreground/85 hover:border-accent/50",
                  )}
                >
                  <AllianceEmblem
                    code={code}
                    className={cn("size-4", active ? "text-accent-foreground" : meta.accentClass)}
                  />
                  <span>{code}</span>
                  <span className="font-sans text-[0.72rem] font-bold tabular-nums opacity-80">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Asymmetric Editorial Bento Grid */}
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5 lg:grid-cols-3 lg:gap-6">
          {visibleStories.map((story, index) => (
            <TestimonialCard
              key={story.id}
              story={story}
              index={index}
              editMode={false}
              onEdit={() => {}}
              totalVisible={visibleStories.length}
            />
          ))}
        </ul>
      </div>
    </section>
  );
};

export default PlayerStories;
