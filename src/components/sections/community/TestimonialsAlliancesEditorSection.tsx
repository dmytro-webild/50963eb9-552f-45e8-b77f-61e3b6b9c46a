import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  HardDrive,
  MessageSquareQuote,
  PencilLine,
  Shield,
  SlidersHorizontal,
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { useProtocolContent } from "@/context/useProtocolContent";
import { CmsTestimonialsAlliancesStudio } from "@/components/cms/CmsTestimonialsAlliancesStudio";
import { formatGlobalPowerCompact } from "@/components/sections/testimonials/allianceMeta";
import { useKitMotion } from "@/components/kit/kitMotion";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

type TestimonialsAlliancesEditorSectionProps = {
  className?: string;
};

const TestimonialsAlliancesEditorSection = ({
  className,
}: TestimonialsAlliancesEditorSectionProps) => {
  const { content } = useProtocolContent();
  const reduce = useReducedMotion();
  const kit = useKitMotion();
  const [expanded, setExpanded] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const notify = useCallback((kind: "ok" | "err", text: string) => {
    setStatusMessage({ kind, text });
  }, []);

  useEffect(() => {
    if (!statusMessage) return;
    const timer = window.setTimeout(() => setStatusMessage(null), 4000);
    return () => window.clearTimeout(timer);
  }, [statusMessage]);

  const { combinedPower, reportedPowerCount } = useMemo(() => {
    let total = 0;
    let reported = 0;
    for (const item of content.allianceContacts) {
      if (typeof item.globalPower === "number" && Number.isFinite(item.globalPower) && item.globalPower > 0) {
        total += item.globalPower;
        reported += 1;
      }
    }
    return { combinedPower: total, reportedPowerCount: reported };
  }, [content.allianceContacts]);

  return (
    <section
      aria-label="Editable Testimonials and Alliances Section"
      data-surface="deep"
      className={cn(
        "relative overflow-x-clip border-y border-foreground/12 bg-deep py-[clamp(3rem,5.5vw,5rem)] text-deep-foreground",
        className,
      )}
    >
      <div className="mx-auto flex w-[var(--container)] flex-col gap-6">
        <div className="flex flex-col gap-6 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-5 sm:p-7 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 flex-col gap-3">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-3.5 py-1 text-[0.7rem] font-bold uppercase tracking-[0.08em] text-accent">
              <PencilLine className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Editable Section</span>
            </div>
            <h2 className="text-balance text-[length:var(--text-h2)] leading-[1.08] text-foreground">
              Testimonials &amp; Alliances Manager
            </h2>
            <p className="max-w-[54ch] text-pretty text-[length:var(--text-small)] leading-[1.55] text-muted-foreground">
              Add, edit, reorder, or remove player testimonials and State 778 alliances—including global power figures—and see both sections update right away.
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-[length:var(--text-small)] text-foreground/85">
              <span className="inline-flex items-center gap-2 tabular-nums">
                <Shield className="size-4 shrink-0 text-accent" aria-hidden="true" />
                <span>
                  <strong className="text-foreground">{content.allianceContacts.length}</strong> Alliances
                  {combinedPower > 0
                    ? reportedPowerCount < content.allianceContacts.length
                      ? ` · ${formatGlobalPowerCompact(combinedPower)} Reported (${reportedPowerCount}/${content.allianceContacts.length})`
                      : ` · ${formatGlobalPowerCompact(combinedPower)} Combined`
                    : ""}
                </span>
              </span>
              <span className="inline-flex items-center gap-2 tabular-nums">
                <MessageSquareQuote className="size-4 shrink-0 text-accent" aria-hidden="true" />
                <span>
                  <strong className="text-foreground">{content.playerStories.length}</strong> Testimonials
                </span>
              </span>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <button
              type="button"
              aria-expanded={expanded}
              onClick={() => setExpanded((prev) => !prev)}
              className="btn-primary min-h-[46px] px-5 text-[0.76rem]"
            >
              <SlidersHorizontal className="size-4 shrink-0" aria-hidden="true" />
              <span>{expanded ? "Hide Editor" : "Edit Testimonials & Alliances"}</span>
              <ChevronDown
                className={cn(
                  "size-4 shrink-0 transition-transform duration-200",
                  expanded && "rotate-180",
                )}
                aria-hidden="true"
              />
            </button>
            <Link
              to="/alliances"
              className="btn-secondary min-h-[46px] px-4 text-[0.76rem]"
            >
              Alliance Manager
            </Link>
            <Link
              to="/admin?tab=testimonials-alliances"
              className="btn-secondary min-h-[46px] px-4 text-[0.76rem]"
            >
              Full Studio
            </Link>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              key="editor-panel"
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: kit.ease }}
              className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-foreground/15 bg-background/70 p-4 sm:p-6"
            >
              <div className="flex items-start gap-2.5 rounded-[var(--radius)] border border-foreground/12 bg-muted/30 px-3.5 py-2.5 text-[0.74rem] leading-[1.45] text-muted-foreground">
                <HardDrive className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden="true" />
                <p>
                  Changes auto-save in this browser and immediately update the live preview above. To keep a backup or share your updates, open the{" "}
                  <Link
                    to="/admin?tab=history"
                    className="font-bold text-accent underline underline-offset-2"
                  >
                    Content Studio backup panel
                  </Link>
                  .
                </p>
              </div>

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

              <CmsTestimonialsAlliancesStudio onNotify={notify} initialTab="alliances" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};

export default TestimonialsAlliancesEditorSection;
