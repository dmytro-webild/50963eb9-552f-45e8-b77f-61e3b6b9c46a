import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  BellOff,
  Radio,
  Settings2,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import type { TransmissionMessage } from "@/data/randomTransmissions";
import {
  TRANSMISSIONS_LIBRARY_KEY,
  TRANSMISSIONS_PREFS_EVENT,
  TRANSMISSIONS_PREFS_KEY,
  TRANSMISSIONS_TRIGGER_EVENT,
  TRANSMISSIONS_UPDATED_EVENT,
  TRANSMISSION_DISPLAY_MS,
  TRANSMISSION_INTERVAL_MS,
  loadTransmissionPrefs,
  loadTransmissionsLibrary,
  pickNextTransmission,
  playTransmissionPing,
  saveTransmissionPrefs,
  type TransmissionPrefs,
} from "@/utils/transmissionsStore";

const DEFER_RETRY_MS = 8 * 1000;
const TICK_MS = 100;

function isVisitorInteracting(): boolean {
  if (typeof document === "undefined") return false;
  const active = document.activeElement as HTMLElement | null;
  if (active) {
    const tag = active.tagName;
    if (
      tag === "INPUT" ||
      tag === "TEXTAREA" ||
      tag === "SELECT" ||
      active.isContentEditable
    ) {
      return true;
    }
  }
  if (document.querySelector('[role="dialog"][aria-modal="true"]')) {
    return true;
  }
  return false;
}

export default function RandomTransmissionPopup() {
  const { pathname } = useLocation();
  const reduce = Boolean(useReducedMotion());
  const isAdminRoute = pathname.startsWith("/admin");

  const [prefs, setPrefs] = useState<TransmissionPrefs>(() => loadTransmissionPrefs());
  const [library, setLibrary] = useState<TransmissionMessage[]>(() => loadTransmissionsLibrary());
  const [activeItem, setActiveItem] = useState<TransmissionMessage | null>(null);
  const [remainingMs, setRemainingMs] = useState<number>(TRANSMISSION_DISPLAY_MS);
  const [isPaused, setIsPaused] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [signalId, setSignalId] = useState<string>("778-01");

  const prefsRef = useRef(prefs);
  const libraryRef = useRef(library);
  const activeRef = useRef(activeItem);
  const isAdminRef = useRef(isAdminRoute);
  const nextTimerRef = useRef<number | null>(null);

  useEffect(() => {
    prefsRef.current = prefs;
  }, [prefs]);

  useEffect(() => {
    libraryRef.current = library;
  }, [library]);

  useEffect(() => {
    activeRef.current = activeItem;
  }, [activeItem]);

  useEffect(() => {
    isAdminRef.current = isAdminRoute;
    if (isAdminRoute) {
      setSettingsOpen(false);
    }
  }, [isAdminRoute]);

  const showTransmission = useCallback(
    (override?: TransmissionMessage, force = false) => {
      const currentPrefs = prefsRef.current;
      if (!force && (!currentPrefs.enabled || isAdminRef.current || isVisitorInteracting())) {
        return false;
      }

      let chosen: TransmissionMessage | null = override ?? null;
      let nextSeenIds = currentPrefs.seenIds;

      if (!chosen) {
        const picked = pickNextTransmission(
          libraryRef.current,
          currentPrefs.lastPlayer,
          currentPrefs.seenIds,
        );
        if (!picked) return false;
        chosen = picked.item;
        nextSeenIds = picked.nextSeenIds;
      }

      const nextPrefs = saveTransmissionPrefs({
        lastPlayer: chosen.player,
        seenIds: nextSeenIds,
      });
      setPrefs(nextPrefs);
      setActiveItem(chosen);
      setRemainingMs(TRANSMISSION_DISPLAY_MS);
      setIsPaused(false);
      setSettingsOpen(false);
      setSignalId(`CH-${String(Math.floor(10 + Math.random() * 89))}`);

      if (nextPrefs.soundEnabled) {
        playTransmissionPing();
      }
      return true;
    },
    [],
  );

  // Sync library & prefs across components and tabs
  useEffect(() => {
    const syncLibrary = () => setLibrary(loadTransmissionsLibrary());
    const syncPrefs = (event: Event) => {
      const custom = event as CustomEvent<TransmissionPrefs | undefined>;
      setPrefs(custom.detail ?? loadTransmissionPrefs());
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === TRANSMISSIONS_PREFS_KEY) {
        setPrefs(loadTransmissionPrefs());
      } else if (event.key === TRANSMISSIONS_LIBRARY_KEY || event.key === null) {
        syncLibrary();
      }
    };
    const onTrigger = (event: Event) => {
      const custom = event as CustomEvent<{ item?: TransmissionMessage } | undefined>;
      showTransmission(custom.detail?.item, true);
    };

    window.addEventListener(TRANSMISSIONS_UPDATED_EVENT, syncLibrary);
    window.addEventListener(TRANSMISSIONS_PREFS_EVENT, syncPrefs);
    window.addEventListener(TRANSMISSIONS_TRIGGER_EVENT, onTrigger);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(TRANSMISSIONS_UPDATED_EVENT, syncLibrary);
      window.removeEventListener(TRANSMISSIONS_PREFS_EVENT, syncPrefs);
      window.removeEventListener(TRANSMISSIONS_TRIGGER_EVENT, onTrigger);
      window.removeEventListener("storage", onStorage);
    };
  }, [showTransmission]);

  // 2-minute scheduler with polite deferral when visitors are typing/in dialogs/on admin
  useEffect(() => {
    const clearScheduled = () => {
      if (nextTimerRef.current !== null) {
        window.clearTimeout(nextTimerRef.current);
        nextTimerRef.current = null;
      }
    };

    if (!prefs.enabled || isAdminRoute) {
      clearScheduled();
      return;
    }

    const schedule = (delayMs: number) => {
      clearScheduled();
      nextTimerRef.current = window.setTimeout(() => {
        if (!prefsRef.current.enabled || isAdminRef.current) return;
        if (activeRef.current || isVisitorInteracting() || document.hidden) {
          schedule(DEFER_RETRY_MS);
          return;
        }
        const shown = showTransmission();
        schedule(shown ? TRANSMISSION_INTERVAL_MS : DEFER_RETRY_MS);
      }, delayMs);
    };

    schedule(TRANSMISSION_INTERVAL_MS);
    return clearScheduled;
  }, [prefs.enabled, isAdminRoute, showTransmission]);

  // 10-second auto-dismiss countdown (pauses on hover/focus)
  useEffect(() => {
    if (!activeItem || isPaused) return;
    const id = window.setInterval(() => {
      setRemainingMs((prev) => {
        const next = prev - TICK_MS;
        if (next <= 0) {
          setActiveItem(null);
          return 0;
        }
        return next;
      });
    }, TICK_MS);
    return () => window.clearInterval(id);
  }, [activeItem, isPaused]);

  // Close settings popover on Escape
  useEffect(() => {
    if (!settingsOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSettingsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [settingsOpen]);

  const handleClose = () => {
    setActiveItem(null);
    setIsPaused(false);
  };

  const handleToggleEnabled = () => {
    const nextEnabled = !prefs.enabled;
    const next = saveTransmissionPrefs({ enabled: nextEnabled });
    setPrefs(next);
    if (!nextEnabled) {
      setActiveItem(null);
    }
  };

  const handleToggleSound = () => {
    const nextSound = !prefs.soundEnabled;
    const next = saveTransmissionPrefs({ soundEnabled: nextSound });
    setPrefs(next);
    if (nextSound) {
      playTransmissionPing();
    }
  };

  const progressPct = Math.max(0, Math.min(100, (remainingMs / TRANSMISSION_DISPLAY_MS) * 100));

  return (
    <div
      className="pointer-events-none fixed bottom-4 left-4 right-4 z-[60] flex flex-col items-start gap-2 sm:bottom-5 sm:left-5 sm:right-auto sm:w-[23.5rem]"
      aria-live="polite"
      aria-atomic="true"
    >
      {/* Active Sci-Fi Glassmorphic Transmission Popup */}
      <AnimatePresence mode="wait">
        {activeItem && (
          <motion.aside
            key={`${activeItem.id}-${signalId}`}
            role="status"
            aria-label="778 Random Transmission"
            initial={reduce ? false : { opacity: 0, y: 18, scale: 0.96, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.97, filter: "blur(4px)" }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onFocus={() => setIsPaused(true)}
            onBlur={() => setIsPaused(false)}
            className="cms-glass-strong pointer-events-auto relative w-full overflow-hidden rounded-[var(--radius-card)] text-foreground"
          >
            {/* Top accent signal beam */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-accent to-transparent opacity-90"
            />
            {/* Soft ambient glow corner */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-8 -top-8 size-28 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--accent)_22%,transparent)_0%,transparent_72%)]"
            />

            {/* Header strip */}
            <div className="relative flex items-center justify-between gap-2 border-b border-foreground/12 px-3.5 py-2">
              <div className="flex min-w-0 items-center gap-2">
                <span className="relative flex size-2 shrink-0" aria-hidden="true">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-65" />
                  <span className="relative inline-flex size-2 rounded-full bg-accent" />
                </span>
                <p className="truncate text-[0.64rem] font-bold uppercase tracking-[0.12em] text-accent">
                  778 Random Transmissions
                </p>
                <span className="hidden rounded-[var(--radius)] border border-accent/30 bg-accent/10 px-1.5 py-0.5 text-[0.56rem] font-bold tracking-[0.08em] text-accent/90 tabular-nums sm:inline">
                  {signalId}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-0.5">
                <button
                  type="button"
                  onClick={handleToggleSound}
                  aria-label={prefs.soundEnabled ? "Mute transmission sound" : "Enable transmission sound"}
                  title={prefs.soundEnabled ? "Sound ON" : "Sound OFF"}
                  className="flex size-7 items-center justify-center rounded-[var(--radius)] text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
                >
                  {prefs.soundEnabled ? (
                    <Volume2 className="size-3.5 text-accent" aria-hidden="true" />
                  ) : (
                    <VolumeX className="size-3.5" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleToggleEnabled}
                  aria-label="Disable popups"
                  title="Disable popups"
                  className="flex size-7 items-center justify-center rounded-[var(--radius)] text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
                >
                  <BellOff className="size-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Close transmission"
                  title="Close"
                  className="flex size-7 items-center justify-center rounded-[var(--radius)] text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Body: Prominent player nickname + joke */}
            <div className="relative flex flex-col gap-2 px-4 py-3.5">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-[family-name:var(--font-heading)] text-[length:var(--text-h3)] normal-case leading-[1.05] tracking-[0.02em] text-foreground [overflow-wrap:anywhere]">
                  {activeItem.player}
                </h3>
                <span className="shrink-0 text-[0.6rem] uppercase tracking-[0.08em] text-muted-foreground tabular-nums">
                  {isPaused ? "Paused" : `${Math.ceil(remainingMs / 1000)}s`}
                </span>
              </div>
              <p className="text-pretty text-[length:var(--text-small)] leading-[1.5] text-foreground/88">
                {activeItem.message}
              </p>
            </div>

            {/* 10s Auto-dismiss progress bar */}
            <div className="h-[2px] w-full bg-foreground/10" aria-hidden="true">
              <div
                className="h-full bg-gradient-to-r from-accent/60 via-accent to-accent transition-[width] duration-100 ease-linear"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Compact Settings Popover (opened from subtle signal pill) */}
      <AnimatePresence>
        {settingsOpen && !isAdminRoute && (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="cms-glass-strong pointer-events-auto flex w-full max-w-[17rem] flex-col gap-2.5 rounded-[var(--radius-card)] p-3 text-foreground"
          >
            <div className="flex items-center justify-between gap-2 border-b border-foreground/12 pb-2">
              <span className="text-[0.64rem] font-bold uppercase tracking-[0.1em] text-accent">
                Transmission Controls
              </span>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                aria-label="Close transmission controls"
                className="flex size-6 items-center justify-center rounded-[var(--radius)] text-muted-foreground hover:bg-foreground/10 hover:text-foreground"
              >
                <X className="size-3" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleToggleEnabled}
              aria-pressed={prefs.enabled}
              className="flex min-h-[36px] w-full items-center justify-between gap-2 rounded-[var(--radius)] border border-foreground/12 bg-background/45 px-2.5 py-1.5 text-[0.74rem] transition-colors hover:border-accent/50"
            >
              <span className="text-foreground/90">Popups (every 2 min)</span>
              <span
                className={
                  prefs.enabled
                    ? "rounded-full bg-accent/20 px-2 py-0.5 text-[0.62rem] font-bold uppercase tracking-[0.06em] text-accent"
                    : "rounded-full bg-foreground/10 px-2 py-0.5 text-[0.62rem] font-bold uppercase tracking-[0.06em] text-muted-foreground"
                }
              >
                {prefs.enabled ? "On" : "Off"}
              </span>
            </button>

            <button
              type="button"
              onClick={handleToggleSound}
              aria-pressed={prefs.soundEnabled}
              className="flex min-h-[36px] w-full items-center justify-between gap-2 rounded-[var(--radius)] border border-foreground/12 bg-background/45 px-2.5 py-1.5 text-[0.74rem] transition-colors hover:border-accent/50"
            >
              <span className="flex items-center gap-1.5 text-foreground/90">
                {prefs.soundEnabled ? (
                  <Volume2 className="size-3.5 text-accent" aria-hidden="true" />
                ) : (
                  <VolumeX className="size-3.5 text-muted-foreground" aria-hidden="true" />
                )}
                <span>Signal sound</span>
              </span>
              <span
                className={
                  prefs.soundEnabled
                    ? "rounded-full bg-accent/20 px-2 py-0.5 text-[0.62rem] font-bold uppercase tracking-[0.06em] text-accent"
                    : "rounded-full bg-foreground/10 px-2 py-0.5 text-[0.62rem] font-bold uppercase tracking-[0.06em] text-muted-foreground"
                }
              >
                {prefs.soundEnabled ? "On" : "Off"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => showTransmission(undefined, true)}
              className="flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-[var(--radius)] border border-accent/40 bg-accent/12 px-2.5 py-1.5 text-[0.72rem] font-bold uppercase tracking-[0.06em] text-accent transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              <SkipForward className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Play Random Now</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Subtle corner toggle chip (hidden on /admin so CMS stays distraction-free) */}
      {!isAdminRoute && !activeItem && (
        <button
          type="button"
          onClick={() => setSettingsOpen((prev) => !prev)}
          aria-expanded={settingsOpen}
          aria-label="778 Random Transmissions settings"
          className="cms-glass pointer-events-auto inline-flex min-h-[34px] items-center gap-2 rounded-full px-3 py-1.5 text-[0.66rem] font-bold uppercase tracking-[0.08em] text-foreground/85 transition-colors hover:!border-accent/60 hover:text-accent"
        >
          {prefs.enabled ? (
            <Radio className="size-3.5 shrink-0 text-accent" aria-hidden="true" />
          ) : (
            <BellOff className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
          )}
          <span>778</span>
          <Settings2 className="size-3 shrink-0 opacity-70" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
