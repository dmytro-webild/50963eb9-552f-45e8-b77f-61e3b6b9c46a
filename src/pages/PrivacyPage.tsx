import { Link } from "react-router-dom";
import { ArrowLeft, ShieldCheck } from "lucide-react";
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
            <span>PROTOCOL 778</span>
          </div>
          <h1 className="text-[clamp(2.25rem,1.6rem+2.5vw,3.5rem)] leading-[1.05]">
            Privacy Policy
          </h1>
          <p className="max-w-[56ch] text-[length:var(--text-body)] leading-[1.55] text-muted-foreground">
            How account details, contact handles, and consent metadata are handled on the PROTOCOL 778 community hub.
          </p>
        </header>

        <div className="flex flex-col gap-7 text-[length:var(--text-body)] leading-[1.65] text-foreground/85">
          <section className="flex flex-col gap-2">
            <h2 className="text-[length:var(--text-h3)] text-foreground">1. Information Collected</h2>
            <p>
              When you submit the Migration Tier Calculator or application forms after accepting the Terms and Conditions and Privacy Policy, PROTOCOL 778 may record your origin state, in-game nickname, Discord username, submitted power figures and unlocks, calculated migration score, consent status, acceptance timestamp, and policy versions.
            </p>
          </section>

          <section className="flex flex-col gap-2">
            <h2 className="text-[length:var(--text-h3)] text-foreground">2. How Information Is Used</h2>
            <p>
              Submitted details are used to calculate your estimated migration score, prevent duplicate submissions, and support State 778 coordination and general inquiries.
            </p>
          </section>

          <section className="flex flex-col gap-2">
            <h2 className="text-[length:var(--text-h3)] text-foreground">3. Storage &amp; Security</h2>
            <p>
              Depending on the active site configuration, calculator logs may be stored in browser storage for session continuity and/or transmitted securely to State 778 coordinators when forms are submitted. PROTOCOL 778 does not sell or share player contact handles with third-party advertisers.
            </p>
          </section>

          <section className="flex flex-col gap-2">
            <h2 className="text-[length:var(--text-h3)] text-foreground">4. Access &amp; Deletion</h2>
            <p>
              You may request review, correction, or deletion of your submitted details at any time by reaching out to State 778 coordinators through the Contact section or official alliance channels.
            </p>
          </section>

          <section className="flex flex-col gap-2">
            <h2 className="text-[length:var(--text-h3)] text-foreground">5. Policy Version</h2>
            <p>
              Each saved submission records the active Privacy Policy version (currently <span className="font-bold text-foreground">v{PRIVACY_VERSION}</span>) along with the acceptance timestamp.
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
