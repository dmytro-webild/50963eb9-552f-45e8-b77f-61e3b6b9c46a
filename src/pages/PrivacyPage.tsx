import { Link } from "react-router-dom";
import { ArrowLeft, Info, ShieldCheck } from "lucide-react";
import { PRIVACY_VERSION } from "@/utils/migrationLog";

export default function PrivacyPage() {
  return (
    <section
      aria-label="Privacy Policy"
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
            Version {PRIVACY_VERSION}
          </span>
        </div>

        <header className="flex flex-col gap-3 border-b border-foreground/15 pb-6">
          <div className="inline-flex items-center gap-2 text-[length:var(--text-small)] uppercase tracking-[0.08em] text-accent">
            <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />
            <span>PROTOCOL 778 Legal Draft</span>
          </div>
          <h1 className="text-[clamp(2.25rem,1.6rem+2.5vw,3.5rem)] leading-[1.05]">
            Privacy Policy
          </h1>
          <p className="max-w-[56ch] text-[length:var(--text-body)] leading-[1.55] text-muted-foreground">
            How account statistics, contact handles, and consent metadata are handled during migration assessment and recruitment.
          </p>
        </header>

        <div className="flex items-start gap-3 rounded-[var(--radius-card)] border border-accent/35 bg-accent/8 px-4 py-3 text-[length:var(--text-small)] leading-[1.5] text-foreground/90">
          <Info className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
          <p>
            This policy is a starter draft. Administrators should update it with their exact storage provider, contact email, and data retention schedule once external database hosting is connected.
          </p>
        </div>

        <div className="flex flex-col gap-7 text-[length:var(--text-body)] leading-[1.65] text-foreground/85">
          <section className="flex flex-col gap-2">
            <h2 className="text-[length:var(--text-h3)] text-foreground">1. Information Collected</h2>
            <p>
              When you use the Migration Tier Calculator and actively accept consent, PROTOCOL 778 records your selected origin state, in-game nickname, Discord username, Building Power, Tech Power, Hero Power, Mod Vehicle Power, T10 and Destroyer EX flags, calculated migration score, formula version, consent status, acceptance timestamp, and policy versions.
            </p>
          </section>

          <section className="flex flex-col gap-2">
            <h2 className="text-[length:var(--text-h3)] text-foreground">2. How Information Is Used</h2>
            <p>
              Submitted details are used solely to estimate migration tier classification, maintain a submission verification log for State 778 coordinators, prevent duplicate entries during retries, and follow up on recruitment requests via Discord.
            </p>
          </section>

          <section className="flex flex-col gap-2">
            <h2 className="text-[length:var(--text-h3)] text-foreground">3. Storage &amp; Preview Mode</h2>
            <p>
              In the current preview build, verification log entries are stored locally in your web browser so administrators can review the workflow. Once an external database service is connected by the site owner, records will be stored under that service&apos;s security controls.
            </p>
          </section>

          <section className="flex flex-col gap-2">
            <h2 className="text-[length:var(--text-h3)] text-foreground">4. Access &amp; Deletion</h2>
            <p>
              You may request review, correction, or deletion of your candidate record by reaching out to State 778 recruitment coordinators through the Contact section or official alliance channels.
            </p>
          </section>

          <section className="flex flex-col gap-2">
            <h2 className="text-[length:var(--text-h3)] text-foreground">5. Policy Version</h2>
            <p>
              Each saved migration calculation records the active Privacy Policy version (currently <span className="font-bold text-foreground">v{PRIVACY_VERSION}</span>) along with the exact acceptance timestamp.
            </p>
          </section>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-foreground/15 pt-6 text-[length:var(--text-small)] text-muted-foreground">
          <Link to="/terms" className="text-accent hover:underline">
            Read Terms and Conditions →
          </Link>
          <Link to="/" className="hover:text-foreground">
            Return Home
          </Link>
        </footer>
      </div>
    </section>
  );
}
