import { createContext, useContext } from "react";
import type {
  AllianceContact,
  CommunityShowcaseContent,
  FaqItem,
  PlayerStory,
  ProtocolContentData,
  SectionVisibility,
} from "@/data/protocolContent";

export type ProtocolContentContextValue = {
  content: ProtocolContentData;
  hasLocalOverrides: boolean;
  updateSectionVisibility: (patch: Partial<SectionVisibility>) => void;
  updateCommunityShowcase: (next: CommunityShowcaseContent) => void;
  setPlayerStories: (next: PlayerStory[]) => void;
  setFaqItems: (next: FaqItem[]) => void;
  setAllianceContacts: (next: AllianceContact[]) => void;
  importContent: (rawJson: string) => { ok: boolean; error?: string };
  resetContent: () => void;
};

export const ProtocolContentContext = createContext<ProtocolContentContextValue | null>(null);

export function useProtocolContent(): ProtocolContentContextValue {
  const ctx = useContext(ProtocolContentContext);
  if (!ctx) {
    throw new Error("useProtocolContent must be used inside ProtocolContentProvider");
  }
  return ctx;
}
