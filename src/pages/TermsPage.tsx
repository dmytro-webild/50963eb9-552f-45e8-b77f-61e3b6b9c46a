import { Link } from "react-router-dom";
import { ArrowLeft, FileText, Info } from "lucide-react";
import { TERMS_VERSION } from "@/utils/migrationLog";

export default function TermsPage() {
  return (
    <section
      aria-label="Terms and Conditions"
      className="relative min-h-[100svh] bg-background pb-20 pt-[calc(clamp(1.25rem,2.1vw,1.875rem)+5.5rem)] text-foreground"
    >
      <div className="mx-auto flex w-[var(--container)] max-w-[52rem] flex-col gap-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/#migration-center"
            className="btn-secondary min-h-[42px] px-3.5 text-[0.78rem]"
          >
            <ArrowLeft className="size-4 shrink-0" aria-hidden="true" />
            <span>Back to Calculator</span>
          </Link>
          <span className="rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-[0.7rem] font-bold uppercase tracking-[0.08em] text-accent">
            Version {TERMS_VERSION}
          </span>
        </div>

        <header className="flex flex-col gap-3 border-b border-foreground/15 pb-6">
          <div className="inline-flex items-center gap-2 text-[length:var(--text-small)] uppercase tracking-[0.08em] text-accent">
            <FileText className="size-4 shrink-0" aria-hidden="true" />
            <span>PROTOCOL 778 Legal Draft</span>
          </div>
          <h1 className="text-[clamp(2.25rem,1.6rem+2.5vw,3.5rem)] leading-[1.05]">
            Terms and Conditions
          </h1>
          <p className="max-w-[56ch] text-[length:var(--text-body)] leading-[1.55] text-muted-foreground">
            Draft terms governing use of the PROTOCOL 778 community migration estimator and State 778 recruitment intake.
          </p>
        </header>

        <div className="flex items-start gap-3 rounded-[var(--radius-card)] border border-accent/35 bg-accent/8 px-4 py-3 text-[length:var(--text-small)] leading-[1.5] text-foreground/90">
          <Info className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
          <p>
            This document is a starter draft for the community hub. Site administrators should review and customize these terms before publishing final recruitment policies.
          </p>
        </div>

        <div className="flex flex-col gap-7 text-[length:var(--text-body)] leading-[1.65] text-foreground/85">
          <section className="flex flex-col gap-2">
            <h2 className="text-[length:var(--text-h3)] text-foreground">1. Purpose of This Tool</h2>
            <p>
              PROTOCOL 778 is a player-run community hub for Last Z: Survival. The Migration Tier Calculator and intake forms exist strictly to assist prospective migrants and State 778 coordinators with migration planning and alliance placement. PROTOCOL 778 is not affiliated with or endorsed by the game developer.
            </p>
          </section>

          <section className="flex flex-col gap-2">
            <h2 className="text-[length:var(--text-h3)] text-foreground">2. Empirical Estimates Only</h2>
            <p>
              Any Migration Score, tier classification, or estimated pass requirement shown on this site is an empirical estimate based on community formulas. The official in-game migration calculation is always authoritative.
            </p>
          </section>

          <section className="flex flex-col gap-2">
            <h2 className="text-[length:var(--text-h3)] text-foreground">3. Accuracy of Submitted Details</h2>
            <p>
              When submitting account statistics, origin state, in-game nickname, or Discord username, you agree to provide accurate information for verification. Coordinators may mark entries as needing correction or flagged if details cannot be matched during review.
            </p>
          </section>

          <section className="flex flex-col gap-2">
            <h2 className="text-[length:var(--text-h3)] text-foreground">4. Consent &amp; Record Retention</h2>
            <p>
              By accepting the consent checkbox prior to calculation, you consent to PROTOCOL 778 storing your submitted statistics, contact handles, consent timestamp, and policy version identifiers for migration assessment and recruitment review. You may request removal of your information by contacting State 778 coordinators.
            </p>
          </section>

          <section className="flex flex-col gap-2">
            <h2 className="text-[length:var(--text-h3)] text-foreground">5. Updates</h2>
            <p>
              These terms may be revised periodically. Each calculator submission records the active Terms and Conditions version (currently <span className="font-bold text-foreground">v{TERMS_VERSION}</span>) accepted at the time of submission.
            </p>
          </section>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-foreground/15 pt-6 text-[length:var(--text-small)] text-muted-foreground">
          <Link to="/privacy" className="text-accent hover:underline">
            Read Privacy Policy →
          </Link>
          <Link to="/" className="hover:text-foreground">
            Return Home
          </Link>
        </footer>
      </div>
    </section>
  );
}
