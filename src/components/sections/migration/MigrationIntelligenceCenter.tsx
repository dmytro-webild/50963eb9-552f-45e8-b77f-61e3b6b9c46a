import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronRight,
  Info,
  Loader2,
  Lock,
  RotateCcw,
  Shield,
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import MaskedLineReveal from "@/components/animation/MaskedLineReveal";
import { useKitMotion } from "@/components/kit/kitMotion";
import NickhoOdometer from "@/components/kit/NickhoOdometer";
import NickhoRollLabel from "@/components/kit/NickhoRollLabel";
import { useSiteForm } from "@/components/kit/submitForm";
import { useProtocolContent } from "@/context/useProtocolContent";
import {
  CONSENT_STATEMENT_TEXT,
  FORMULA_VERSION,
  PRIVACY_VERSION,
  TERMS_VERSION,
  createIdempotencyKey,
  formatDateTime,
  saveMigrationRecord,
  type MigrationConsentRecord,
  type TierId,
} from "@/utils/migrationLog";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

type TierDefinition = {
  id: TierId;
  name: string;
  rangeLabel: string;
  passes: number;
};

type CalculatorValues = {
  originState: string;
  inGameUsername: string;
  discordUsername: string;
  buildingPower: string;
  techPower: string;
  heroPower: string;
  modVehiclePower: string;
  t10Unlocked: boolean;
  destroyerEx: boolean;
};

type BoundaryWarning = {
  boundaryValue: number;
  label: string;
  distance: number;
};

type CalculationResult = {
  recordId: string;
  savedAt: string;
  deduplicated: boolean;
  formulaVersion: string;
  consent: MigrationConsentRecord;
  score: number;
  tier: TierDefinition;
  buildingTerm: number;
  techTerm: number;
  heroTerm: number;
  modVehicleTerm: number;
  t10Bonus: number;
  destroyerBonus: number;
  baseOffset: number;
  boundaryWarning: BoundaryWarning | null;
  snapshot: {
    originState: string;
    inGameUsername: string;
    discordUsername: string;
    buildingPower: number;
    techPower: number;
    heroPower: number;
    modVehiclePower: number;
    t10Unlocked: boolean;
    destroyerEx: boolean;
  };
};

type MigrationIntelligenceCenterProps = {
  title?: string;
  subtitle?: string;
  ariaLabel?: string;
  className?: string;
};

const ORIGIN_STATES = Array.from({ length: 16 }, (_, index) => 769 + index).filter((state) => state !== 778);

const TIER_DEFINITIONS: TierDefinition[] = [
  { id: "regular", name: "Regular", rangeLabel: "Below 20M", passes: 10 },
  { id: "intermediate", name: "Intermediate", rangeLabel: "20M to below 40M", passes: 15 },
  { id: "advanced", name: "Advanced", rangeLabel: "40M–100M inclusive", passes: 20 },
  { id: "elite", name: "Elite", rangeLabel: "Above 100M", passes: 50 },
];

const TIER_BOUNDARIES = [
  { value: 20, label: "Regular / Intermediate (20M)" },
  { value: 40, label: "Intermediate / Advanced (40M)" },
  { value: 100, label: "Advanced / Elite (100M)" },
] as const;

const INITIAL_CALC_VALUES: CalculatorValues = {
  originState: "",
  inGameUsername: "",
  discordUsername: "",
  buildingPower: "",
  techPower: "",
  heroPower: "",
  modVehiclePower: "",
  t10Unlocked: false,
  destroyerEx: false,
};

const FIELD_CLASS =
  "w-full min-w-0 min-h-[48px] rounded-[var(--radius)] bg-[color-mix(in_srgb,currentColor_6%,transparent)] px-4 py-3 text-[length:var(--text-body)] leading-[1.4] text-foreground placeholder:text-muted-foreground/70 outline-none transition-shadow duration-[var(--dur-fast)] focus:shadow-[inset_0_0_0_1px_var(--accent)]";

const LABEL_CLASS = "text-[length:var(--text-small)] font-bold leading-[1.4] text-foreground/90";

function classifyTier(score: number): TierDefinition {
  if (score < 20) return TIER_DEFINITIONS[0];
  if (score < 40) return TIER_DEFINITIONS[1];
  if (score <= 100) return TIER_DEFINITIONS[2];
  return TIER_DEFINITIONS[3];
}

function findBoundaryWarning(score: number): BoundaryWarning | null {
  let closest: BoundaryWarning | null = null;
  for (const boundary of TIER_BOUNDARIES) {
    const distance = Math.abs(score - boundary.value);
    if (distance <= 5 && (!closest || distance < closest.distance)) {
      closest = { boundaryValue: boundary.value, label: boundary.label, distance };
    }
  }
  return closest;
}

function parsePowerField(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return parsed;
}

function formatMillions(value: number): string {
  return `${value >= 0 ? "" : "-"}${Math.abs(value).toFixed(2)}M`;
}

function formatSignedTerm(value: number): string {
  const sign = value >= 0 ? "+" : "-";
  return `${sign}${Math.abs(value).toFixed(2)}M`;
}

function scoreToPercent(score: number): number {
  const maxScale = 120;
  return Math.max(0, Math.min(100, (score / maxScale) * 100));
}

const MigrationIntelligenceCenter = ({
  title = "Migration Intelligence Center",
  subtitle = "Estimate your S1–S2 migration tier using the exact power formula, check boundary proximity, and send your State 778 application.",
  ariaLabel,
  className,
}: MigrationIntelligenceCenterProps) => {
  const id = useId();
  const reduce = useReducedMotion();
  const kit = useKitMotion();
  const resultRef = useRef<HTMLDivElement>(null);
  const applicationRef = useRef<HTMLDivElement>(null);
  const appFormRef = useRef<HTMLFormElement>(null);

  const { content } = useProtocolContent();
  const termsHref =
    content.siteSettings.termsHref && content.siteSettings.termsHref !== "#"
      ? content.siteSettings.termsHref
      : "/terms";
  const privacyHref =
    content.siteSettings.privacyHref && content.siteSettings.privacyHref !== "#"
      ? content.siteSettings.privacyHref
      : "/privacy";

  const [values, setValues] = useState<CalculatorValues>(INITIAL_CALC_VALUES);
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [savePhase, setSavePhase] = useState<"idle" | "saving" | "error">("idle");
  const [saveError, setSaveError] = useState("");
  const [calcError, setCalcError] = useState<string>("");
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [mobileTab, setMobileTab] = useState<"calculator" | "application">("calculator");
  const pendingSubmissionRef = useRef<{
    idempotencyKey: string;
    acceptedAt: string;
  } | null>(null);

  const [appOriginState, setAppOriginState] = useState("");
  const [appUsername, setAppUsername] = useState("");
  const [appDiscord, setAppDiscord] = useState("");
  const [appTargetAlliance, setAppTargetAlliance] = useState("");
  const [appWindow, setAppWindow] = useState("Next migration window");
  const [appNotes, setAppNotes] = useState("");

  const form = useSiteForm(() => {
    appFormRef.current?.reset();
    setAppTargetAlliance("");
    setAppNotes("");
  });

  useEffect(() => {
    const syncHash = () => {
      if (window.location.hash === "#migration-application") {
        setMobileTab("application");
        requestAnimationFrame(() => {
          applicationRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
        });
      }
    };
    const onSelectAlliance = (event: Event) => {
      const custom = event as CustomEvent<{ alliance?: string }>;
      if (custom.detail?.alliance) {
        setAppTargetAlliance(custom.detail.alliance);
      }
      setMobileTab("application");
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);
    window.addEventListener("protocol778:select-alliance", onSelectAlliance);
    return () => {
      window.removeEventListener("hashchange", syncHash);
      window.removeEventListener("protocol778:select-alliance", onSelectAlliance);
    };
  }, [reduce]);

  const updateField = <K extends keyof CalculatorValues>(key: K, value: CalculatorValues[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    pendingSubmissionRef.current = null;
    if (calcError) setCalcError("");
    if (saveError) setSaveError("");
    if (savePhase === "error") setSavePhase("idle");
  };

  const executeSaveAndReveal = async () => {
    if (!values.originState) {
      setCalcError("Select your origin state (769–784, excluding 778).");
      return;
    }
    const username = values.inGameUsername.trim();
    if (!username) {
      setCalcError("Enter your in-game username or nickname.");
      return;
    }
    const discord = values.discordUsername.trim();
    if (!discord) {
      setCalcError("Enter your Discord username.");
      return;
    }

    const buildingPower = parsePowerField(values.buildingPower);
    const techPower = parsePowerField(values.techPower);
    const heroPower = parsePowerField(values.heroPower);
    const modVehiclePower = parsePowerField(values.modVehiclePower);

    if (buildingPower === null || techPower === null || heroPower === null || modVehiclePower === null) {
      setCalcError("Enter valid non-negative power values in millions for all four account categories.");
      return;
    }

    if (!consentAccepted) {
      setCalcError(
        "Please accept the Terms and Conditions and Privacy Policy checkbox before calculating or saving your data.",
      );
      return;
    }

    const buildingTerm = buildingPower * 0.06;
    const techTerm = techPower * 0.06;
    const heroTerm = heroPower * 1.2;
    const modVehicleTerm = modVehiclePower * 1.1;
    const baseOffset = -45;
    const t10Bonus = values.t10Unlocked ? 16 : 0;
    const destroyerBonus = values.destroyerEx ? 43 : 0;

    // Exact formula: (Building Power + Tech Power) × 0.06 + Hero Power × 1.2 + Mod Vehicle Power × 1.1 - 45 + adjustments
    const score =
      (buildingPower + techPower) * 0.06 +
      heroPower * 1.2 +
      modVehiclePower * 1.1 +
      baseOffset +
      t10Bonus +
      destroyerBonus;
    const tier = classifyTier(score);
    const boundaryWarning = findBoundaryWarning(score);

    // Keep the exact same idempotency key & acceptance timestamp across retries of the same payload
    if (!pendingSubmissionRef.current) {
      pendingSubmissionRef.current = {
        idempotencyKey: createIdempotencyKey(),
        acceptedAt: new Date().toISOString(),
      };
    }

    const { idempotencyKey, acceptedAt } = pendingSubmissionRef.current;
    const consentRecord: MigrationConsentRecord = {
      accepted: true,
      acceptedAt,
      termsVersion: TERMS_VERSION,
      privacyVersion: PRIVACY_VERSION,
      statementText: CONSENT_STATEMENT_TEXT,
    };

    // Hide any prior score while saving the new candidate record so scores are never shown before save confirmation
    setCalcError("");
    setSaveError("");
    setResult(null);
    setSavePhase("saving");

    if (typeof window !== "undefined" && window.matchMedia("(max-width: 54.99rem)").matches) {
      requestAnimationFrame(() => {
        resultRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      });
    }

    const saveRes = await saveMigrationRecord({
      idempotencyKey,
      originState: values.originState,
      inGameUsername: username,
      discordUsername: discord,
      stats: {
        buildingPower,
        techPower,
        heroPower,
        modVehiclePower,
        t10Unlocked: values.t10Unlocked,
        destroyerEx: values.destroyerEx,
      },
      score,
      tierId: tier.id,
      tierName: tier.name,
      passes: tier.passes,
      breakdown: {
        buildingTerm,
        techTerm,
        heroTerm,
        modVehicleTerm,
        baseOffset,
        t10Bonus,
        destroyerBonus,
      },
      formulaVersion: FORMULA_VERSION,
      consent: consentRecord,
    });

    if (!saveRes.ok) {
      setSavePhase("error");
      setSaveError(saveRes.error);
      return;
    }

    setSavePhase("idle");
    pendingSubmissionRef.current = null;
    setResult({
      recordId: saveRes.record.id,
      savedAt: saveRes.record.updatedAt,
      deduplicated: saveRes.deduplicated,
      formulaVersion: saveRes.record.formulaVersion,
      consent: saveRes.record.consent,
      score,
      tier,
      buildingTerm,
      techTerm,
      heroTerm,
      modVehicleTerm,
      t10Bonus,
      destroyerBonus,
      baseOffset,
      boundaryWarning,
      snapshot: {
        originState: values.originState,
        inGameUsername: username,
        discordUsername: discord,
        buildingPower,
        techPower,
        heroPower,
        modVehiclePower,
        t10Unlocked: values.t10Unlocked,
        destroyerEx: values.destroyerEx,
      },
    });

    setAppOriginState(values.originState);
    setAppUsername(username);
    setAppDiscord(discord);
  };

  const handleCalculate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void executeSaveAndReveal();
  };

  const handleReset = () => {
    setValues(INITIAL_CALC_VALUES);
    setConsentAccepted(false);
    pendingSubmissionRef.current = null;
    setSavePhase("idle");
    setSaveError("");
    setCalcError("");
    setResult(null);
  };

  const handleProceedToApplication = () => {
    setMobileTab("application");
    requestAnimationFrame(() => {
      applicationRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    });
  };

  const activeTierIndex = useMemo(() => {
    if (!result) return -1;
    return TIER_DEFINITIONS.findIndex((item) => item.id === result.tier.id);
  }, [result]);

  return (
    <section
      aria-label={ariaLabel ?? title}
      data-surface="deep"
      className={cn(
        "relative isolate overflow-x-clip border-y border-accent/25 bg-deep py-[var(--section-space)] text-deep-foreground",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[28rem] bg-[radial-gradient(60%_100%_at_50%_0%,color-mix(in_srgb,var(--accent)_16%,transparent)_0%,transparent_72%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-accent to-transparent opacity-80"
      />
      <div className="mx-auto w-[var(--container)]">
        <div className="mx-auto flex max-w-[48rem] flex-col items-center gap-4 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-accent/55 bg-accent/15 px-4 py-1.5 text-[length:var(--text-small)] font-bold uppercase tracking-[0.08em] text-accent">
            <Shield className="size-3.5 shrink-0" aria-hidden="true" />
            <p className="leading-none">State 778 · First Migration Estimator</p>
          </div>
          <MaskedLineReveal
            tag="h2"
            text={title}
            from="110%"
            duration={0.6}
            stagger={0.04}
            ease={[0.16, 1, 0.3, 1]}
            className="text-balance text-[length:var(--text-h1)] leading-[1.06] [overflow-wrap:anywhere]"
          />
          <p className="max-w-[38rem] text-pretty text-[length:var(--text-body)] leading-[1.55] text-muted-foreground">{subtitle}</p>
        </div>

        <ul className="mx-auto mt-7 grid max-w-[54rem] grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-3">
          <li className="flex flex-col items-center justify-center rounded-[var(--radius)] border border-foreground/15 bg-muted/50 px-4 py-3 text-center">
            <span className="font-[family-name:var(--font-heading)] text-[length:var(--text-small)] uppercase tracking-[0.08em] text-accent">
              10 · 15 · 20 · 50 Passes
            </span>
            <span className="mt-0.5 text-[0.78rem] text-muted-foreground">Instant S1–S2 bracket estimate</span>
          </li>
          <li className="flex flex-col items-center justify-center rounded-[var(--radius)] border border-foreground/15 bg-muted/50 px-4 py-3 text-center">
            <span className="font-[family-name:var(--font-heading)] text-[length:var(--text-small)] uppercase tracking-[0.08em] text-accent">
              ±5M Boundary Alert
            </span>
            <span className="mt-0.5 text-[0.78rem] text-muted-foreground">Check risk before spending passes</span>
          </li>
          <li className="flex flex-col items-center justify-center rounded-[var(--radius)] border border-foreground/15 bg-muted/50 px-4 py-3 text-center">
            <span className="font-[family-name:var(--font-heading)] text-[length:var(--text-small)] uppercase tracking-[0.08em] text-accent">
              Direct First-Wave Intake
            </span>
            <span className="mt-0.5 text-[0.78rem] text-muted-foreground">Score attaches straight to application</span>
          </li>
        </ul>

        {/* Mobile / tablet tab switcher */}
        <div className="mt-8 grid grid-cols-2 gap-2 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/60 p-1.5 lg:hidden" role="tablist" aria-label="Migration center views">
          <button
            type="button"
            role="tab"
            id={`${id}-tab-calc`}
            aria-selected={mobileTab === "calculator"}
            aria-controls={`${id}-panel-calc`}
            onClick={() => setMobileTab("calculator")}
            className={cn(
              "flex min-h-[48px] items-center justify-center gap-2 rounded-[var(--radius)] px-3 py-2 font-[family-name:var(--font-heading)] text-[length:var(--text-small)] uppercase leading-none tracking-[0.03em] transition-colors duration-200",
              mobileTab === "calculator" ? "bg-accent text-accent-foreground" : "text-foreground/80 hover:text-foreground",
            )}
          >
            <span>01 Calculator</span>
          </button>
          <button
            type="button"
            role="tab"
            id={`${id}-tab-app`}
            aria-selected={mobileTab === "application"}
            aria-controls={`${id}-panel-app`}
            onClick={() => setMobileTab("application")}
            className={cn(
              "flex min-h-[48px] flex-wrap items-center justify-center gap-x-1.5 gap-y-1 rounded-[var(--radius)] px-2 py-2 font-[family-name:var(--font-heading)] text-[length:var(--text-small)] uppercase leading-none tracking-[0.03em] transition-colors duration-200 sm:px-3",
              mobileTab === "application" ? "bg-accent text-accent-foreground" : "text-foreground/80 hover:text-foreground",
            )}
          >
            <span>02 Application</span>
            {result && (
              <span
                className={cn(
                  "shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 font-sans text-[0.7rem] font-bold normal-case tabular-nums",
                  mobileTab === "application" ? "bg-accent-foreground/15 text-accent-foreground" : "bg-accent/20 text-accent",
                )}
              >
                {result.tier.passes} passes
              </span>
            )}
          </button>
        </div>

        {/* Desktop always shows both stacked cleanly; mobile/tablet shows active tab */}
        <div
          id={`${id}-panel-calc`}
          role="tabpanel"
          aria-labelledby={`${id}-tab-calc`}
          className={cn("mt-8 lg:mt-[clamp(3rem,5vw,4.5rem)]", mobileTab !== "calculator" && "hidden lg:block")}
        >
          <motion.div
            initial={reduce ? false : { opacity: 0, y: kit.distance }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -10% 0px" }}
            transition={{ duration: 0.7, ease: kit.ease }}
            className="grid grid-cols-1 border-t border-foreground/15 lg:grid-cols-12 lg:border-b lg:border-r"
          >
            {/* Left: Calculator Form */}
            <form
              onSubmit={handleCalculate}
              noValidate
              className="relative flex min-w-0 flex-col gap-8 border-b border-foreground/15 px-4 py-6 sm:px-6 sm:py-8 lg:col-span-7 lg:border-b-0 lg:border-l lg:p-10"
            >
              <div aria-hidden="true" className="absolute inset-x-0 -top-px h-1 bg-accent" />

              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[length:var(--text-small)] uppercase tracking-[0.08em] text-accent">Step 01</p>
                  <h3 className="mt-1 text-[length:var(--text-h3)] leading-[1.1]">Migration Tier Calculator</h3>
                </div>
                <div aria-hidden="true" className="mt-1 grid size-[0.9rem] shrink-0 grid-cols-2 grid-rows-2">
                  <div className="bg-accent" />
                  <div />
                  <div />
                  <div className="bg-accent" />
                </div>
              </div>

              {/* Contact details */}
              <div className="flex flex-col gap-4">
                <p className="border-b border-foreground/10 pb-2 text-[length:var(--text-small)] uppercase tracking-[0.08em] text-muted-foreground">
                  Contact details (required)
                </p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex min-w-0 flex-col gap-2 sm:col-span-2">
                    <label htmlFor={`${id}-origin-state`} className={LABEL_CLASS}>
                      Origin State
                    </label>
                    <div className="relative">
                      <select
                        id={`${id}-origin-state`}
                        name="originState"
                        value={values.originState}
                        onChange={(e) => updateField("originState", e.target.value)}
                        required
                        className={cn(FIELD_CLASS, "cursor-pointer appearance-none bg-muted pr-10")}
                      >
                        <option value="" className="bg-muted text-foreground">
                          Select state (769–784, excluding 778)
                        </option>
                        {ORIGIN_STATES.map((state) => (
                          <option key={state} value={String(state)} className="bg-muted text-foreground">
                            State {state}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                    </div>
                  </div>

                  <div className="flex min-w-0 flex-col gap-2">
                    <label htmlFor={`${id}-ign`} className={LABEL_CLASS}>
                      In-game Username / Nickname
                    </label>
                    <input
                      id={`${id}-ign`}
                      name="inGameUsername"
                      type="text"
                      autoComplete="nickname"
                      placeholder="e.g. GhostCommander"
                      value={values.inGameUsername}
                      onChange={(e) => updateField("inGameUsername", e.target.value)}
                      required
                      className={FIELD_CLASS}
                    />
                  </div>

                  <div className="flex min-w-0 flex-col gap-2">
                    <label htmlFor={`${id}-discord`} className={LABEL_CLASS}>
                      Discord Username
                    </label>
                    <input
                      id={`${id}-discord`}
                      name="discordUsername"
                      type="text"
                      autoComplete="username"
                      placeholder="e.g. commander_778"
                      value={values.discordUsername}
                      onChange={(e) => updateField("discordUsername", e.target.value)}
                      required
                      className={FIELD_CLASS}
                    />
                  </div>
                </div>
              </div>

              {/* Account statistics */}
              <div className="flex flex-col gap-4">
                <p className="border-b border-foreground/10 pb-2 text-[length:var(--text-small)] uppercase tracking-[0.08em] text-muted-foreground">
                  Account statistics (in millions)
                </p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex min-w-0 flex-col gap-2">
                    <label htmlFor={`${id}-building`} className={LABEL_CLASS}>
                      Building Power (M)
                    </label>
                    <input
                      id={`${id}-building`}
                      name="buildingPower"
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="any"
                      placeholder="0.00"
                      value={values.buildingPower}
                      onChange={(e) => updateField("buildingPower", e.target.value)}
                      required
                      className={cn(FIELD_CLASS, "tabular-nums")}
                    />
                  </div>

                  <div className="flex min-w-0 flex-col gap-2">
                    <label htmlFor={`${id}-tech`} className={LABEL_CLASS}>
                      Tech Power (M)
                    </label>
                    <input
                      id={`${id}-tech`}
                      name="techPower"
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="any"
                      placeholder="0.00"
                      value={values.techPower}
                      onChange={(e) => updateField("techPower", e.target.value)}
                      required
                      className={cn(FIELD_CLASS, "tabular-nums")}
                    />
                  </div>

                  <div className="flex min-w-0 flex-col gap-2">
                    <label htmlFor={`${id}-hero`} className={LABEL_CLASS}>
                      Hero Power (M)
                    </label>
                    <input
                      id={`${id}-hero`}
                      name="heroPower"
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="any"
                      placeholder="0.00"
                      value={values.heroPower}
                      onChange={(e) => updateField("heroPower", e.target.value)}
                      required
                      className={cn(FIELD_CLASS, "tabular-nums")}
                    />
                  </div>

                  <div className="flex min-w-0 flex-col gap-2">
                    <label htmlFor={`${id}-mod-vehicle`} className={LABEL_CLASS}>
                      Mod Vehicle Power (M)
                    </label>
                    <input
                      id={`${id}-mod-vehicle`}
                      name="modVehiclePower"
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="any"
                      placeholder="0.00"
                      value={values.modVehiclePower}
                      onChange={(e) => updateField("modVehiclePower", e.target.value)}
                      required
                      className={cn(FIELD_CLASS, "tabular-nums")}
                    />
                  </div>
                </div>

                {/* Binary Unlock Toggles */}
                <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
                  <div className="flex flex-col gap-2">
                    <span id={`${id}-t10-label`} className={LABEL_CLASS}>
                      T10 unlocked <span className="font-normal text-muted-foreground">(+16M)</span>
                    </span>
                    <div role="group" aria-labelledby={`${id}-t10-label`} className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        aria-pressed={!values.t10Unlocked}
                        onClick={() => updateField("t10Unlocked", false)}
                        className={cn(
                          "min-h-[48px] rounded-[var(--radius)] border px-4 text-[length:var(--text-body)] font-bold transition-colors duration-200",
                          !values.t10Unlocked
                            ? "border-foreground bg-foreground/15 text-foreground"
                            : "border-foreground/15 text-muted-foreground hover:border-foreground/40 hover:text-foreground",
                        )}
                      >
                        No
                      </button>
                      <button
                        type="button"
                        aria-pressed={values.t10Unlocked}
                        onClick={() => updateField("t10Unlocked", true)}
                        className={cn(
                          "min-h-[48px] rounded-[var(--radius)] border px-4 text-[length:var(--text-body)] font-bold transition-colors duration-200",
                          values.t10Unlocked
                            ? "border-accent bg-accent text-accent-foreground"
                            : "border-foreground/15 text-muted-foreground hover:border-accent/50 hover:text-foreground",
                        )}
                      >
                        Yes
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <span id={`${id}-destroyer-label`} className={LABEL_CLASS}>
                      Destroyer EX <span className="font-normal text-muted-foreground">(+43M)</span>
                    </span>
                    <div role="group" aria-labelledby={`${id}-destroyer-label`} className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        aria-pressed={!values.destroyerEx}
                        onClick={() => updateField("destroyerEx", false)}
                        className={cn(
                          "min-h-[48px] rounded-[var(--radius)] border px-4 text-[length:var(--text-body)] font-bold transition-colors duration-200",
                          !values.destroyerEx
                            ? "border-foreground bg-foreground/15 text-foreground"
                            : "border-foreground/15 text-muted-foreground hover:border-foreground/40 hover:text-foreground",
                        )}
                      >
                        No
                      </button>
                      <button
                        type="button"
                        aria-pressed={values.destroyerEx}
                        onClick={() => updateField("destroyerEx", true)}
                        className={cn(
                          "min-h-[48px] rounded-[var(--radius)] border px-4 text-[length:var(--text-body)] font-bold transition-colors duration-200",
                          values.destroyerEx
                            ? "border-accent bg-accent text-accent-foreground"
                            : "border-foreground/15 text-muted-foreground hover:border-accent/50 hover:text-foreground",
                        )}
                      >
                        Yes
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Mandatory consent */}
              <div className="flex flex-col gap-2.5 rounded-[var(--radius)] border border-foreground/15 bg-background/40 p-4">
                <label
                  htmlFor={`${id}-consent`}
                  className="flex cursor-pointer items-start gap-3 text-[length:var(--text-small)] leading-[1.5] text-foreground/90"
                >
                  <input
                    id={`${id}-consent`}
                    name="consentAccepted"
                    type="checkbox"
                    required
                    checked={consentAccepted}
                    onChange={(e) => {
                      setConsentAccepted(e.target.checked);
                      if (calcError) setCalcError("");
                    }}
                    className="mt-1 size-4 shrink-0 cursor-pointer accent-accent"
                  />
                  <span>
                    I agree to the{" "}
                    <a
                      href={termsHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-accent underline underline-offset-4 hover:opacity-85"
                    >
                      Terms and Conditions
                    </a>{" "}
                    and{" "}
                    <a
                      href={privacyHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-accent underline underline-offset-4 hover:opacity-85"
                    >
                      Privacy Policy
                    </a>
                    . I understand that my account information will be stored by PROTOCOL 778 for migration assessment and recruitment purposes.{" "}
                    <span className="font-bold text-accent">*</span>
                  </span>
                </label>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pl-7 text-[0.72rem] text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Lock className="size-3 shrink-0 text-accent" aria-hidden="true" />
                    <span>Required before score reveal</span>
                  </span>
                  <span className="tabular-nums">
                    Terms v{TERMS_VERSION} · Privacy v{PRIVACY_VERSION} · Formula {FORMULA_VERSION}
                  </span>
                </div>
              </div>

              {calcError && (
                <div role="alert" className="flex items-start gap-3 rounded-[var(--radius)] border border-destructive/50 bg-destructive/10 px-4 py-3 text-[length:var(--text-small)] text-foreground">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
                  <p className="leading-[1.4]">{calcError}</p>
                </div>
              )}

              {saveError && savePhase === "error" && (
                <div role="alert" className="flex flex-col gap-3 rounded-[var(--radius)] border border-destructive/50 bg-destructive/10 px-4 py-3 text-[length:var(--text-small)] text-foreground sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
                    <p className="leading-[1.4]">
                      {saveError} Your Migration Score stays hidden until the record is saved.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void executeSaveAndReveal()}
                    className="btn-secondary min-h-[40px] shrink-0 px-3 text-[0.75rem]"
                  >
                    <RotateCcw className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>Retry Save</span>
                  </button>
                </div>
              )}

              <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
                <button
                  type="submit"
                  disabled={savePhase === "saving"}
                  className={cn(
                    "btn-primary group min-h-[52px] w-full sm:w-auto sm:flex-1",
                    (!consentAccepted || savePhase === "saving") && "opacity-75",
                  )}
                >
                  {savePhase === "saving" ? (
                    <>
                      <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden="true" />
                      <span>Saving candidate record...</span>
                    </>
                  ) : (
                    <NickhoRollLabel text="Calculate my migration tier" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={savePhase === "saving"}
                  className="btn-secondary group min-h-[52px] w-full sm:w-auto"
                >
                  <RotateCcw className="size-4 shrink-0" aria-hidden="true" />
                  <NickhoRollLabel text="Reset" />
                </button>
              </div>
              <p className="text-[0.74rem] leading-[1.45] text-muted-foreground">
                Your data is saved before the Migration Score is revealed. In this preview, records are stored locally in this browser and appear in the Admin Verification Log.
              </p>
            </form>

            {/* Right: Live Intelligence Readout */}
            <div
              ref={resultRef}
              aria-live="polite"
              className="relative flex min-w-0 flex-col justify-between gap-6 bg-muted/40 px-4 py-6 sm:px-6 sm:py-8 lg:col-span-5 lg:border-l lg:border-foreground/15 lg:p-10"
            >
              <div aria-hidden="true" className="absolute inset-x-0 -top-px hidden h-px bg-foreground/40 lg:block" />

              <AnimatePresence mode="wait">
                {savePhase === "saving" ? (
                  <motion.div
                    key="saving"
                    initial={reduce ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.25 }}
                    className="flex flex-1 flex-col items-center justify-center gap-4 py-12 text-center"
                  >
                    <div className="flex size-14 items-center justify-center rounded-full border border-accent/40 bg-accent/10">
                      <Loader2 className="size-6 animate-spin text-accent" aria-hidden="true" />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <p className="text-[length:var(--text-small)] uppercase tracking-[0.08em] text-accent">
                        Recording submission
                      </p>
                      <h3 className="text-[length:var(--text-h3)] leading-[1.1]">
                        Saving Before Reveal
                      </h3>
                      <p className="max-w-[30ch] text-pretty text-[length:var(--text-small)] leading-[1.5] text-muted-foreground">
                        Storing your account statistics, consent timestamp, and policy versions before displaying your Migration Score.
                      </p>
                    </div>
                  </motion.div>
                ) : savePhase === "error" ? (
                  <motion.div
                    key="save-error"
                    initial={reduce ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.25 }}
                    className="flex flex-1 flex-col items-center justify-center gap-4 py-12 text-center"
                  >
                    <div className="flex size-14 items-center justify-center rounded-full border border-destructive/50 bg-destructive/15">
                      <AlertTriangle className="size-6 text-destructive" aria-hidden="true" />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <p className="text-[length:var(--text-small)] uppercase tracking-[0.08em] text-destructive">
                        Save failed
                      </p>
                      <h3 className="text-[length:var(--text-h3)] leading-[1.1]">
                        Score Locked Until Saved
                      </h3>
                      <p className="max-w-[34ch] text-pretty text-[length:var(--text-small)] leading-[1.5] text-muted-foreground">
                        {saveError || "Your record could not be confirmed. Retry safely without creating duplicates."}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void executeSaveAndReveal()}
                      className="btn-primary min-h-[46px] px-5 text-[0.85rem]"
                    >
                      <RotateCcw className="size-4 shrink-0" aria-hidden="true" />
                      <span>Retry Without Duplicate</span>
                    </button>
                  </motion.div>
                ) : result ? (
                  <motion.div
                    key={`result-${result.recordId}-${result.score.toFixed(2)}-${result.tier.id}`}
                    initial={reduce ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0, y: -8 }}
                    transition={{ duration: 0.35, ease: kit.ease }}
                    className="flex flex-col gap-6"
                  >
                    <div className="flex items-start gap-2.5 rounded-[var(--radius)] border border-accent/45 bg-accent/10 px-3.5 py-2.5 text-[0.74rem] leading-[1.45] text-foreground">
                      <Check className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="font-bold text-accent">
                          Record Saved · {result.recordId}
                          {result.deduplicated ? " (deduplicated)" : ""}
                        </p>
                        <p className="text-muted-foreground">
                          Consent logged {formatDateTime(result.consent.acceptedAt)} · Terms v{result.consent.termsVersion} · Privacy v{result.consent.privacyVersion} · {result.formulaVersion}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start justify-between gap-4 border-b border-foreground/10 pb-4">
                      <div>
                        <p className="text-[length:var(--text-small)] uppercase tracking-[0.08em] text-accent">Calculated estimate</p>
                        <h3 className="mt-1 text-[length:var(--text-h2)] leading-[1] text-foreground">{result.tier.name} Tier</h3>
                        <p className="mt-1 text-[length:var(--text-small)] text-muted-foreground">
                          State {result.snapshot.originState} · {result.snapshot.inGameUsername}
                        </p>
                      </div>
                      <div className="shrink-0 rounded-[var(--radius)] border border-accent bg-accent/15 px-3 py-2 text-center">
                        <p className="font-[family-name:var(--font-heading)] text-[length:var(--text-h2)] leading-none tabular-nums text-accent">
                          {result.tier.passes}
                        </p>
                        <p className="mt-1 text-[0.7rem] uppercase tracking-[0.06em] text-foreground/80">Passes</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-[length:var(--text-small)] uppercase tracking-[0.06em] text-muted-foreground">Migration Score</p>
                      <div className="mt-1 flex items-baseline gap-2">
                        <NickhoOdometer
                          key={`score-${result.score.toFixed(2)}`}
                          value={result.score.toFixed(2)}
                          suffix="M"
                          duration={0.9}
                          stagger={0.04}
                          className="font-[family-name:var(--font-heading)] text-[clamp(2.75rem,2rem+2vw,4rem)] uppercase tabular-nums text-foreground"
                        />
                      </div>
                    </div>

                    {/* Visual S1-S2 Tier Scale */}
                    <div className="flex flex-col gap-2">
                      <div className="relative h-2 w-full">
                        <div className="relative h-full w-full overflow-hidden rounded-full bg-foreground/10">
                          <div className="absolute inset-y-0 left-0 w-[16.66%] border-r border-background/80 bg-foreground/20" />
                          <div className="absolute inset-y-0 left-[16.66%] w-[16.67%] border-r border-background/80 bg-foreground/30" />
                          <div className="absolute inset-y-0 left-[33.33%] w-[50%] border-r border-background/80 bg-accent/35" />
                          <div className="absolute inset-y-0 left-[83.33%] right-0 bg-accent/65" />
                        </div>
                        <motion.div
                          initial={reduce ? false : { left: "0%" }}
                          animate={{ left: `${scoreToPercent(result.score)}%` }}
                          transition={{ duration: 0.6, ease: kit.ease }}
                          className="pointer-events-none absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background bg-foreground"
                        />
                      </div>
                      <div className="relative h-4 text-[0.7rem] leading-none tabular-nums text-muted-foreground">
                        <span className="absolute left-0 top-0 whitespace-nowrap">0M</span>
                        <span className="absolute left-[16.66%] top-0 -translate-x-1/2 whitespace-nowrap">20M</span>
                        <span className="absolute left-[33.33%] top-0 -translate-x-1/2 whitespace-nowrap">40M</span>
                        <span className="absolute left-[83.33%] top-0 -translate-x-1/2 whitespace-nowrap">100M+</span>
                      </div>
                    </div>

                    {/* Boundary Warning (within 5M) */}
                    {result.boundaryWarning && (
                      <div role="status" className="flex items-start gap-3 rounded-[var(--radius)] border border-accent/60 bg-accent/10 px-4 py-3 text-[length:var(--text-small)] text-foreground">
                        <AlertTriangle className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                        <div className="flex flex-col gap-1">
                          <p className="font-bold leading-[1.3]">Near tier boundary</p>
                          <p className="leading-[1.4] text-foreground/85">
                            Your estimate is <span className="font-bold tabular-nums">{result.boundaryWarning.distance.toFixed(2)}M</span> from the{" "}
                            {result.boundaryWarning.label} threshold. Your calculated tier remains <span className="font-bold">{result.tier.name}</span> ({result.tier.passes} passes).
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Exact Formula Breakdown */}
                    <div className="flex flex-col gap-2 border-t border-foreground/10 pt-4 text-[length:var(--text-small)]">
                      <p className="uppercase tracking-[0.06em] text-muted-foreground">Formula breakdown</p>
                      <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1.5 tabular-nums">
                        <dt className="text-muted-foreground">Building × 0.06</dt>
                        <dd className="text-right text-foreground">{formatSignedTerm(result.buildingTerm)}</dd>
                        <dt className="text-muted-foreground">Tech × 0.06</dt>
                        <dd className="text-right text-foreground">{formatSignedTerm(result.techTerm)}</dd>
                        <dt className="text-muted-foreground">Hero × 1.2</dt>
                        <dd className="text-right text-foreground">{formatSignedTerm(result.heroTerm)}</dd>
                        <dt className="text-muted-foreground">Mod Vehicle × 1.1</dt>
                        <dd className="text-right text-foreground">{formatSignedTerm(result.modVehicleTerm)}</dd>
                        <dt className="text-muted-foreground">Base offset</dt>
                        <dd className="text-right text-foreground">{formatSignedTerm(result.baseOffset)}</dd>
                        <dt className="text-muted-foreground">T10 unlocked</dt>
                        <dd className="text-right text-foreground">{result.t10Bonus > 0 ? `+${result.t10Bonus.toFixed(2)}M` : "0.00M"}</dd>
                        <dt className="text-muted-foreground">Destroyer EX</dt>
                        <dd className="text-right text-foreground">{result.destroyerBonus > 0 ? `+${result.destroyerBonus.toFixed(2)}M` : "0.00M"}</dd>
                        <dt className="border-t border-foreground/15 pt-1.5 font-bold text-foreground">Total Migration Score</dt>
                        <dd className="border-t border-foreground/15 pt-1.5 text-right font-bold text-accent">{formatMillions(result.score)}</dd>
                      </dl>
                    </div>

                    <button type="button" onClick={handleProceedToApplication} className="btn-primary group min-h-[52px] w-full">
                      <NickhoRollLabel text="Continue to application" />
                      <ChevronRight className="size-4 shrink-0" aria-hidden="true" />
                    </button>
                  </motion.div>
                ) : (
                  <motion.div
                    key="placeholder"
                    initial={reduce ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={reduce ? undefined : { opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="flex flex-col gap-6"
                  >
                    <div>
                      <p className="text-[length:var(--text-small)] uppercase tracking-[0.08em] text-muted-foreground">Readout awaiting input</p>
                      <h3 className="mt-1 text-[length:var(--text-h3)] leading-[1.1]">S1–S2 Tier Classification</h3>
                      <p className="mt-2 text-pretty text-[length:var(--text-small)] leading-[1.5] text-muted-foreground">
                        Fill in your origin state, contact handles, and power values in millions, then select <span className="text-foreground">Calculate my migration tier</span>.
                      </p>
                    </div>

                    <ul className="divide-y divide-foreground/10 border-y border-foreground/10">
                      {TIER_DEFINITIONS.map((tier) => (
                        <li key={tier.id} className="flex items-center justify-between gap-4 py-3">
                          <div className="min-w-0">
                            <p className="font-bold text-foreground">{tier.name}</p>
                            <p className="text-[length:var(--text-small)] text-muted-foreground">{tier.rangeLabel}</p>
                          </div>
                          <p className="shrink-0 whitespace-nowrap font-[family-name:var(--font-heading)] text-[length:var(--text-h3)] uppercase tabular-nums text-accent">
                            {tier.passes} Passes
                          </p>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Always-visible Tier Reference + Disclaimer */}
              <div className="flex flex-col gap-4">
                {result && (
                  <ul className="grid grid-cols-2 gap-2">
                    {TIER_DEFINITIONS.map((tier, idx) => {
                      const active = idx === activeTierIndex;
                      return (
                        <li
                          key={tier.id}
                          className={cn(
                            "rounded-[var(--radius)] border px-3 py-2 text-[length:var(--text-small)] transition-colors",
                            active ? "border-accent bg-accent/15 text-foreground" : "border-foreground/10 text-muted-foreground",
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className={cn("font-bold", active && "text-accent")}>{tier.name}</span>
                            <span className="tabular-nums">{tier.passes}</span>
                          </div>
                          <p className="text-[0.72rem] leading-[1.3] opacity-80">{tier.rangeLabel}</p>
                        </li>
                      );
                    })}
                  </ul>
                )}

                <div className="flex items-start gap-2.5 border-t border-foreground/10 pt-4 text-[length:var(--text-small)] leading-[1.45] text-muted-foreground">
                  <Info className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                  <p>
                    This is an empirical estimate, not an official game formula. The in-game result is authoritative.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Step 02: Migration Application Form */}
        <div id="migration-application" className="scroll-mt-24">
        <div
          ref={applicationRef}
          id={`${id}-panel-app`}
          role="tabpanel"
          aria-labelledby={`${id}-tab-app`}
          className={cn("mt-8 lg:mt-[clamp(2.5rem,4vw,3.5rem)]", mobileTab !== "application" && "hidden lg:block")}
        >
          <motion.div
            initial={reduce ? false : { opacity: 0, y: kit.distance }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -10% 0px" }}
            transition={{ duration: 0.7, ease: kit.ease }}
            className="relative grid grid-cols-1 gap-x-[clamp(2rem,4vw,4rem)] gap-y-8 border border-foreground/15 bg-muted/30 px-4 py-6 sm:px-6 sm:py-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:p-10"
          >
            <div aria-hidden="true" className="absolute inset-x-0 -top-px h-px bg-accent/70" />

            <div className="flex min-w-0 flex-col gap-4">
              <div>
                <p className="text-[length:var(--text-small)] uppercase tracking-[0.08em] text-accent">Step 02</p>
                <h3 className="mt-1 text-[length:var(--text-h2)] leading-[1.05]">Migration Application</h3>
              </div>
              <p className="max-w-[28em] text-pretty text-[length:var(--text-body)] leading-[1.5] text-muted-foreground">
                Send your migration request to State 778 coordinators. Calculated tier details attach automatically when you run the calculator above.
              </p>

              {result ? (
                <div className="mt-2 flex flex-col gap-2 rounded-[var(--radius)] border border-accent/40 bg-accent/10 p-4 text-[length:var(--text-small)]">
                  <div className="flex items-center gap-2 font-bold text-accent">
                    <Check className="size-4 shrink-0" aria-hidden="true" />
                    <span>Calculator snapshot attached</span>
                  </div>
                  <p className="leading-[1.4] text-foreground tabular-nums">
                    {result.tier.name} Tier · {result.tier.passes} Passes · Score {formatMillions(result.score)}
                  </p>
                  <p className="text-muted-foreground">
                    State {result.snapshot.originState} · {result.snapshot.inGameUsername} ({result.snapshot.discordUsername})
                  </p>
                </div>
              ) : (
                <div className="mt-2 rounded-[var(--radius)] border border-foreground/15 px-4 py-3 text-[length:var(--text-small)] leading-[1.45] text-muted-foreground">
                  Tip: run the Migration Tier Calculator first to auto-fill your origin state, handles, score, and estimated passes.
                </div>
              )}

              <p className="mt-auto pt-2 text-[length:var(--text-small)] leading-[1.45] text-muted-foreground">
                State 778 coordinators review each submission and follow up via Discord.
              </p>
            </div>

            <form ref={appFormRef} onSubmit={form.onSubmit} className="grid min-w-0 grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
              {form.honeypot}
              <input type="hidden" name="verificationRecordId" value={result?.recordId ?? ""} />
              <input type="hidden" name="formulaVersion" value={result?.formulaVersion ?? FORMULA_VERSION} />
              <input type="hidden" name="consentAccepted" value={result ? "Yes" : "No"} />
              <input type="hidden" name="consentAcceptedAt" value={result?.consent.acceptedAt ?? ""} />
              <input type="hidden" name="termsVersion" value={result?.consent.termsVersion ?? TERMS_VERSION} />
              <input type="hidden" name="privacyVersion" value={result?.consent.privacyVersion ?? PRIVACY_VERSION} />
              <input type="hidden" name="calculatedTier" value={result?.tier.name ?? "Not calculated"} />
              <input type="hidden" name="migrationScore" value={result ? result.score.toFixed(2) : ""} />
              <input type="hidden" name="migrationPasses" value={result ? String(result.tier.passes) : ""} />
              <input type="hidden" name="buildingPower" value={result ? String(result.snapshot.buildingPower) : ""} />
              <input type="hidden" name="techPower" value={result ? String(result.snapshot.techPower) : ""} />
              <input type="hidden" name="heroPower" value={result ? String(result.snapshot.heroPower) : ""} />
              <input type="hidden" name="modVehiclePower" value={result ? String(result.snapshot.modVehiclePower) : ""} />
              <input type="hidden" name="t10Unlocked" value={result ? (result.snapshot.t10Unlocked ? "Yes" : "No") : ""} />
              <input type="hidden" name="destroyerEx" value={result ? (result.snapshot.destroyerEx ? "Yes" : "No") : ""} />

              <div className="flex min-w-0 flex-col gap-2">
                <label htmlFor={`${id}-app-origin`} className={LABEL_CLASS}>
                  Origin State
                </label>
                <div className="relative">
                  <select
                    id={`${id}-app-origin`}
                    name="originState"
                    value={appOriginState}
                    onChange={(e) => setAppOriginState(e.target.value)}
                    required
                    className={cn(FIELD_CLASS, "cursor-pointer appearance-none bg-muted pr-10")}
                  >
                    <option value="" className="bg-muted text-foreground">
                      Select state
                    </option>
                    {ORIGIN_STATES.map((state) => (
                      <option key={state} value={String(state)} className="bg-muted text-foreground">
                        State {state}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                </div>
              </div>

              <div className="flex min-w-0 flex-col gap-2">
                <label htmlFor={`${id}-app-window`} className={LABEL_CLASS}>
                  Migration timeline
                </label>
                <div className="relative">
                  <select
                    id={`${id}-app-window`}
                    name="migrationWindow"
                    value={appWindow}
                    onChange={(e) => setAppWindow(e.target.value)}
                    className={cn(FIELD_CLASS, "cursor-pointer appearance-none bg-muted pr-10")}
                  >
                    <option value="Next migration window" className="bg-muted text-foreground">
                      Next migration window
                    </option>
                    <option value="Ready immediately" className="bg-muted text-foreground">
                      Ready immediately
                    </option>
                    <option value="Exploring options" className="bg-muted text-foreground">
                      Exploring options
                    </option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                </div>
              </div>

              <div className="flex min-w-0 flex-col gap-2">
                <label htmlFor={`${id}-app-ign`} className={LABEL_CLASS}>
                  In-game Username / Nickname
                </label>
                <input
                  id={`${id}-app-ign`}
                  name="inGameUsername"
                  type="text"
                  autoComplete="nickname"
                  placeholder="Your in-game name"
                  value={appUsername}
                  onChange={(e) => setAppUsername(e.target.value)}
                  required
                  className={FIELD_CLASS}
                />
              </div>

              <div className="flex min-w-0 flex-col gap-2">
                <label htmlFor={`${id}-app-discord`} className={LABEL_CLASS}>
                  Discord Username
                </label>
                <input
                  id={`${id}-app-discord`}
                  name="discordUsername"
                  type="text"
                  autoComplete="username"
                  placeholder="Your Discord handle"
                  value={appDiscord}
                  onChange={(e) => setAppDiscord(e.target.value)}
                  required
                  className={FIELD_CLASS}
                />
              </div>

              <div className="flex min-w-0 flex-col gap-2 sm:col-span-2">
                <label htmlFor={`${id}-app-alliance`} className={LABEL_CLASS}>
                  Preferred alliance
                </label>
                <input
                  id={`${id}-app-alliance`}
                  name="targetAlliance"
                  type="text"
                  placeholder="Enter your target alliance or write 'Open to recommendations'"
                  value={appTargetAlliance}
                  onChange={(e) => setAppTargetAlliance(e.target.value)}
                  required
                  className={FIELD_CLASS}
                />
              </div>

              <div className="flex min-w-0 flex-col gap-2 sm:col-span-2">
                <label htmlFor={`${id}-app-notes`} className={LABEL_CLASS}>
                  Application notes
                </label>
                <textarea
                  id={`${id}-app-notes`}
                  name="notes"
                  rows={4}
                  placeholder="Share your goals, playstyle, or any questions for State 778 coordinators."
                  value={appNotes}
                  onChange={(e) => setAppNotes(e.target.value)}
                  className={cn(FIELD_CLASS, "resize-y")}
                />
              </div>

              <div className="flex flex-col items-start gap-3 pt-2 sm:col-span-2">
                <button
                  type="submit"
                  disabled={form.sent || form.sending}
                  aria-live="polite"
                  className="btn-primary group min-h-[52px] w-full sm:w-auto"
                >
                  <NickhoRollLabel
                    text={
                      form.sending
                        ? "Submitting application..."
                        : form.sent
                          ? "Application submitted"
                          : form.failed
                            ? "Retry application"
                            : "Submit migration application"
                    }
                  />
                </button>
                {form.sent && (
                  <p role="status" className="text-[length:var(--text-small)] leading-[1.4] text-accent">
                    Your State 778 migration application has been recorded. Coordinators will follow up on Discord.
                  </p>
                )}
                {form.failed && (
                  <p role="alert" className="text-[length:var(--text-small)] leading-[1.4] text-destructive">
                    {form.error || "Application could not be sent. Please try again."}
                  </p>
                )}
              </div>
            </form>
          </motion.div>
        </div>
        </div>
      </div>
    </section>
  );
};

export default MigrationIntelligenceCenter;
