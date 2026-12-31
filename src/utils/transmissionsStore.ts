import {
  DEFAULT_TRANSMISSIONS,
  type TransmissionMessage,
} from "@/data/randomTransmissions";

export const TRANSMISSIONS_LIBRARY_KEY = "protocol778:transmissions-library:v1";
export const TRANSMISSIONS_PREFS_KEY = "protocol778:transmissions-prefs:v1";
export const TRANSMISSIONS_UPDATED_EVENT = "protocol778:transmissions-updated";
export const TRANSMISSIONS_PREFS_EVENT = "protocol778:transmissions-prefs-updated";
export const TRANSMISSIONS_TRIGGER_EVENT = "protocol778:transmissions-trigger";

export const TRANSMISSION_INTERVAL_MS = 2 * 60 * 1000;
export const TRANSMISSION_DISPLAY_MS = 10 * 1000;

export type TransmissionPrefs = {
  enabled: boolean;
  soundEnabled: boolean;
  lastPlayer: string | null;
  seenIds: string[];
};

const DEFAULT_PREFS: TransmissionPrefs = {
  enabled: true,
  soundEnabled: false,
  lastPlayer: null,
  seenIds: [],
};

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function isValidTransmission(value: unknown): value is TransmissionMessage {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    record.id.trim().length > 0 &&
    typeof record.player === "string" &&
    record.player.trim().length > 0 &&
    typeof record.message === "string" &&
    record.message.trim().length > 0 &&
    typeof record.enabled === "boolean"
  );
}

function dispatchSafe(name: string, detail?: unknown) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(name, { detail }));
}

export function loadTransmissionsLibrary(): TransmissionMessage[] {
  if (!canUseStorage()) return DEFAULT_TRANSMISSIONS;
  try {
    const raw = window.localStorage.getItem(TRANSMISSIONS_LIBRARY_KEY);
    if (!raw) return DEFAULT_TRANSMISSIONS;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_TRANSMISSIONS;
    const valid = parsed.filter(isValidTransmission);
    return valid.length > 0 ? valid : DEFAULT_TRANSMISSIONS;
  } catch {
    return DEFAULT_TRANSMISSIONS;
  }
}

export function hasCustomTransmissionsLibrary(): boolean {
  if (!canUseStorage()) return false;
  try {
    return window.localStorage.getItem(TRANSMISSIONS_LIBRARY_KEY) !== null;
  } catch {
    return false;
  }
}

export function saveTransmissionsLibrary(
  messages: TransmissionMessage[],
): { ok: true } | { ok: false; error: string } {
  if (!canUseStorage()) return { ok: false, error: "Storage unavailable in this browser." };
  try {
    window.localStorage.setItem(TRANSMISSIONS_LIBRARY_KEY, JSON.stringify(messages));
    dispatchSafe(TRANSMISSIONS_UPDATED_EVENT);
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not save transmissions library to local storage." };
  }
}

export function resetTransmissionsLibrary(): { ok: true } | { ok: false; error: string } {
  if (!canUseStorage()) return { ok: false, error: "Storage unavailable in this browser." };
  try {
    window.localStorage.removeItem(TRANSMISSIONS_LIBRARY_KEY);
    dispatchSafe(TRANSMISSIONS_UPDATED_EVENT);
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not reset transmissions library." };
  }
}

export function addTransmission(
  player: string,
  message: string,
): { ok: true; item: TransmissionMessage } | { ok: false; error: string } {
  const cleanPlayer = player.trim();
  const cleanMessage = message.trim();
  if (!cleanPlayer) return { ok: false, error: "Player nickname is required." };
  if (!cleanMessage) return { ok: false, error: "Transmission message is required." };

  const current = loadTransmissionsLibrary();
  const item: TransmissionMessage = {
    id: `tx-custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    player: cleanPlayer,
    message: cleanMessage,
    enabled: true,
    isCustom: true,
  };
  const saved = saveTransmissionsLibrary([item, ...current]);
  if (!saved.ok) return saved;
  return { ok: true, item };
}

export function updateTransmission(
  id: string,
  patch: Partial<Pick<TransmissionMessage, "player" | "message" | "enabled">>,
): { ok: true } | { ok: false; error: string } {
  const current = loadTransmissionsLibrary();
  const index = current.findIndex((item) => item.id === id);
  if (index === -1) return { ok: false, error: "Transmission not found." };

  const existing = current[index];
  const nextPlayer = patch.player !== undefined ? patch.player.trim() : existing.player;
  const nextMessage = patch.message !== undefined ? patch.message.trim() : existing.message;
  if (!nextPlayer) return { ok: false, error: "Player nickname cannot be empty." };
  if (!nextMessage) return { ok: false, error: "Message cannot be empty." };

  const next = current.slice();
  next[index] = {
    ...existing,
    player: nextPlayer,
    message: nextMessage,
    enabled: patch.enabled !== undefined ? patch.enabled : existing.enabled,
  };
  return saveTransmissionsLibrary(next);
}

export function deleteTransmission(id: string): { ok: true } | { ok: false; error: string } {
  const current = loadTransmissionsLibrary();
  const next = current.filter((item) => item.id !== id);
  if (next.length === current.length) return { ok: false, error: "Transmission not found." };
  return saveTransmissionsLibrary(next);
}

export function loadTransmissionPrefs(): TransmissionPrefs {
  if (!canUseStorage()) return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(TRANSMISSIONS_PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return DEFAULT_PREFS;
    }
    const record = parsed as Record<string, unknown>;
    return {
      enabled: typeof record.enabled === "boolean" ? record.enabled : true,
      soundEnabled: typeof record.soundEnabled === "boolean" ? record.soundEnabled : false,
      lastPlayer: typeof record.lastPlayer === "string" ? record.lastPlayer : null,
      seenIds: Array.isArray(record.seenIds)
        ? record.seenIds.filter((item): item is string => typeof item === "string")
        : [],
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function saveTransmissionPrefs(patch: Partial<TransmissionPrefs>): TransmissionPrefs {
  const merged: TransmissionPrefs = {
    ...loadTransmissionPrefs(),
    ...patch,
  };
  if (canUseStorage()) {
    try {
      window.localStorage.setItem(TRANSMISSIONS_PREFS_KEY, JSON.stringify(merged));
    } catch {
      // ignore quota/private-mode errors
    }
  }
  dispatchSafe(TRANSMISSIONS_PREFS_EVENT, merged);
  return merged;
}

export function triggerTransmissionPreview(item?: TransmissionMessage) {
  dispatchSafe(TRANSMISSIONS_TRIGGER_EVENT, item ? { item } : undefined);
}

export function pickNextTransmission(
  library: TransmissionMessage[],
  lastPlayer: string | null,
  seenIds: string[],
): { item: TransmissionMessage; nextSeenIds: string[] } | null {
  const active = library.filter((item) => item.enabled);
  if (active.length === 0) return null;

  const seenSet = new Set(seenIds);
  const differentPlayer = (item: TransmissionMessage) =>
    lastPlayer === null || item.player !== lastPlayer;

  const hasMultiplePlayers = new Set(active.map((item) => item.player)).size > 1;

  // Prefer unseen messages from a different player than the last one shown.
  let pool = active.filter(
    (item) => !seenSet.has(item.id) && (!hasMultiplePlayers || differentPlayer(item)),
  );
  let nextSeenBase = seenIds;

  if (pool.length === 0) {
    // Either every item has been seen, or only the previous player had unseen items.
    const unseenAny = active.filter((item) => !seenSet.has(item.id));
    if (unseenAny.length > 0 && hasMultiplePlayers) {
      // Recycle seen pool while strictly avoiding repeating the previous player.
      nextSeenBase = [];
      pool = active.filter(differentPlayer);
    } else {
      nextSeenBase = [];
      pool = hasMultiplePlayers ? active.filter(differentPlayer) : active;
    }
  }

  if (pool.length === 0) {
    pool = active;
  }

  const chosen = pool[Math.floor(Math.random() * pool.length)];
  const nextSeenIds = [...nextSeenBase, chosen.id].slice(-Math.max(active.length - 1, 1));
  return { item: chosen, nextSeenIds };
}

export function playTransmissionPing(): void {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const playTone = (freq: number, start: number, duration: number, volume: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    };

    playTone(587.33, now, 0.14, 0.045);
    playTone(880, now + 0.09, 0.22, 0.04);

    window.setTimeout(() => {
      void ctx.close().catch(() => undefined);
    }, 500);
  } catch {
    // Gracefully skip audio when blocked or unsupported
  }
}

export function parseImportedTransmissions(rawJson: string):
  | { ok: true; items: TransmissionMessage[] }
  | { ok: false; error: string } {
  try {
    const parsed: unknown = JSON.parse(rawJson);
    const list = Array.isArray(parsed)
      ? parsed
      : typeof parsed === "object" &&
          parsed !== null &&
          Array.isArray((parsed as Record<string, unknown>).transmissions)
        ? ((parsed as Record<string, unknown>).transmissions as unknown[])
        : null;

    if (!list) {
      return { ok: false, error: "Expected a JSON array of transmission objects." };
    }

    const items: TransmissionMessage[] = [];
    const usedIds = new Set<string>();

    for (let i = 0; i < list.length; i++) {
      const entry = list[i];
      if (typeof entry !== "object" || entry === null || Array.isArray(entry)) continue;
      const record = entry as Record<string, unknown>;
      const player = typeof record.player === "string" ? record.player.trim() : "";
      const message = typeof record.message === "string" ? record.message.trim() : "";
      if (!player || !message) continue;

      let id =
        typeof record.id === "string" && record.id.trim().length > 0
          ? record.id.trim()
          : `tx-import-${Date.now().toString(36)}-${i}`;
      if (usedIds.has(id)) id = `${id}-${i}`;
      usedIds.add(id);

      items.push({
        id,
        player,
        message,
        enabled: typeof record.enabled === "boolean" ? record.enabled : true,
        isCustom: typeof record.isCustom === "boolean" ? record.isCustom : true,
      });
    }

    if (items.length === 0) {
      return { ok: false, error: "No valid transmissions found in JSON file." };
    }

    return { ok: true, items };
  } catch {
    return { ok: false, error: "Invalid JSON syntax." };
  }
}
