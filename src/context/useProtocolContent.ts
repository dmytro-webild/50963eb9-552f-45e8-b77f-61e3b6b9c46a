import { createContext, useContext } from "react";
import type {
  AllianceContact,
  CommunityShowcaseContent,
  FaqCategory,
  FaqItem,
  JourneyStep,
  PlayerStory,
  ProtocolContentData,
  SectionVisibility,
} from "@/data/protocolContent";

export type ContentSnapshot = {
  id: string;
  label: string;
  createdAt: string;
  summary: string;
  data: ProtocolContentData;
};

export type ImportInspection = {
  ok: boolean;
  error?: string;
  sectionsFound: string[];
  counts: {
    testimonials: number;
    faqItems: number;
    faqCategories: number;
    allianceContacts: number;
    galleryItems: number;
    tiers: number;
    pillars: number;
  };
  warnings: string[];
};

export type ProtocolContentContextValue = {
  content: ProtocolContentData;
  hasLocalOverrides: boolean;
  lastSavedAt: string | null;
  storageBytes: number;
  storageError: string | null;
  canUndo: boolean;
  canRedo: boolean;
  undoCount: number;
  redoCount: number;
  snapshots: ContentSnapshot[];
  undo: () => void;
  redo: () => void;
  updateSection: <K extends keyof ProtocolContentData>(
    key: K,
    next: ProtocolContentData[K],
  ) => void;
  updateSectionVisibility: (patch: Partial<SectionVisibility>) => void;
  updateCommunityShowcase: (next: CommunityShowcaseContent) => void;
  setPlayerStories: (next: PlayerStory[]) => void;
  setFaqCategories: (next: FaqCategory[]) => void;
  setFaqItems: (next: FaqItem[]) => void;
  setAllianceContacts: (next: AllianceContact[]) => void;
  setJourneySteps: (next: JourneyStep[]) => void;
  resetSection: <K extends keyof ProtocolContentData>(key: K) => void;
  inspectImport: (rawJson: string) => ImportInspection;
  importContent: (
    rawJson: string,
    mode?: "replace" | "merge",
  ) => { ok: boolean; error?: string };
  resetContent: () => void;
  saveSnapshot: (label: string) => { ok: boolean; error?: string };
  restoreSnapshot: (id: string) => boolean;
  renameSnapshot: (id: string, label: string) => void;
  deleteSnapshot: (id: string) => void;
};

export const ProtocolContentContext = createContext<ProtocolContentContextValue | null>(null);

export function useProtocolContent(): ProtocolContentContextValue {
  const ctx = useContext(ProtocolContentContext);
  if (!ctx) {
    throw new Error("useProtocolContent must be used inside ProtocolContentProvider");
  }
  return ctx;
}
