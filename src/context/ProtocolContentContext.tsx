import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  DEFAULT_PROTOCOL_CONTENT,
  type AllianceContact,
  type AlliancesGalleryContent,
  type CommunityShowcaseContent,
  type ContactCardContent,
  type FaqCategory,
  type FaqItem,
  type HeroSectionContent,
  type JourneyStep,
  type MetricsOverviewContent,
  type MigrationCenterHeaderContent,
  type PlanStepsSectionContent,
  type PlayerStory,
  type ProtocolContentData,
  type SectionVisibility,
  type SiteSettingsContent,
  type StateMigrationGuideContent,
  type StatementSectionContent,
  type TierReferenceContent,
} from "@/data/protocolContent";
import {
  ProtocolContentContext,
  type ContentSnapshot,
  type ImportInspection,
} from "@/context/useProtocolContent";

const STORAGE_KEY = "protocol778:content:v4";
const LEGACY_STORAGE_KEY_V3 = "protocol778:content:v3";
const SNAPSHOTS_KEY = "protocol778:snapshots:v1";
const META_KEY = "protocol778:content-meta:v1";
const MAX_HISTORY = 40;
const MAX_SNAPSHOTS = 15;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

function asBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function byteLength(text: string): number {
  try {
    return new Blob([text]).size;
  } catch {
    return text.length * 2;
  }
}

function mergeStoredContent(raw: unknown, base: ProtocolContentData = DEFAULT_PROTOCOL_CONTENT): ProtocolContentData {
  if (!isRecord(raw)) return base;

  const visRaw = isRecord(raw.sectionVisibility) ? raw.sectionVisibility : {};
  const sectionVisibility: SectionVisibility = {
    hero: asBoolean(visRaw.hero, base.sectionVisibility.hero),
    statement: asBoolean(visRaw.statement, base.sectionVisibility.statement),
    planSteps: asBoolean(visRaw.planSteps, base.sectionVisibility.planSteps),
    conversionJourney: asBoolean(visRaw.conversionJourney, base.sectionVisibility.conversionJourney),
    communityShowcase: asBoolean(visRaw.communityShowcase, base.sectionVisibility.communityShowcase),
    alliancesGallery: asBoolean(visRaw.alliancesGallery, base.sectionVisibility.alliancesGallery),
    tierReference: asBoolean(visRaw.tierReference, base.sectionVisibility.tierReference),
    migrationCenter: asBoolean(visRaw.migrationCenter, base.sectionVisibility.migrationCenter),
    playerStories: asBoolean(visRaw.playerStories, base.sectionVisibility.playerStories),
    metricsOverview: asBoolean(visRaw.metricsOverview, base.sectionVisibility.metricsOverview),
    stateMigrationGuide: asBoolean(visRaw.stateMigrationGuide, base.sectionVisibility.stateMigrationGuide),
    faqGuide: asBoolean(visRaw.faqGuide, base.sectionVisibility.faqGuide),
    recruitmentDirectory: asBoolean(visRaw.recruitmentDirectory, base.sectionVisibility.recruitmentDirectory),
    contactCard: asBoolean(visRaw.contactCard, base.sectionVisibility.contactCard),
  };

  const siteRaw = isRecord(raw.siteSettings) ? raw.siteSettings : {};
  const siteSettings: SiteSettingsContent = {
    brand: asString(siteRaw.brand, base.siteSettings.brand),
    logoSrc: asString(siteRaw.logoSrc, base.siteSettings.logoSrc),
    navCtaText: asString(siteRaw.navCtaText, base.siteSettings.navCtaText),
    navCtaHref: asString(siteRaw.navCtaHref, base.siteSettings.navCtaHref),
    discordHref: asString(siteRaw.discordHref, base.siteSettings.discordHref),
    youtubeHref: asString(siteRaw.youtubeHref, base.siteSettings.youtubeHref),
    footerCredit: asString(siteRaw.footerCredit, base.siteSettings.footerCredit),
    termsHref: asString(siteRaw.termsHref, base.siteSettings.termsHref),
    privacyHref: asString(siteRaw.privacyHref, base.siteSettings.privacyHref),
  };

  const heroRaw = isRecord(raw.hero) ? raw.hero : {};
  const hero: HeroSectionContent = {
    title: asString(heroRaw.title, base.hero.title),
    description: asString(heroRaw.description, base.hero.description),
    videoSrc: asString(heroRaw.videoSrc, base.hero.videoSrc),
    imageSrc: asString(heroRaw.imageSrc, base.hero.imageSrc),
    imageAlt: asString(heroRaw.imageAlt, base.hero.imageAlt),
    primaryButtonText: asString(heroRaw.primaryButtonText, base.hero.primaryButtonText),
    primaryButtonHref: asString(heroRaw.primaryButtonHref, base.hero.primaryButtonHref),
    secondaryButtonText: asString(heroRaw.secondaryButtonText, base.hero.secondaryButtonText),
    secondaryButtonHref: asString(heroRaw.secondaryButtonHref, base.hero.secondaryButtonHref),
    stats: Array.isArray(heroRaw.stats) ? (heroRaw.stats as HeroSectionContent["stats"]) : base.hero.stats,
  };

  const stmtRaw = isRecord(raw.statement) ? raw.statement : {};
  const statement: StatementSectionContent = {
    parts: Array.isArray(stmtRaw.parts) ? (stmtRaw.parts as StatementSectionContent["parts"]) : base.statement.parts,
    authorName: asString(stmtRaw.authorName, base.statement.authorName),
    authorRole: asString(stmtRaw.authorRole, base.statement.authorRole),
    photos: Array.isArray(stmtRaw.photos)
      ? (stmtRaw.photos as StatementSectionContent["photos"])
      : base.statement.photos,
  };

  const planRaw = isRecord(raw.planSteps) ? raw.planSteps : {};
  const planSteps: PlanStepsSectionContent = {
    title: asString(planRaw.title, base.planSteps.title),
    viewText: asString(planRaw.viewText, base.planSteps.viewText),
    items: Array.isArray(planRaw.items) ? (planRaw.items as PlanStepsSectionContent["items"]) : base.planSteps.items,
  };

  const journeySteps: JourneyStep[] = Array.isArray(raw.journeySteps)
    ? (raw.journeySteps as JourneyStep[])
    : base.journeySteps;

  const commRaw = isRecord(raw.communityShowcase) ? raw.communityShowcase : {};
  const communityShowcase: CommunityShowcaseContent = {
    eyebrow: asString(commRaw.eyebrow, base.communityShowcase.eyebrow),
    title: asString(commRaw.title, base.communityShowcase.title),
    subtitle: asString(commRaw.subtitle, base.communityShowcase.subtitle),
    imageLead:
      isRecord(commRaw.imageLead) &&
      typeof commRaw.imageLead.imageSrc === "string" &&
      typeof commRaw.imageLead.imageAlt === "string"
        ? {
            imageSrc: commRaw.imageLead.imageSrc,
            imageAlt: commRaw.imageLead.imageAlt,
          }
        : base.communityShowcase.imageLead,
    pillars: Array.isArray(commRaw.pillars)
      ? (commRaw.pillars as CommunityShowcaseContent["pillars"])
      : base.communityShowcase.pillars,
  };

  const galRaw = isRecord(raw.alliancesGallery) ? raw.alliancesGallery : {};
  const alliancesGallery: AlliancesGalleryContent = {
    title: asString(galRaw.title, base.alliancesGallery.title),
    items: Array.isArray(galRaw.items)
      ? (galRaw.items as AlliancesGalleryContent["items"])
      : base.alliancesGallery.items,
  };

  const tierRaw = isRecord(raw.tierReference) ? raw.tierReference : {};
  const tierReference: TierReferenceContent = {
    title: asString(tierRaw.title, base.tierReference.title),
    ariaLabel: asString(tierRaw.ariaLabel, base.tierReference.ariaLabel),
    items: Array.isArray(tierRaw.items)
      ? (tierRaw.items as TierReferenceContent["items"])
      : base.tierReference.items,
  };

  const migRaw = isRecord(raw.migrationCenter) ? raw.migrationCenter : {};
  const migrationCenter: MigrationCenterHeaderContent = {
    title: asString(migRaw.title, base.migrationCenter.title),
    subtitle: asString(migRaw.subtitle, base.migrationCenter.subtitle),
  };

  const playerStories: PlayerStory[] = Array.isArray(raw.playerStories)
    ? (raw.playerStories as PlayerStory[])
    : base.playerStories;

  const metRaw = isRecord(raw.metricsOverview) ? raw.metricsOverview : {};
  const metricsOverview: MetricsOverviewContent = {
    title: asString(metRaw.title, base.metricsOverview.title),
    ariaLabel: asString(metRaw.ariaLabel, base.metricsOverview.ariaLabel),
    items: Array.isArray(metRaw.items)
      ? (metRaw.items as MetricsOverviewContent["items"])
      : base.metricsOverview.items,
  };

  const guideRaw = isRecord(raw.stateMigrationGuide) ? raw.stateMigrationGuide : {};
  const guideColsRaw = isRecord(guideRaw.tierTableColumns) ? guideRaw.tierTableColumns : {};
  const stateMigrationGuide: StateMigrationGuideContent = {
    eyebrow: asString(guideRaw.eyebrow, base.stateMigrationGuide.eyebrow),
    title: asString(guideRaw.title, base.stateMigrationGuide.title),
    subtitle: asString(guideRaw.subtitle, base.stateMigrationGuide.subtitle),
    phasesLabel: asString(guideRaw.phasesLabel, base.stateMigrationGuide.phasesLabel),
    phasesTitle: asString(guideRaw.phasesTitle, base.stateMigrationGuide.phasesTitle),
    phases: Array.isArray(guideRaw.phases)
      ? (guideRaw.phases as StateMigrationGuideContent["phases"])
      : base.stateMigrationGuide.phases,
    deadlinesLabel: asString(guideRaw.deadlinesLabel, base.stateMigrationGuide.deadlinesLabel),
    deadlinesTitle: asString(guideRaw.deadlinesTitle, base.stateMigrationGuide.deadlinesTitle),
    deadlines: Array.isArray(guideRaw.deadlines)
      ? (guideRaw.deadlines as StateMigrationGuideContent["deadlines"])
      : base.stateMigrationGuide.deadlines,
    requirementsLabel: asString(guideRaw.requirementsLabel, base.stateMigrationGuide.requirementsLabel),
    requirementsTitle: asString(guideRaw.requirementsTitle, base.stateMigrationGuide.requirementsTitle),
    requirementsSubtitle: asString(guideRaw.requirementsSubtitle, base.stateMigrationGuide.requirementsSubtitle),
    requirements: Array.isArray(guideRaw.requirements)
      ? (guideRaw.requirements as StateMigrationGuideContent["requirements"])
      : base.stateMigrationGuide.requirements,
    arrivalLabel: asString(guideRaw.arrivalLabel, base.stateMigrationGuide.arrivalLabel),
    arrivalTitle: asString(guideRaw.arrivalTitle, base.stateMigrationGuide.arrivalTitle),
    arrivalCards: Array.isArray(guideRaw.arrivalCards)
      ? (guideRaw.arrivalCards as StateMigrationGuideContent["arrivalCards"])
      : base.stateMigrationGuide.arrivalCards,
    faqLabel: asString(guideRaw.faqLabel, base.stateMigrationGuide.faqLabel),
    faqTitle: asString(guideRaw.faqTitle, base.stateMigrationGuide.faqTitle),
    faqSubtitle: asString(guideRaw.faqSubtitle, base.stateMigrationGuide.faqSubtitle),
    faqItems: Array.isArray(guideRaw.faqItems)
      ? (guideRaw.faqItems as StateMigrationGuideContent["faqItems"])
      : base.stateMigrationGuide.faqItems,
    tierTableLabel: asString(guideRaw.tierTableLabel, base.stateMigrationGuide.tierTableLabel),
    tierTableTitle: asString(guideRaw.tierTableTitle, base.stateMigrationGuide.tierTableTitle),
    tierTableEraBadge: asString(guideRaw.tierTableEraBadge, base.stateMigrationGuide.tierTableEraBadge),
    tierTableDisclaimer: asString(guideRaw.tierTableDisclaimer, base.stateMigrationGuide.tierTableDisclaimer),
    tierTableColumns: {
      tier: asString(guideColsRaw.tier, base.stateMigrationGuide.tierTableColumns.tier),
      score: asString(guideColsRaw.score, base.stateMigrationGuide.tierTableColumns.score),
      passes: asString(guideColsRaw.passes, base.stateMigrationGuide.tierTableColumns.passes),
    },
    tierRows: Array.isArray(guideRaw.tierRows)
      ? (guideRaw.tierRows as StateMigrationGuideContent["tierRows"])
      : base.stateMigrationGuide.tierRows,
    ctaPrimaryText: asString(guideRaw.ctaPrimaryText, base.stateMigrationGuide.ctaPrimaryText),
    ctaPrimaryHref: asString(guideRaw.ctaPrimaryHref, base.stateMigrationGuide.ctaPrimaryHref),
    ctaSecondaryText: asString(guideRaw.ctaSecondaryText, base.stateMigrationGuide.ctaSecondaryText),
    ctaSecondaryHref: asString(guideRaw.ctaSecondaryHref, base.stateMigrationGuide.ctaSecondaryHref),
  };

  const faqCategories: FaqCategory[] = Array.isArray(raw.faqCategories)
    ? (raw.faqCategories as FaqCategory[])
    : base.faqCategories;

  const faqItems: FaqItem[] = Array.isArray(raw.faqItems)
    ? (raw.faqItems as FaqItem[])
    : base.faqItems;

  const allianceContacts: AllianceContact[] = Array.isArray(raw.allianceContacts)
    ? (raw.allianceContacts as AllianceContact[])
    : base.allianceContacts;

  const contactRaw = isRecord(raw.contactCard) ? raw.contactCard : {};
  const labelsRaw = isRecord(contactRaw.labels) ? contactRaw.labels : {};
  const contactCard: ContactCardContent = {
    title: asString(contactRaw.title, base.contactCard.title),
    description: asString(contactRaw.description, base.contactCard.description),
    ghostWord: asString(contactRaw.ghostWord, base.contactCard.ghostWord),
    labels: {
      firstName: asString(labelsRaw.firstName, base.contactCard.labels.firstName),
      lastName: asString(labelsRaw.lastName, base.contactCard.labels.lastName),
      email: asString(labelsRaw.email, base.contactCard.labels.email),
      message: asString(labelsRaw.message, base.contactCard.labels.message),
    },
    submitText: asString(contactRaw.submitText, base.contactCard.submitText),
    successText: asString(contactRaw.successText, base.contactCard.successText),
    sendingText: asString(contactRaw.sendingText, base.contactCard.sendingText),
    errorText: asString(contactRaw.errorText, base.contactCard.errorText),
  };

  return {
    sectionVisibility,
    siteSettings,
    hero,
    statement,
    planSteps,
    journeySteps,
    communityShowcase,
    alliancesGallery,
    tierReference,
    migrationCenter,
    playerStories,
    metricsOverview,
    stateMigrationGuide,
    faqCategories,
    faqItems,
    allianceContacts,
    contactCard,
  };
}

function readStoredContent(): {
  data: ProtocolContentData;
  hasOverride: boolean;
  lastSavedAt: string | null;
} {
  if (typeof window === "undefined") {
    return { data: DEFAULT_PROTOCOL_CONTENT, hasOverride: false, lastSavedAt: null };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const legacyRaw = window.localStorage.getItem(LEGACY_STORAGE_KEY_V3);
      if (!legacyRaw) {
        return { data: DEFAULT_PROTOCOL_CONTENT, hasOverride: false, lastSavedAt: null };
      }
      const legacyParsed: unknown = JSON.parse(legacyRaw);
      const merged = mergeStoredContent(legacyParsed);
      const existingIds = new Set(merged.allianceContacts.map((item) => item.id));
      const nextAlliances =
        merged.allianceContacts.length < DEFAULT_PROTOCOL_CONTENT.allianceContacts.length
          ? [
              ...merged.allianceContacts,
              ...DEFAULT_PROTOCOL_CONTENT.allianceContacts.filter(
                (item) => item.id.startsWith("alliance-slot-") && !existingIds.has(item.id),
              ),
            ]
          : merged.allianceContacts;
      const migrated: ProtocolContentData = { ...merged, allianceContacts: nextAlliances };
      let lastSavedAt: string | null = null;
      try {
        const metaRaw = window.localStorage.getItem(META_KEY);
        if (metaRaw) {
          const metaParsed: unknown = JSON.parse(metaRaw);
          if (isRecord(metaParsed) && typeof metaParsed.lastSavedAt === "string") {
            lastSavedAt = metaParsed.lastSavedAt;
          }
        }
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
      } catch {
        // Ignore migration persist error
      }
      return { data: migrated, hasOverride: true, lastSavedAt };
    }
    const parsed: unknown = JSON.parse(raw);
    let lastSavedAt: string | null = null;
    try {
      const metaRaw = window.localStorage.getItem(META_KEY);
      if (metaRaw) {
        const metaParsed: unknown = JSON.parse(metaRaw);
        if (isRecord(metaParsed) && typeof metaParsed.lastSavedAt === "string") {
          lastSavedAt = metaParsed.lastSavedAt;
        }
      }
    } catch {
      // Ignore meta read error
    }
    return { data: mergeStoredContent(parsed), hasOverride: true, lastSavedAt };
  } catch {
    return { data: DEFAULT_PROTOCOL_CONTENT, hasOverride: false, lastSavedAt: null };
  }
}

function readSnapshots(): ContentSnapshot[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(SNAPSHOTS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is Record<string, unknown> =>
          isRecord(item) &&
          typeof item.id === "string" &&
          typeof item.label === "string" &&
          typeof item.createdAt === "string" &&
          isRecord(item.data),
      )
      .map((item) => ({
        id: item.id as string,
        label: item.label as string,
        createdAt: item.createdAt as string,
        summary: typeof item.summary === "string" ? item.summary : "",
        data: mergeStoredContent(item.data),
      }));
  } catch {
    return [];
  }
}

function summarizeContent(data: ProtocolContentData): string {
  const approved = data.playerStories.filter(
    (s) => s.approvalStatus === "approved" || (!s.approvalStatus && !s.isPlaceholder),
  ).length;
  const visibleSections = Object.values(data.sectionVisibility).filter(Boolean).length;
  return `${visibleSections} sections · ${approved}/${data.playerStories.length} approved · ${data.faqItems.length} FAQs · ${data.allianceContacts.length} contacts`;
}

export function ProtocolContentProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{
    data: ProtocolContentData;
    hasOverride: boolean;
    lastSavedAt: string | null;
  }>(() => readStoredContent());

  const [past, setPast] = useState<ProtocolContentData[]>([]);
  const [future, setFuture] = useState<ProtocolContentData[]>([]);
  const [snapshots, setSnapshots] = useState<ContentSnapshot[]>(() => readSnapshots());
  const [storageError, setStorageError] = useState<string | null>(null);
  const lastHistoryAtRef = useRef<number>(0);

  const persistContent = useCallback((next: ProtocolContentData, savedAt: string) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      window.localStorage.setItem(META_KEY, JSON.stringify({ lastSavedAt: savedAt }));
      setStorageError(null);
    } catch {
      setStorageError(
        "Browser storage limit reached. Export a JSON backup or remove large uploaded images to save reliably.",
      );
    }
  }, []);

  const persistSnapshots = useCallback((nextSnapshots: ContentSnapshot[]) => {
    try {
      window.localStorage.setItem(SNAPSHOTS_KEY, JSON.stringify(nextSnapshots));
      setStorageError(null);
      return true;
    } catch {
      setStorageError("Not enough browser storage for another snapshot. Delete an older snapshot first.");
      return false;
    }
  }, []);

  const applyUpdate = useCallback(
    (
      updater: (prev: ProtocolContentData) => ProtocolContentData,
      options?: { recordHistory?: boolean; coalesceMs?: number },
    ) => {
      const recordHistory = options?.recordHistory ?? true;
      const coalesceMs = options?.coalesceMs ?? 900;

      setState((prev) => {
        const next = updater(prev.data);
        const now = Date.now();
        if (recordHistory) {
          if (now - lastHistoryAtRef.current > coalesceMs) {
            setPast((history) => [...history.slice(-(MAX_HISTORY - 1)), prev.data]);
          }
          lastHistoryAtRef.current = now;
          setFuture([]);
        }
        const savedAt = new Date().toISOString();
        persistContent(next, savedAt);
        return { data: next, hasOverride: true, lastSavedAt: savedAt };
      });
    },
    [persistContent],
  );

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        setState(readStoredContent());
      } else if (event.key === SNAPSHOTS_KEY) {
        setSnapshots(readSnapshots());
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const undo = useCallback(() => {
    setPast((prevPast) => {
      if (prevPast.length === 0) return prevPast;
      const previous = prevPast[prevPast.length - 1];
      setState((current) => {
        setFuture((prevFuture) => [current.data, ...prevFuture.slice(0, MAX_HISTORY - 1)]);
        const savedAt = new Date().toISOString();
        persistContent(previous, savedAt);
        return { data: previous, hasOverride: true, lastSavedAt: savedAt };
      });
      lastHistoryAtRef.current = 0;
      return prevPast.slice(0, -1);
    });
  }, [persistContent]);

  const redo = useCallback(() => {
    setFuture((prevFuture) => {
      if (prevFuture.length === 0) return prevFuture;
      const [next, ...rest] = prevFuture;
      setState((current) => {
        setPast((prevPast) => [...prevPast.slice(-(MAX_HISTORY - 1)), current.data]);
        const savedAt = new Date().toISOString();
        persistContent(next, savedAt);
        return { data: next, hasOverride: true, lastSavedAt: savedAt };
      });
      lastHistoryAtRef.current = 0;
      return rest;
    });
  }, [persistContent]);

  const updateSection = useCallback(
    <K extends keyof ProtocolContentData>(key: K, next: ProtocolContentData[K]) => {
      applyUpdate((prev) => ({ ...prev, [key]: next }));
    },
    [applyUpdate],
  );

  const updateSectionVisibility = useCallback(
    (patch: Partial<SectionVisibility>) => {
      applyUpdate(
        (prev) => ({
          ...prev,
          sectionVisibility: { ...prev.sectionVisibility, ...patch },
        }),
        { coalesceMs: 0 },
      );
    },
    [applyUpdate],
  );

  const updateCommunityShowcase = useCallback(
    (nextShowcase: CommunityShowcaseContent) => {
      applyUpdate((prev) => ({ ...prev, communityShowcase: nextShowcase }));
    },
    [applyUpdate],
  );

  const setPlayerStories = useCallback(
    (nextStories: PlayerStory[]) => {
      applyUpdate((prev) => ({ ...prev, playerStories: nextStories }));
    },
    [applyUpdate],
  );

  const setFaqCategories = useCallback(
    (nextCategories: FaqCategory[]) => {
      applyUpdate((prev) => ({ ...prev, faqCategories: nextCategories }));
    },
    [applyUpdate],
  );

  const setFaqItems = useCallback(
    (nextFaq: FaqItem[]) => {
      applyUpdate((prev) => ({ ...prev, faqItems: nextFaq }));
    },
    [applyUpdate],
  );

  const setAllianceContacts = useCallback(
    (nextContacts: AllianceContact[]) => {
      applyUpdate((prev) => ({ ...prev, allianceContacts: nextContacts }));
    },
    [applyUpdate],
  );

  const setJourneySteps = useCallback(
    (nextSteps: JourneyStep[]) => {
      applyUpdate((prev) => ({ ...prev, journeySteps: nextSteps }));
    },
    [applyUpdate],
  );

  const resetSection = useCallback(
    <K extends keyof ProtocolContentData>(key: K) => {
      applyUpdate(
        (prev) => ({ ...prev, [key]: DEFAULT_PROTOCOL_CONTENT[key] }),
        { coalesceMs: 0 },
      );
    },
    [applyUpdate],
  );

  const inspectImport = useCallback((rawJson: string): ImportInspection => {
    const emptyCounts = {
      testimonials: 0,
      faqItems: 0,
      faqCategories: 0,
      allianceContacts: 0,
      galleryItems: 0,
      tiers: 0,
      pillars: 0,
    };
    try {
      const parsed: unknown = JSON.parse(rawJson);
      if (!isRecord(parsed)) {
        return {
          ok: false,
          error: "JSON file must contain an object at the root.",
          sectionsFound: [],
          counts: emptyCounts,
          warnings: [],
        };
      }
      const knownKeys = Object.keys(DEFAULT_PROTOCOL_CONTENT) as (keyof ProtocolContentData)[];
      const sectionsFound = knownKeys.filter((k) => k in parsed);
      const warnings: string[] = [];

      if (sectionsFound.length === 0) {
        warnings.push("No recognized PROTOCOL 778 content sections were found in this JSON.");
      }

      const comm = isRecord(parsed.communityShowcase) ? parsed.communityShowcase : null;
      const gal = isRecord(parsed.alliancesGallery) ? parsed.alliancesGallery : null;
      const tier = isRecord(parsed.tierReference) ? parsed.tierReference : null;

      return {
        ok: true,
        sectionsFound,
        counts: {
          testimonials: Array.isArray(parsed.playerStories) ? parsed.playerStories.length : 0,
          faqItems: Array.isArray(parsed.faqItems) ? parsed.faqItems.length : 0,
          faqCategories: Array.isArray(parsed.faqCategories) ? parsed.faqCategories.length : 0,
          allianceContacts: Array.isArray(parsed.allianceContacts) ? parsed.allianceContacts.length : 0,
          galleryItems: gal && Array.isArray(gal.items) ? gal.items.length : 0,
          tiers: tier && Array.isArray(tier.items) ? tier.items.length : 0,
          pillars: comm && Array.isArray(comm.pillars) ? comm.pillars.length : 0,
        },
        warnings,
      };
    } catch {
      return {
        ok: false,
        error: "Invalid JSON syntax. Please check the file and try again.",
        sectionsFound: [],
        counts: emptyCounts,
        warnings: [],
      };
    }
  }, []);

  const importContent = useCallback(
    (rawJson: string, mode: "replace" | "merge" = "replace"): { ok: boolean; error?: string } => {
      try {
        const parsed: unknown = JSON.parse(rawJson);
        if (!isRecord(parsed)) {
          return { ok: false, error: "JSON file must contain an object at the root." };
        }
        applyUpdate(
          (prev) =>
            mode === "merge"
              ? mergeStoredContent(parsed, prev)
              : mergeStoredContent(parsed, DEFAULT_PROTOCOL_CONTENT),
          { coalesceMs: 0 },
        );
        return { ok: true };
      } catch {
        return { ok: false, error: "Invalid JSON syntax. Please check the file and try again." };
      }
    },
    [applyUpdate],
  );

  const resetContent = useCallback(() => {
    setPast((history) => [...history.slice(-(MAX_HISTORY - 1)), state.data]);
    setFuture([]);
    setState({ data: DEFAULT_PROTOCOL_CONTENT, hasOverride: false, lastSavedAt: null });
    setStorageError(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem(META_KEY);
    } catch {
      // Ignore storage errors
    }
  }, [state.data]);

  const saveSnapshot = useCallback(
    (label: string): { ok: boolean; error?: string } => {
      const cleanLabel = label.trim() || `Snapshot ${new Date().toLocaleString()}`;
      const snapshot: ContentSnapshot = {
        id: `snap-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        label: cleanLabel,
        createdAt: new Date().toISOString(),
        summary: summarizeContent(state.data),
        data: state.data,
      };
      const next = [snapshot, ...snapshots].slice(0, MAX_SNAPSHOTS);
      if (!persistSnapshots(next)) {
        return {
          ok: false,
          error: "Browser storage is full. Delete an older snapshot or reduce uploaded image sizes.",
        };
      }
      setSnapshots(next);
      return { ok: true };
    },
    [state.data, snapshots, persistSnapshots],
  );

  const restoreSnapshot = useCallback(
    (id: string): boolean => {
      const target = snapshots.find((item) => item.id === id);
      if (!target) return false;
      applyUpdate(() => target.data, { coalesceMs: 0 });
      return true;
    },
    [snapshots, applyUpdate],
  );

  const renameSnapshot = useCallback(
    (id: string, label: string) => {
      const clean = label.trim();
      if (!clean) return;
      const next = snapshots.map((item) => (item.id === id ? { ...item, label: clean } : item));
      if (persistSnapshots(next)) {
        setSnapshots(next);
      }
    },
    [snapshots, persistSnapshots],
  );

  const deleteSnapshot = useCallback(
    (id: string) => {
      const next = snapshots.filter((item) => item.id !== id);
      persistSnapshots(next);
      setSnapshots(next);
    },
    [snapshots, persistSnapshots],
  );

  const storageBytes = useMemo(() => {
    try {
      const contentBytes = byteLength(JSON.stringify(state.data));
      const snapBytes = byteLength(JSON.stringify(snapshots));
      return contentBytes + snapBytes;
    } catch {
      return 0;
    }
  }, [state.data, snapshots]);

  return (
    <ProtocolContentContext.Provider
      value={{
        content: state.data,
        hasLocalOverrides: state.hasOverride,
        lastSavedAt: state.lastSavedAt,
        storageBytes,
        storageError,
        canUndo: past.length > 0,
        canRedo: future.length > 0,
        undoCount: past.length,
        redoCount: future.length,
        snapshots,
        undo,
        redo,
        updateSection,
        updateSectionVisibility,
        updateCommunityShowcase,
        setPlayerStories,
        setFaqCategories,
        setFaqItems,
        setAllianceContacts,
        setJourneySteps,
        resetSection,
        inspectImport,
        importContent,
        resetContent,
        saveSnapshot,
        restoreSnapshot,
        renameSnapshot,
        deleteSnapshot,
      }}
    >
      {children}
    </ProtocolContentContext.Provider>
  );
}
