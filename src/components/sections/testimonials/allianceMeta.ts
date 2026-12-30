export type AllianceMeta = {
  code: string;
  label: string;
  accentClass: string;
  borderClass: string;
  surfaceClass: string;
  ringClass: string;
  glowClass: string;
};

const ALLIANCE_STYLES: Record<string, Omit<AllianceMeta, "code">> = {
  SWRD: {
    label: "SWRD",
    accentClass: "text-accent",
    borderClass: "border-accent/45",
    surfaceClass: "bg-accent/10",
    ringClass: "ring-accent/40",
    glowClass: "from-accent/20 via-accent/5 to-transparent",
  },
  KoS: {
    label: "KoS",
    accentClass: "text-foreground",
    borderClass: "border-foreground/35",
    surfaceClass: "bg-foreground/10",
    ringClass: "ring-foreground/35",
    glowClass: "from-foreground/15 via-foreground/5 to-transparent",
  },
  BoTH: {
    label: "BoTH",
    accentClass: "text-accent",
    borderClass: "border-accent/35",
    surfaceClass: "bg-accent/8",
    ringClass: "ring-accent/35",
    glowClass: "from-accent/18 via-foreground/5 to-transparent",
  },
  DVSW: {
    label: "DVSW",
    accentClass: "text-foreground",
    borderClass: "border-foreground/30",
    surfaceClass: "bg-muted/80",
    ringClass: "ring-foreground/30",
    glowClass: "from-foreground/14 via-accent/5 to-transparent",
  },
  FLGN: {
    label: "FLGN",
    accentClass: "text-accent",
    borderClass: "border-accent/40",
    surfaceClass: "bg-accent/12",
    ringClass: "ring-accent/45",
    glowClass: "from-accent/22 via-transparent to-transparent",
  },
};

const FALLBACK_STYLE: Omit<AllianceMeta, "code"> = {
  label: "778",
  accentClass: "text-accent",
  borderClass: "border-foreground/25",
  surfaceClass: "bg-muted/60",
  ringClass: "ring-foreground/25",
  glowClass: "from-foreground/10 via-transparent to-transparent",
};

export function getAllianceMeta(code: string, customName?: string): AllianceMeta {
  const normalized = code.trim();
  const base = ALLIANCE_STYLES[normalized] ?? FALLBACK_STYLE;
  return {
    ...base,
    code: normalized || "778",
    label: customName?.trim() || normalized || "State 778",
  };
}

export function getPlayerInitials(nickname: string): string {
  const clean = nickname.replace(/[^A-Za-z0-9À-ÿ\s-]/g, "").trim();
  if (!clean) return "778";
  const parts = clean.split(/[\s-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase();
}

export function formatGlobalPower(value?: number): string {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
    return "Power TBD";
  }
  return Math.round(value).toLocaleString("en-US");
}

export function formatGlobalPowerCompact(value?: number): string {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
    return "TBD";
  }
  if (value >= 1_000_000_000) {
    return `${(value / 1_000_000_000).toFixed(2)}B`;
  }
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1)}M`;
  }
  return Math.round(value).toLocaleString("en-US");
}
