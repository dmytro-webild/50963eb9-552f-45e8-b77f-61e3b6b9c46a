import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowRight, Check, Copy, ExternalLink, Radio } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import MaskedLineReveal from "@/components/animation/MaskedLineReveal";
import { useKitMotion } from "@/components/kit/kitMotion";
import NickhoRollLabel from "@/components/kit/NickhoRollLabel";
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

const STATUS_STYLE: Record<RecruitmentStatus, string> = {
  Open: "border-accent/50 bg-accent/15 text-accent",
  Selective: "border-foreground/30 bg-foreground/10 text-foreground",
  Pending: "border-foreground/20 bg-transparent text-muted-foreground",
};

const AllianceRecruitmentContact = ({
  eyebrow = "Alliance Recruitment",
  title = "Find Your Alliance in 778",
  subtitle = "Browse our active alliance profiles, match your timezone and event tempo, or select a roster below to pre-fill your application.",
  contacts,
  ariaLabel,
  className,
}: AllianceRecruitmentContactProps) => {
  const reduce = useReducedMotion();
  const kit = useKitMotion();
  const [filter, setFilter] = useState<FilterValue>("All");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filterOptions: FilterValue[] = [
    "All",
    ...(contacts.some((c) => c.featured) ? (["Featured"] as FilterValue[]) : []),
    ...(["Open", "Selective", "Pending"] as RecruitmentStatus[]).filter((status) =>
      contacts.some((c) => c.status === status),
    ),
  ];

  const activeFilter = filterOptions.includes(filter) ? filter : "All";

  const visibleContacts = contacts.filter((contact) => {
    if (activeFilter === "All") return true;
    if (activeFilter === "Featured") return contact.featured;
    return contact.status === activeFilter;
  });

  const handleCopy = async (contact: AllianceContact) => {
    try {
      await navigator.clipboard.writeText(contact.contactHandle);
      setCopiedId(contact.id);
      window.setTimeout(() => setCopiedId((prev) => (prev === contact.id ? null : prev)), 2000);
    } catch {
      // Clipboard unavailable in restricted browser contexts
    }
  };

  const handleApplyWithAlliance = (contact: AllianceContact) => {
    const preferredValue =
      contact.allianceCode === "OPEN" ? "Open to recommendations" : contact.allianceName;
    window.dispatchEvent(
      new CustomEvent("protocol778:select-alliance", { detail: { alliance: preferredValue } }),
    );
    const target = document.getElementById("migration-application");
    target?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  return (
    <section
      aria-label={ariaLabel ?? title}
      className={cn("relative overflow-x-clip bg-background py-[var(--section-space)] text-foreground", className)}
    >
      <div className="mx-auto flex w-[var(--container)] flex-col gap-[clamp(2rem,4vw,3.5rem)]">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-4">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-4 py-1.5 text-[length:var(--text-small)] uppercase tracking-[0.06em] text-accent">
              <Radio className="size-3.5 shrink-0" aria-hidden="true" />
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

        {/* Filter pills */}
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter alliance contacts">
          {filterOptions.map((option) => {
            const active = activeFilter === option;
            return (
              <button
                key={option}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(option)}
                className={cn(
                  "min-h-[44px] rounded-[var(--radius)] border px-4 text-[length:var(--text-small)] uppercase tracking-[0.04em] transition-colors duration-200",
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

        {visibleContacts.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 rounded-[var(--radius-card)] border border-dashed border-foreground/25 bg-muted/20 px-6 py-12 text-center">
            <p className="font-[family-name:var(--font-heading)] text-[length:var(--text-h3)] uppercase leading-[1.1] text-foreground">
              No {activeFilter} Alliances Listed
            </p>
            <p className="max-w-[38ch] text-pretty text-[length:var(--text-small)] leading-[1.5] text-muted-foreground">
              There are currently no alliance contacts matching the &ldquo;{activeFilter}&rdquo; status. Choose another filter or view all configured contacts.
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
        <ul className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {visibleContacts.map((contact, index) => {
            const isInPageHref = Boolean(contact.contactHref && contact.contactHref.startsWith("#"));
            const isFormAction =
              !contact.isPlaceholder && (contact.allianceCode === "OPEN" && !contact.contactHref || contact.contactHref === "#migration-application");
            const showExternalLink = !contact.isPlaceholder && Boolean(contact.contactHref) && !isInPageHref;
            const showInPageLink = !contact.isPlaceholder && isInPageHref && !isFormAction;
            const isInstructionalHandle = /^request\s+/i.test(contact.contactHandle.trim());
            const showCopyButton =
              !contact.isPlaceholder &&
              !contact.contactHref &&
              contact.allianceCode !== "OPEN" &&
              contact.contactHandle.trim().length > 0 &&
              !isInstructionalHandle;

            return (
            <motion.li
              key={contact.id}
              initial={reduce ? false : { opacity: 0, y: kit.distance }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -10% 0px" }}
              transition={{ duration: 0.65, ease: kit.ease, delay: (index % 3) * 0.06 }}
              className={cn(
                "relative flex min-w-0 flex-col gap-5 rounded-[var(--radius-card)] border p-6",
                contact.isPlaceholder
                  ? "border-dashed border-foreground/25 bg-muted/20"
                  : "border-accent/40 bg-muted/45",
              )}
            >
              {contact.featured && (
                <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1 rounded-t-[var(--radius-card)] bg-accent" />
              )}

              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-[family-name:var(--font-heading)] text-[length:var(--text-small)] uppercase tracking-[0.08em] text-accent">
                    {contact.allianceCode}
                  </p>
                  <h3 className="mt-1 text-[length:var(--text-h3)] leading-[1.12] [overflow-wrap:anywhere]">
                    {contact.allianceName}
                  </h3>
                  <p className="mt-1 text-[length:var(--text-small)] text-muted-foreground">{contact.focusLabel}</p>
                </div>

                <span
                  className={cn(
                    "shrink-0 rounded-full border px-2.5 py-1 text-[0.7rem] uppercase tracking-[0.06em]",
                    STATUS_STYLE[contact.status],
                  )}
                >
                  {contact.status}
                </span>
              </div>

              <div className="rounded-[var(--radius)] border border-foreground/10 bg-background/60 p-3.5">
                <p className="text-[0.7rem] uppercase tracking-[0.08em] text-muted-foreground">
                  {contact.contactLabel}
                </p>
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <p className="min-w-0 truncate text-[length:var(--text-small)] font-bold text-foreground">
                    {contact.contactHandle}
                  </p>
                  {isFormAction ? (
                    <button
                      type="button"
                      onClick={() => handleApplyWithAlliance(contact)}
                      aria-label={`Jump to application form for ${contact.allianceName}`}
                      className="flex size-11 shrink-0 items-center justify-center rounded-[var(--radius)] border border-foreground/15 text-accent transition-colors hover:border-accent"
                    >
                      <ArrowDown className="size-4" aria-hidden="true" />
                    </button>
                  ) : showInPageLink ? (
                    <a
                      href={contact.contactHref}
                      aria-label={`Jump to contact section for ${contact.allianceName}`}
                      className="flex size-11 shrink-0 items-center justify-center rounded-[var(--radius)] border border-foreground/15 text-accent transition-colors hover:border-accent"
                    >
                      <ArrowDown className="size-4" aria-hidden="true" />
                    </a>
                  ) : showExternalLink ? (
                    <a
                      href={contact.contactHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open contact for ${contact.allianceName}`}
                      className="flex size-11 shrink-0 items-center justify-center rounded-[var(--radius)] border border-foreground/15 text-accent transition-colors hover:border-accent"
                    >
                      <ExternalLink className="size-4" aria-hidden="true" />
                    </a>
                  ) : showCopyButton ? (
                    <button
                      type="button"
                      onClick={() => void handleCopy(contact)}
                      aria-label={`Copy contact handle for ${contact.allianceName}`}
                      className="flex size-11 shrink-0 items-center justify-center rounded-[var(--radius)] border border-foreground/15 text-muted-foreground transition-colors hover:border-accent hover:text-accent"
                    >
                      {copiedId === contact.id ? (
                        <Check className="size-4 text-accent" aria-hidden="true" />
                      ) : (
                        <Copy className="size-4" aria-hidden="true" />
                      )}
                    </button>
                  ) : null}
                </div>
              </div>

              <p className="text-pretty text-[length:var(--text-small)] leading-[1.5] text-muted-foreground">
                {contact.notes}
              </p>

              <button
                type="button"
                onClick={() => handleApplyWithAlliance(contact)}
                className={cn("group mt-auto min-h-[48px] w-full", contact.featured ? "btn-primary" : "btn-secondary")}
              >
                <NickhoRollLabel
                  text={contact.allianceCode === "OPEN" ? "Submit Your Application" : "Apply to This Alliance"}
                />
                <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
              </button>
            </motion.li>
            );
          })}
        </ul>
        )}

        <p className="border-t border-foreground/10 pt-5 text-[length:var(--text-small)] leading-[1.5] text-muted-foreground">
          Select an alliance above to pre-fill your inquiry, or reach out using the form below. Moving with a group? Mention your squad size and preferred timezones so leadership can align seats together.
        </p>
      </div>
    </section>
  );
};

export default AllianceRecruitmentContact;
