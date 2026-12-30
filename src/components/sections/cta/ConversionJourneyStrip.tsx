import { motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { useKitMotion } from "@/components/kit/kitMotion";
import type { JourneyStep } from "@/data/protocolContent";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

type ConversionJourneyStripProps = {
  steps: JourneyStep[];
  ariaLabel?: string;
  className?: string;
};

const ConversionJourneyStrip = ({
  steps,
  ariaLabel = "State 778 migration journey",
  className,
}: ConversionJourneyStripProps) => {
  const reduce = useReducedMotion();
  const kit = useKitMotion();

  if (steps.length === 0) return null;

  return (
    <section
      aria-label={ariaLabel}
      data-surface="deep"
      className={cn("relative border-y border-foreground/15 bg-muted/50 py-10 text-foreground sm:py-12", className)}
    >
      <div className="mx-auto w-[var(--container)]">
        <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5 lg:gap-4">
          {steps.map((step, index) => (
            <motion.li
              key={step.id}
              initial={reduce ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -10% 0px" }}
              transition={{ duration: 0.5, ease: kit.ease, delay: index * 0.05 }}
              className={cn(index === steps.length - 1 && "sm:col-span-2 lg:col-span-1")}
            >
              <a
                href={step.href}
                className={cn(
                  "group flex h-full min-h-[76px] flex-col justify-between gap-2 rounded-[var(--radius)] border p-4 transition-colors duration-200",
                  index === steps.length - 1
                    ? "border-accent bg-accent/15 hover:bg-accent/25"
                    : "border-foreground/15 bg-background/70 hover:border-accent/60",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-[family-name:var(--font-heading)] text-[length:var(--text-small)] uppercase tracking-[0.06em] text-accent">
                    {step.stepNumber} · {step.label}
                  </span>
                  <ArrowRight
                    className="size-4 shrink-0 text-accent transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </div>
                <p className="text-[length:var(--text-small)] leading-[1.35] text-foreground/90">
                  {step.ctaText}
                </p>
              </a>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default ConversionJourneyStrip;
