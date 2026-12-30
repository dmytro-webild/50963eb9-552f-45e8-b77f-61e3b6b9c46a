import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  CheckCircle2,
  Clock,
  ImagePlus,
  MessageSquareQuote,
  Pencil,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import MaskedLineReveal from "@/components/animation/MaskedLineReveal";
import { useKitMotion } from "@/components/kit/kitMotion";
import NickhoRollLabel from "@/components/kit/NickhoRollLabel";
import { useProtocolContent } from "@/context/useProtocolContent";
import {
  AllianceEmblem,
  PlayerAvatar,
} from "@/components/sections/testimonials/AllianceEmblem";
import { getAllianceMeta } from "@/components/sections/testimonials/allianceMeta";
import { readPortraitFile } from "@/utils/portraitUpload";
import type {
  PlayerApprovalStatus,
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

const THEME_SUGGESTIONS = [
  "Alliance Leadership",
  "Community Atmosphere",
  "Competitive Spirit",
  "Friendship",
  "Shared Achievements",
  "Teamwork",
];

const FIELD_CLASS =
  "w-full min-w-0 min-h-[44px] rounded-[var(--radius)] border border-foreground/15 bg-background/80 px-3.5 py-2.5 text-[length:var(--text-small)] leading-[1.4] text-foreground placeholder:text-muted-foreground/70 outline-none transition-colors focus:border-accent";

const LABEL_CLASS = "text-[0.72rem] font-bold uppercase tracking-[0.06em] text-muted-foreground";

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

function QuickEditModal({
  story,
  onClose,
  onSave,
  onDelete,
}: {
  story: PlayerStory;
  onClose: () => void;
  onSave: (updated: PlayerStory) => void;
  onDelete: (id: string) => void;
}) {
  const [draft, setDraft] = useState<PlayerStory>(() => ({
    ...story,
    approvalStatus: isPendingApproval(story) ? "pending" : "approved",
    cardVariant: story.cardVariant ?? "editorial",
  }));
  const [uploadError, setUploadError] = useState<string>("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handlePortraitChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploadError("");
    try {
      const dataUrl = await readPortraitFile(file);
      setDraft((prev) => ({
        ...prev,
        imageSrc: dataUrl,
        imageAlt: prev.imageAlt || `${prev.playerNickname} portrait`,
      }));
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Could not load portrait image.");
    }
  };

  const setApproval = (status: PlayerApprovalStatus) => {
    setDraft((prev) => ({
      ...prev,
      approvalStatus: status,
      isPlaceholder: status === "pending",
    }));
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[80] flex items-end justify-center bg-background/80 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Edit testimonial for ${draft.playerNickname}`}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 16 }}
        className="flex max-h-[92svh] w-full max-w-[38rem] flex-col overflow-hidden rounded-t-[var(--radius-card)] border border-foreground/20 bg-muted shadow-2xl sm:rounded-[var(--radius-card)]"
      >
        <div className="flex items-center justify-between gap-4 border-b border-foreground/15 px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <p className="text-[0.7rem] uppercase tracking-[0.08em] text-accent">Edit Testimonial</p>
            <h3 className="truncate text-[length:var(--text-h3)] leading-[1.1] text-foreground">
              {draft.playerNickname || "Player Entry"}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            className="flex size-11 shrink-0 items-center justify-center rounded-[var(--radius)] border border-foreground/15 text-foreground/80 hover:border-accent hover:text-accent"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-col gap-5 overflow-y-auto px-5 py-5 sm:px-6">
          {/* Portrait upload */}
          <div className="flex flex-wrap items-center gap-4 rounded-[var(--radius)] border border-foreground/12 bg-background/50 p-4">
            <PlayerAvatar
              nickname={draft.playerNickname}
              allianceCode={draft.destinationAlliance}
              imageSrc={draft.imageSrc}
              imageAlt={draft.imageAlt}
              size="lg"
            />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <p className={LABEL_CLASS}>Player Portrait</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--radius)] border border-accent/50 bg-accent/10 px-3 text-[0.72rem] font-bold uppercase tracking-[0.06em] text-accent transition-colors hover:bg-accent hover:text-accent-foreground"
                >
                  <ImagePlus className="size-3.5" aria-hidden="true" />
                  <span>Upload Portrait</span>
                </button>
                {draft.imageSrc && (
                  <button
                    type="button"
                    onClick={() => setDraft((prev) => ({ ...prev, imageSrc: undefined, imageAlt: undefined }))}
                    className="inline-flex min-h-[40px] items-center rounded-[var(--radius)] border border-foreground/20 px-3 text-[0.72rem] uppercase tracking-[0.06em] text-muted-foreground hover:text-foreground"
                  >
                    Remove Photo
                  </button>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={(event) => void handlePortraitChange(event)}
                className="hidden"
              />
              {uploadError && <p className="text-[0.75rem] text-destructive">{uploadError}</p>}
            </div>
          </div>

          {/* Approval status switch */}
          <div className="flex flex-col gap-2">
            <span className={LABEL_CLASS}>Verification Status</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                aria-pressed={draft.approvalStatus === "pending"}
                onClick={() => setApproval("pending")}
                className={cn(
                  "flex min-h-[44px] items-center justify-center gap-1.5 rounded-[var(--radius)] border px-3 text-[0.75rem] font-bold uppercase tracking-[0.05em]",
                  draft.approvalStatus === "pending"
                    ? "border-foreground/50 bg-foreground/15 text-foreground"
                    : "border-foreground/15 text-muted-foreground",
                )}
              >
                <Clock className="size-3.5" aria-hidden="true" />
                <span>Pending Approval</span>
              </button>
              <button
                type="button"
                aria-pressed={draft.approvalStatus === "approved"}
                onClick={() => setApproval("approved")}
                className={cn(
                  "flex min-h-[44px] items-center justify-center gap-1.5 rounded-[var(--radius)] border px-3 text-[0.75rem] font-bold uppercase tracking-[0.05em]",
                  draft.approvalStatus === "approved"
                    ? "border-accent bg-accent text-accent-foreground"
                    : "border-foreground/15 text-muted-foreground",
                )}
              >
                <CheckCircle2 className="size-3.5" aria-hidden="true" />
                <span>Approved Quote</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="qe-nick" className={LABEL_CLASS}>
                Player Nickname
              </label>
              <input
                id="qe-nick"
                type="text"
                value={draft.playerNickname}
                onChange={(e) => setDraft((prev) => ({ ...prev, playerNickname: e.target.value }))}
                className={FIELD_CLASS}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="qe-alliance" className={LABEL_CLASS}>
                Alliance Code
              </label>
              <input
                id="qe-alliance"
                type="text"
                value={draft.destinationAlliance}
                onChange={(e) => setDraft((prev) => ({ ...prev, destinationAlliance: e.target.value }))}
                className={FIELD_CLASS}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="qe-alliance-name" className={LABEL_CLASS}>
                Full Alliance Name (Optional)
              </label>
              <input
                id="qe-alliance-name"
                type="text"
                placeholder={draft.destinationAlliance}
                value={draft.allianceName ?? ""}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, allianceName: e.target.value || undefined }))
                }
                className={FIELD_CLASS}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="qe-origin" className={LABEL_CLASS}>
                Origin State (Optional)
              </label>
              <input
                id="qe-origin"
                type="text"
                placeholder="Leave blank if current resident"
                value={draft.originState}
                onChange={(e) => setDraft((prev) => ({ ...prev, originState: e.target.value }))}
                className={FIELD_CLASS}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="qe-theme" className={LABEL_CLASS}>
                Topic / Theme
              </label>
              <select
                id="qe-theme"
                value={draft.theme ?? ""}
                onChange={(e) => setDraft((prev) => ({ ...prev, theme: e.target.value || undefined }))}
                className={FIELD_CLASS}
              >
                <option value="">General Community</option>
                {THEME_SUGGESTIONS.map((theme) => (
                  <option key={theme} value={theme}>
                    {theme}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="qe-variant" className={LABEL_CLASS}>
                Card Layout Style
              </label>
              <select
                id="qe-variant"
                value={draft.cardVariant ?? "editorial"}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, cardVariant: e.target.value as PlayerCardVariant }))
                }
                className={FIELD_CLASS}
              >
                <option value="monolith">Monolith Feature (Wide)</option>
                <option value="editorial">Editorial Quote</option>
                <option value="signal">Signal Telemetry</option>
                <option value="dossier">Metallic Dossier</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label htmlFor="qe-testimonial" className={LABEL_CLASS}>
                Testimonial Text
              </label>
              <textarea
                id="qe-testimonial"
                rows={4}
                value={draft.testimonial}
                onChange={(e) => setDraft((prev) => ({ ...prev, testimonial: e.target.value }))}
                className={cn(FIELD_CLASS, "min-h-[120px] resize-y leading-[1.55]")}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-foreground/15 bg-background/60 px-5 py-4 sm:px-6">
          <button
            type="button"
            onClick={() => onDelete(draft.id)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius)] border border-destructive/40 px-3.5 text-[0.75rem] uppercase tracking-[0.05em] text-foreground transition-colors hover:bg-destructive/20"
          >
            <Trash2 className="size-4" aria-hidden="true" />
            <span>Remove</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button type="button" onClick={onClose} className="btn-secondary min-h-[44px] px-4">
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onSave(draft)}
              className="btn-primary min-h-[44px] px-5"
            >
              Save Changes
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

const PlayerStories = ({
  eyebrow = "WHAT OUR PLAYERS SAY ABOUT STATE 778",
  title = "11 ALLIANCES. ONE COMMUNITY. REAL PEOPLE.",
  subtitle = "A dedicated home for the voices behind State 778—celebrating friendships, leadership, competition, teamwork, and shared wins across our alliances.",
  stories,
  ariaLabel,
  className,
}: PlayerStoriesProps) => {
  const { setPlayerStories } = useProtocolContent();
  const [selectedAlliance, setSelectedAlliance] = useState<string>("All");
  const [editMode, setEditMode] = useState<boolean>(false);
  const [editingStory, setEditingStory] = useState<PlayerStory | null>(null);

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

  const pendingCount = useMemo(() => stories.filter(isPendingApproval).length, [stories]);
  const approvedCount = stories.length - pendingCount;

  const handleSaveStory = (updated: PlayerStory) => {
    setPlayerStories(stories.map((item) => (item.id === updated.id ? updated : item)));
    setEditingStory(null);
  };

  const handleDeleteStory = (id: string) => {
    setPlayerStories(stories.filter((item) => item.id !== id));
    setEditingStory(null);
  };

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
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                aria-pressed={editMode}
                onClick={() => setEditMode((prev) => !prev)}
                className={cn("group min-h-[44px] px-4", editMode ? "btn-primary" : "btn-secondary")}
              >
                <Pencil className="size-4 shrink-0" aria-hidden="true" />
                <NickhoRollLabel text={editMode ? "Done Editing" : "Edit Drafts"} />
              </button>
              <Link to="/admin?tab=stories" className="btn-secondary group min-h-[44px] px-4">
                <SlidersHorizontal className="size-4 shrink-0" aria-hidden="true" />
                <NickhoRollLabel text="Manage All" />
              </Link>
            </div>
          </div>
        </div>

        {/* Honest Draft / Approval Status Banner */}
        <div className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/35 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4">
          <div className="flex items-start gap-3">
            <Clock className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
            <p className="text-[length:var(--text-small)] leading-[1.5] text-foreground/85">
              Player nicknames and alliance tags are real community identities. All testimonial texts marked{" "}
              <span className="font-bold text-foreground">Draft · Pending Approval</span> are editable illustrative drafts—never verified quotes—until replaced with genuine approved submissions.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2 text-[0.72rem] uppercase tracking-[0.06em] tabular-nums">
            <span className="rounded-full border border-foreground/20 bg-background/70 px-3 py-1 text-muted-foreground">
              {pendingCount} Pending
            </span>
            <span className="rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-accent">
              {approvedCount} Approved
            </span>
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
              editMode={editMode}
              onEdit={setEditingStory}
              totalVisible={visibleStories.length}
            />
          ))}
        </ul>
      </div>

      <AnimatePresence>
        {editingStory && (
          <QuickEditModal
            story={editingStory}
            onClose={() => setEditingStory(null)}
            onSave={handleSaveStory}
            onDelete={handleDeleteStory}
          />
        )}
      </AnimatePresence>
    </section>
  );
};

export default PlayerStories;
