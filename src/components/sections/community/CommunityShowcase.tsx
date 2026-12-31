import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Users } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import MaskedLineReveal from "@/components/animation/MaskedLineReveal";
import { useKitMotion } from "@/components/kit/kitMotion";
import Media from "@/components/kit/Media";
import NickhoRollLabel from "@/components/kit/NickhoRollLabel";
import type { CommunityPillar } from "@/data/protocolContent";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

type CommunityShowcaseProps = {
  eyebrow: string;
  title: string;
  subtitle: string;
  leadMedia: { imageSrc: string; imageAlt: string };
  pillars: CommunityPillar[];
  ariaLabel?: string;
  className?: string;
};

const CommunityShowcase = ({
  eyebrow,
  title,
  subtitle,
  leadMedia,
  pillars,
  ariaLabel,
  className,
}: CommunityShowcaseProps) => {
  const reduce = useReducedMotion();
  const kit = useKitMotion();

  return (
    <section
      aria-label={ariaLabel ?? title}
      data-surface="deep"
      className={cn("relative overflow-x-clip bg-background py-[var(--section-space)] text-foreground", className)}
    >
      <div className="mx-auto flex w-[var(--container)] flex-col gap-[clamp(2.5rem,5vw,4.5rem)]">
        {/* Header */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end lg:gap-8">
          <div className="flex flex-col gap-4 lg:col-span-7">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-4 py-1.5 text-[length:var(--text-small)] uppercase tracking-[0.06em] text-accent">
              <Users className="size-3.5 shrink-0" aria-hidden="true" />
              <span>{eyebrow}</span>
            </div>
            <MaskedLineReveal
              tag="h2"
              text={title}
              from="110%"
              duration={0.6}
              stagger={0.04}
              ease={[0.16, 1, 0.3, 1]}
              className="max-w-[16ch] text-balance text-[length:var(--text-h1)] leading-[1.06] [overflow-wrap:anywhere]"
            />
          </div>
          <div className="flex flex-col gap-5 lg:col-span-5 lg:items-start">
            <p className="max-w-[34em] text-pretty text-[length:var(--text-body)] leading-[1.55] text-muted-foreground">
              {subtitle}
            </p>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
              <a href="#migration-center" className="btn-primary group min-h-[48px] w-full sm:w-auto">
                <NickhoRollLabel text="Check Your Migration Tier" />
              </a>
              <a href="#recruitment" className="btn-secondary group min-h-[48px] w-full sm:w-auto">
                <NickhoRollLabel text="Explore Alliances" />
              </a>
            </div>
          </div>
        </div>

        {/* Cinematic panoramic lead visual */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: kit.distance }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px 0px -10% 0px" }}
          transition={{ duration: 0.8, ease: kit.ease }}
          className="relative overflow-hidden rounded-[var(--radius-image)] border border-foreground/15 bg-muted"
        >
          <div className="relative aspect-[16/10] w-full sm:aspect-[16/8] lg:aspect-[21/9]">
            {leadMedia.imageSrc.trim() && (
              <Media
                src={leadMedia.imageSrc}
                alt={leadMedia.imageAlt}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 size-full object-cover"
              />
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none hidden sm:block absolute inset-0 bg-[linear-gradient(0deg,color-mix(in_srgb,var(--background)_88%,transparent)_0%,color-mix(in_srgb,var(--background)_25%,transparent)_45%,transparent_100%)]"
            />
          </div>
          <div className="flex flex-col gap-2 border-t border-foreground/10 bg-muted p-5 sm:absolute sm:inset-x-0 sm:bottom-0 sm:border-t-0 sm:bg-transparent sm:p-8 lg:flex-row lg:items-end lg:justify-between lg:p-10">
            <div className="max-w-[34rem]">
              <p className="text-[length:var(--text-small)] uppercase tracking-[0.08em] text-accent">
                One State · Shared Direction
              </p>
              <p className="mt-1 font-[family-name:var(--font-heading)] text-[length:var(--text-h2)] uppercase leading-[1.08] text-foreground">
                Connect, Compete, and Grow Together
              </p>
            </div>
            <a
              href="#recruitment"
              className="group inline-flex min-h-[44px] w-fit items-center gap-2 text-[length:var(--text-small)] uppercase tracking-[0.06em] text-accent transition-opacity duration-200 hover:opacity-80"
            >
              <span>Meet Recruitment Contacts</span>
              <ArrowRight className="size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
            </a>
          </div>
        </motion.div>

        {/* Pillar cards: vertical stack on phone, 3-column ruled grid on desktop */}
        <ul className="grid grid-cols-1 border-t border-foreground/15 md:grid-cols-2 lg:grid-cols-3 lg:border-r">
          {pillars.map((pillar, index) => (
            <motion.li
              key={pillar.id}
              initial={reduce ? false : { opacity: 0, y: kit.distance }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -10% 0px" }}
              transition={{ duration: 0.7, ease: kit.ease, delay: (index % 3) * 0.1 }}
              className={cn(
                "relative flex min-w-0 flex-col border-b border-foreground/15 bg-muted/25 lg:border-l",
                index === 2 && "md:col-span-2 lg:col-span-1",
              )}
            >
              <div
                aria-hidden="true"
                className={cn("h-px w-full", pillar.featured ? "h-1 bg-accent" : "bg-foreground/30")}
              />
              {pillar.imageSrc.trim() && (
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
                  <Media
                    src={pillar.imageSrc}
                    alt={pillar.imageAlt}
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover transition-transform duration-700 ease-[var(--ease-out)] hover:scale-[1.03]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[linear-gradient(0deg,color-mix(in_srgb,var(--background)_65%,transparent)_0%,transparent_60%)]"
                  />
                </div>
              )}

              <div className="flex flex-1 flex-col gap-4 p-5 sm:p-6 lg:p-8">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[length:var(--text-small)] uppercase tracking-[0.08em] text-accent">
                    {pillar.eyebrow}
                  </p>
                  {pillar.featured && (
                    <span className="rounded-full border border-accent/40 bg-accent/10 px-2.5 py-0.5 text-[0.7rem] uppercase tracking-[0.06em] text-accent">
                      Featured
                    </span>
                  )}
                </div>

                <h3 className="text-[length:var(--text-h3)] leading-[1.1] [overflow-wrap:anywhere]">
                  {pillar.title}
                </h3>

                <p className="text-pretty text-[length:var(--text-body)] leading-[1.5] text-muted-foreground">
                  {pillar.description}
                </p>

                <ul className="mt-auto border-t border-foreground/10 pt-4">
                  {pillar.highlights.map((highlight) => (
                    <li
                      key={`${pillar.id}-${highlight}`}
                      className="flex items-start gap-2.5 py-1.5 text-[length:var(--text-small)] leading-[1.4] text-foreground/85"
                    >
                      <span
                        aria-hidden="true"
                        className={cn("mt-[0.5em] size-1.5 shrink-0", pillar.featured ? "bg-accent" : "bg-foreground/45")}
                      />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default CommunityShowcase;
