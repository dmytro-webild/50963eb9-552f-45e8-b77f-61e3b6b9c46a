import { Link } from "react-router-dom";
import { ArrowLeft, FileText } from "lucide-react";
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
            <span>PROTOCOL 778</span>
          </div>
          <h1 className="text-[clamp(2.25rem,1.6rem+2.5vw,3.5rem)] leading-[1.05]">
            Terms and Conditions
          </h1>
          <p className="max-w-[56ch] text-[length:var(--text-body)] leading-[1.55] text-muted-foreground">
            Terms governing use of the PROTOCOL 778 community website, migration tools, and State 778 coordination services.
          </p>
        </header>

        <div className="flex flex-col gap-7 text-[length:var(--text-body)] leading-[1.65] text-foreground/85">
          <section className="flex flex-col gap-2">
            <h2 className="text-[length:var(--text-h3)] text-foreground">1. Purpose of This Site</h2>
            <p>
              PROTOCOL 778 is a player-run community hub for Last Z: Survival. The tools and guides published here are provided to help players estimate migration costs and connect with State 778 alliances. PROTOCOL 778 is not affiliated with or endorsed by the game developer.
            </p>
          </section>

          <section className="flex flex-col gap-2">
            <h2 className="text-[length:var(--text-h3)] text-foreground">2. Estimates Only</h2>
            <p>
              Any migration score, tier label, or pass count displayed on this site is an unofficial estimate for planning purposes. The official in-game migration screen inside Last Z: Survival is always authoritative.
            </p>
          </section>

          <section className="flex flex-col gap-2">
            <h2 className="text-[length:var(--text-h3)] text-foreground">3. Accuracy of Submitted Details</h2>
            <p>
              When entering account statistics, origin state, in-game nickname, or Discord username, you agree to provide accurate details. Coordinators may disregard or flag entries that cannot be matched during review.
            </p>
          </section>

          <section className="flex flex-col gap-2">
            <h2 className="text-[length:var(--text-h3)] text-foreground">4. Data Retention, Assessment &amp; Recruitment Use</h2>
            <p>
              By checking the agreement box and submitting any tool or form on this website—including the Migration Tier Calculator—you acknowledge and consent that PROTOCOL 778 may store and review your submitted account statistics, origin state, calculated migration score, contact handles, acceptance timestamp, and policy version records. This information may be used by State 778 coordinators for migration assessment, alliance planning, and recruitment follow-up (including outreach regarding open spots in State 778 alliances via Discord). You may request review or removal of your submitted information at any time through the Contact section or official alliance channels.
            </p>
          </section>

          <section className="flex flex-col gap-2">
            <h2 className="text-[length:var(--text-h3)] text-foreground">5. Updates</h2>
            <p>
              These terms may be revised periodically. Each submission records the active Terms and Conditions version (currently <span className="font-bold text-foreground">v{TERMS_VERSION}</span>) accepted at the time of submission.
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
