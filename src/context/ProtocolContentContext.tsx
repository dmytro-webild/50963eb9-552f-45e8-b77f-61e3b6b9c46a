import { useCallback, useEffect, useState, type ReactNode } from "react";
import {
  DEFAULT_PROTOCOL_CONTENT,
  type AllianceContact,
  type CommunityShowcaseContent,
  type FaqItem,
  type PlayerStory,
  type ProtocolContentData,
  type SectionVisibility,
} from "@/data/protocolContent";
import { ProtocolContentContext } from "@/context/useProtocolContent";

const STORAGE_KEY = "protocol778:content:v1";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function mergeStoredContent(raw: unknown): ProtocolContentData {
  if (!isRecord(raw)) return DEFAULT_PROTOCOL_CONTENT;

  const sectionVisibility: SectionVisibility = isRecord(raw.sectionVisibility)
    ? {
        communityShowcase:
          typeof raw.sectionVisibility.communityShowcase === "boolean"
            ? raw.sectionVisibility.communityShowcase
            : DEFAULT_PROTOCOL_CONTENT.sectionVisibility.communityShowcase,
        playerStories:
          typeof raw.sectionVisibility.playerStories === "boolean"
            ? raw.sectionVisibility.playerStories
            : DEFAULT_PROTOCOL_CONTENT.sectionVisibility.playerStories,
        faqGuide:
          typeof raw.sectionVisibility.faqGuide === "boolean"
            ? raw.sectionVisibility.faqGuide
            : DEFAULT_PROTOCOL_CONTENT.sectionVisibility.faqGuide,
        conversionJourney:
          typeof raw.sectionVisibility.conversionJourney === "boolean"
            ? raw.sectionVisibility.conversionJourney
            : DEFAULT_PROTOCOL_CONTENT.sectionVisibility.conversionJourney,
        recruitmentDirectory:
          typeof raw.sectionVisibility.recruitmentDirectory === "boolean"
            ? raw.sectionVisibility.recruitmentDirectory
            : DEFAULT_PROTOCOL_CONTENT.sectionVisibility.recruitmentDirectory,
      }
    : DEFAULT_PROTOCOL_CONTENT.sectionVisibility;

  const communityShowcase: CommunityShowcaseContent =
    isRecord(raw.communityShowcase) && Array.isArray(raw.communityShowcase.pillars)
      ? {
          eyebrow:
            typeof raw.communityShowcase.eyebrow === "string"
              ? raw.communityShowcase.eyebrow
              : DEFAULT_PROTOCOL_CONTENT.communityShowcase.eyebrow,
          title:
            typeof raw.communityShowcase.title === "string"
              ? raw.communityShowcase.title
              : DEFAULT_PROTOCOL_CONTENT.communityShowcase.title,
          subtitle:
            typeof raw.communityShowcase.subtitle === "string"
              ? raw.communityShowcase.subtitle
              : DEFAULT_PROTOCOL_CONTENT.communityShowcase.subtitle,
          imageLead:
            isRecord(raw.communityShowcase.imageLead) &&
            typeof raw.communityShowcase.imageLead.imageSrc === "string" &&
            typeof raw.communityShowcase.imageLead.imageAlt === "string"
              ? {
                  imageSrc: raw.communityShowcase.imageLead.imageSrc,
                  imageAlt: raw.communityShowcase.imageLead.imageAlt,
                }
              : DEFAULT_PROTOCOL_CONTENT.communityShowcase.imageLead,
          pillars: raw.communityShowcase.pillars as CommunityShowcaseContent["pillars"],
        }
      : DEFAULT_PROTOCOL_CONTENT.communityShowcase;

  const playerStories: PlayerStory[] = Array.isArray(raw.playerStories)
    ? (raw.playerStories as PlayerStory[])
    : DEFAULT_PROTOCOL_CONTENT.playerStories;

  const faqItems: FaqItem[] = Array.isArray(raw.faqItems)
    ? (raw.faqItems as FaqItem[])
    : DEFAULT_PROTOCOL_CONTENT.faqItems;

  const allianceContacts: AllianceContact[] = Array.isArray(raw.allianceContacts)
    ? (raw.allianceContacts as AllianceContact[])
    : DEFAULT_PROTOCOL_CONTENT.allianceContacts;

  return {
    sectionVisibility,
    communityShowcase,
    playerStories,
    faqCategories: DEFAULT_PROTOCOL_CONTENT.faqCategories,
    faqItems,
    allianceContacts,
    journeySteps: DEFAULT_PROTOCOL_CONTENT.journeySteps,
  };
}

function readStoredContent(): { data: ProtocolContentData; hasOverride: boolean } {
  if (typeof window === "undefined") {
    return { data: DEFAULT_PROTOCOL_CONTENT, hasOverride: false };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { data: DEFAULT_PROTOCOL_CONTENT, hasOverride: false };
    const parsed: unknown = JSON.parse(raw);
    return { data: mergeStoredContent(parsed), hasOverride: true };
  } catch {
    return { data: DEFAULT_PROTOCOL_CONTENT, hasOverride: false };
  }
}

export function ProtocolContentProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ data: ProtocolContentData; hasOverride: boolean }>(() =>
    readStoredContent(),
  );

  const applyUpdate = useCallback((updater: (prev: ProtocolContentData) => ProtocolContentData) => {
    setState((prev) => {
      const next = updater(prev.data);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota / restricted context errors
      }
      return { data: next, hasOverride: true };
    });
  }, []);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      setState(readStoredContent());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const updateSectionVisibility = useCallback(
    (patch: Partial<SectionVisibility>) => {
      applyUpdate((prev) => ({
        ...prev,
        sectionVisibility: { ...prev.sectionVisibility, ...patch },
      }));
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

  const importContent = useCallback(
    (rawJson: string): { ok: boolean; error?: string } => {
      try {
        const parsed: unknown = JSON.parse(rawJson);
        if (!isRecord(parsed)) {
          return { ok: false, error: "JSON file must contain an object at the root." };
        }
        const merged = mergeStoredContent(parsed);
        applyUpdate(() => merged);
        return { ok: true };
      } catch {
        return { ok: false, error: "Invalid JSON syntax. Please check the file and try again." };
      }
    },
    [applyUpdate],
  );

  const resetContent = useCallback(() => {
    setState({ data: DEFAULT_PROTOCOL_CONTENT, hasOverride: false });
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  return (
    <ProtocolContentContext.Provider
      value={{
        content: state.data,
        hasLocalOverrides: state.hasOverride,
        updateSectionVisibility,
        updateCommunityShowcase,
        setPlayerStories,
        setFaqItems,
        setAllianceContacts,
        importContent,
        resetContent,
      }}
    >
      {children}
    </ProtocolContentContext.Provider>
  );
}
