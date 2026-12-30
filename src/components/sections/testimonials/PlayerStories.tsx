import { motion, useReducedMotion } from "motion/react";
import { MessageSquareQuote, UserRound } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import MaskedLineReveal from "@/components/animation/MaskedLineReveal";
import { useKitMotion } from "@/components/kit/kitMotion";
import Media from "@/components/kit/Media";
import type { PlayerStory } from "@/data/protocolContent";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

type PlayerStoriesProps = {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  stories: PlayerStory[];
  ariaLabel?: string;
  className?: string;
};

const PlayerStories = ({
  eyebrow = "Player Stories",
  title = "Real Migration Experiences",
  subtitle = "This section is reserved for authentic testimonials from players who have moved to State 778. Every entry below is an editable placeholder until verified stories are provided.",
  stories,
  ariaLabel,
  className,
}: PlayerStoriesProps) => {
  const reduce = useReducedMotion();
  const kit = useKitMotion();

  if (stories.length === 0) return null;

  return (
    <section
      aria-label={ariaLabel ?? title}
      className={cn("relative overflow-x-clip bg-background py-[var(--section-space)] text-foreground", className)}
    >
      <div className="mx-auto flex w-[var(--container)] flex-col gap-[clamp(2.5rem,5vw,4rem)]">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <div className="flex flex-col gap-4">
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
              className="max-w-[18ch] text-balance text-[length:var(--text-h1)] leading-[1.06] [overflow-wrap:anywhere]"
            />
          </div>
          <p className="max-w-[34em] text-pretty text-[length:var(--text-body)] leading-[1.55] text-muted-foreground">
            {subtitle}
          </p>
        </div>

        <ul className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {stories.map((story, index) => (
            <motion.li
              key={story.id}
              initial={reduce ? false : { opacity: 0, y: kit.distance }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -10% 0px" }}
              transition={{ duration: 0.7, ease: kit.ease, delay: (index % 3) * 0.08 }}
              className={cn(
                "relative flex min-w-0 flex-col justify-between gap-6 rounded-[var(--radius-card)] border p-6 sm:p-7",
                story.isPlaceholder ? "border-dashed border-foreground/25 bg-muted/20" : "border-foreground/15 bg-muted/40",
                story.featured && "border-accent/50",
                index === 2 && stories.length === 3 && "md:col-span-2 lg:col-span-1",
              )}
            >
              {story.featured && (
                <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1 rounded-t-[var(--radius-card)] bg-accent" />
              )}

              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={cn(
                      "rounded-full border px-2.5 py-1 text-[0.7rem] uppercase tracking-[0.06em]",
                      story.isPlaceholder
                        ? "border-foreground/20 text-muted-foreground"
                        : "border-accent/40 bg-accent/10 text-accent",
                    )}
                  >
                    {story.isPlaceholder ? "Editable Placeholder" : "Featured Story"}
                  </span>
                  <span className="text-[0.75rem] uppercase tracking-[0.06em] text-muted-foreground">
                    Slot {String(index + 1).padStart(2, "0")}
                  </span>
                </div>

                <blockquote className="text-pretty text-[length:var(--text-body)] leading-[1.6] text-foreground/90">
                  “{story.testimonial}”
                </blockquote>
              </div>

              <div className="flex items-center gap-3.5 border-t border-foreground/10 pt-5">
                {story.imageSrc ? (
                  <Media
                    src={story.imageSrc}
                    alt={story.imageAlt ?? `${story.playerNickname} avatar`}
                    loading="lazy"
                    decoding="async"
                    className="size-12 shrink-0 rounded-full border border-foreground/15 object-cover"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="flex size-12 shrink-0 items-center justify-center rounded-full border border-dashed border-foreground/25 bg-muted text-muted-foreground"
                  >
                    <UserRound className="size-5" />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <p className="truncate font-[family-name:var(--font-heading)] text-[length:var(--text-h3)] uppercase leading-[1.1] text-foreground">
                    {story.playerNickname}
                  </p>
                  <p className="mt-1 text-[length:var(--text-small)] leading-[1.35] text-muted-foreground">
                    {story.originState} · <span className="text-accent">{story.destinationAlliance}</span>
                  </p>
                </div>
              </div>
            </motion.li>
          ))}
        </ul>

        <p className="border-t border-foreground/10 pt-5 text-[length:var(--text-small)] leading-[1.5] text-muted-foreground">
          No fabricated quotes or ratings are published here. Replace placeholder slots with verified player nickname, origin state, destination alliance, testimonial text, and optional player image.
        </p>
      </div>
    </section>
  );
};

export default PlayerStories;
