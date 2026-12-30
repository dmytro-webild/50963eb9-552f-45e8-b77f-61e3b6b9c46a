import { useId, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BookOpen, ChevronDown, Info } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import MaskedLineReveal from "@/components/animation/MaskedLineReveal";
import { useKitMotion } from "@/components/kit/kitMotion";
import NickhoRollLabel from "@/components/kit/NickhoRollLabel";
import type { FaqCategory, FaqCategoryId, FaqItem } from "@/data/protocolContent";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

type FaqMigrationGuideProps = {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  categories: FaqCategory[];
  items: FaqItem[];
  ariaLabel?: string;
  className?: string;
};

const FaqMigrationGuide = ({
  eyebrow = "FAQ & Migration Guide",
  title = "Clear Answers Before You Move",
  subtitle = "Browse common migration topics organized by stage. Editable placeholders mark areas where official State 778 rules or confirmed game dates can be added.",
  categories,
  items,
  ariaLabel,
  className,
}: FaqMigrationGuideProps) => {
  const id = useId();
  const reduce = useReducedMotion();
  const kit = useKitMotion();
  const [activeCategory, setActiveCategory] = useState<FaqCategoryId>(categories[0]?.id ?? "migration-basics");
  const [openId, setOpenId] = useState<string | null>(items.find((item) => item.category === (categories[0]?.id ?? "migration-basics"))?.id ?? null);

  const currentCategory = useMemo(
    () => categories.find((cat) => cat.id === activeCategory) ?? categories[0],
    [categories, activeCategory],
  );

  const visibleItems = useMemo(
    () => items.filter((item) => item.category === activeCategory),
    [items, activeCategory],
  );

  const handleCategoryChange = (nextCategory: FaqCategoryId) => {
    setActiveCategory(nextCategory);
    const firstInCategory = items.find((item) => item.category === nextCategory);
    setOpenId(firstInCategory?.id ?? null);
  };

  return (
    <section
      aria-label={ariaLabel ?? title}
      data-surface="deep"
      className={cn("relative overflow-x-clip bg-deep py-[var(--section-space)] text-deep-foreground", className)}
    >
      <div className="mx-auto flex w-[var(--container)] flex-col gap-[clamp(2rem,4vw,3.5rem)]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-4">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-4 py-1.5 text-[length:var(--text-small)] uppercase tracking-[0.06em] text-accent">
              <BookOpen className="size-3.5 shrink-0" aria-hidden="true" />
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

        {/* Mobile horizontal scroll tabs / desktop wrap tabs */}
        <div className="-mx-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
          <div
            role="tablist"
            aria-label="FAQ categories"
            className="flex w-max gap-2 sm:w-full sm:flex-wrap"
          >
            {categories.map((category) => {
              const active = category.id === activeCategory;
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  id={`${id}-tab-${category.id}`}
                  aria-selected={active}
                  aria-controls={`${id}-panel-${category.id}`}
                  onClick={() => handleCategoryChange(category.id)}
                  className={cn(
                    "min-h-[48px] shrink-0 whitespace-nowrap rounded-[var(--radius)] border px-4 py-2.5 font-[family-name:var(--font-heading)] text-[length:var(--text-small)] uppercase leading-none tracking-[0.03em] transition-colors duration-200",
                    active
                      ? "border-accent bg-accent text-accent-foreground"
                      : "border-foreground/15 bg-muted/40 text-foreground/85 hover:border-accent/50 hover:text-foreground",
                  )}
                >
                  {category.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active category panel */}
        <div
          id={`${id}-panel-${activeCategory}`}
          role="tabpanel"
          aria-labelledby={`${id}-tab-${activeCategory}`}
          className="grid grid-cols-1 gap-8 border-t border-foreground/15 pt-8 lg:grid-cols-12 lg:gap-12"
        >
          <div className="flex flex-col gap-5 lg:col-span-4">
            <div>
              <p className="text-[length:var(--text-small)] uppercase tracking-[0.08em] text-accent">
                Active Category
              </p>
              <h3 className="mt-1 text-[length:var(--text-h2)] leading-[1.08]">{currentCategory?.label}</h3>
              <p className="mt-3 text-pretty text-[length:var(--text-body)] leading-[1.5] text-muted-foreground">
                {currentCategory?.summary}
              </p>
            </div>

            <div className="flex items-start gap-2.5 rounded-[var(--radius)] border border-foreground/15 bg-muted/35 p-4 text-[length:var(--text-small)] leading-[1.45] text-muted-foreground">
              <Info className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
              <p>
                Official Last Z: Survival rules and live migration dates always take precedence over editable guide notes.
              </p>
            </div>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row lg:flex-col">
              <a href="#migration-center" className="btn-primary group min-h-[48px] w-full">
                <NickhoRollLabel text="Check Your Migration Tier" />
              </a>
              <a href="#migration-application" className="btn-secondary group min-h-[48px] w-full">
                <NickhoRollLabel text="Submit Your Application" />
              </a>
            </div>
          </div>

          <div className="flex flex-col border-t border-foreground/15 lg:col-span-8 lg:border-t-0">
            {visibleItems.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id} className="border-b border-foreground/15">
                  <h3>
                    <button
                      type="button"
                      id={`${id}-q-${item.id}`}
                      aria-expanded={isOpen}
                      aria-controls={`${id}-a-${item.id}`}
                      onClick={() => setOpenId(isOpen ? null : item.id)}
                      className="flex min-h-[60px] w-full items-center justify-between gap-4 py-5 text-left transition-colors duration-200 hover:text-accent"
                    >
                      <span className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
                        <span className="font-[family-name:var(--font-heading)] text-[length:var(--text-h3)] uppercase leading-[1.15] [overflow-wrap:anywhere]">
                          {item.question}
                        </span>
                        {item.isPlaceholder && (
                          <span className="w-fit shrink-0 rounded-full border border-foreground/20 px-2 py-0.5 font-sans text-[0.7rem] font-normal normal-case tracking-normal text-muted-foreground">
                            Editable
                          </span>
                        )}
                      </span>
                      <ChevronDown
                        aria-hidden="true"
                        className={cn(
                          "size-5 shrink-0 text-accent transition-transform duration-300",
                          isOpen && "rotate-180",
                        )}
                      />
                    </button>
                  </h3>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`${id}-a-${item.id}`}
                        role="region"
                        aria-labelledby={`${id}-q-${item.id}`}
                        initial={reduce ? { opacity: 1 } : { height: 0, opacity: 0 }}
                        animate={reduce ? { opacity: 1 } : { height: "auto", opacity: 1 }}
                        exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                        transition={{ duration: reduce ? 0.1 : 0.3, ease: kit.ease }}
                        className="overflow-hidden"
                      >
                        <p className="max-w-[58ch] pb-6 text-pretty text-[length:var(--text-body)] leading-[1.6] text-muted-foreground">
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
      </div>
    </section>
  );
};

export default FaqMigrationGuide;
