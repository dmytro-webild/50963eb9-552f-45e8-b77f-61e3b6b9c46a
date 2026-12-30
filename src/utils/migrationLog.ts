export const TERMS_VERSION = "1.0";
export const PRIVACY_VERSION = "1.0";
export const FORMULA_VERSION = "S1-S2-EMPIRICAL-v1.0";

export const CONSENT_STATEMENT_TEXT =
  "I agree to the Terms and Conditions and Privacy Policy. I understand that my account information will be stored by PROTOCOL 778 for migration assessment and recruitment purposes.";

export const MIGRATION_LOG_STORAGE_KEY = "protocol778:migration-log:v1";
export const MIGRATION_LOG_EVENT = "protocol778:migration-log-updated";

export type TierId = "regular" | "intermediate" | "advanced" | "elite";

export type VerificationStatus =
  | "pending_review"
  | "verified"
  | "needs_correction"
  | "flagged";

export type MigrationConsentRecord = {
  accepted: boolean;
  acceptedAt: string;
  termsVersion: string;
  privacyVersion: string;
  statementText: string;
};

export type MigrationStatsSnapshot = {
  buildingPower: number;
  techPower: number;
  heroPower: number;
  modVehiclePower: number;
  t10Unlocked: boolean;
  destroyerEx: boolean;
};

export type MigrationBreakdown = {
  buildingTerm: number;
  techTerm: number;
  heroTerm: number;
  modVehicleTerm: number;
  baseOffset: number;
  t10Bonus: number;
  destroyerBonus: number;
};

export type MigrationHistoryEventType =
  | "submitted"
  | "recalculated"
  | "status_changed"
  | "note_added";

export type MigrationHistoryEvent = {
  id: string;
  timestamp: string;
  type: MigrationHistoryEventType;
  summary: string;
  idempotencyKey?: string;
  score?: number;
  tierName?: string;
  passes?: number;
  formulaVersion?: string;
  stats?: MigrationStatsSnapshot;
  consent?: MigrationConsentRecord;
  previousStatus?: VerificationStatus;
  newStatus?: VerificationStatus;
  note?: string;
  actor?: string;
};

export type MigrationCandidateRecord = {
  id: string;
  candidateKey: string;
  idempotencyKey: string;
  originState: string;
  inGameUsername: string;
  discordUsername: string;
  latestStats: MigrationStatsSnapshot;
  latestScore: number;
  latestTierId: TierId;
  latestTierName: string;
  latestPasses: number;
  latestBreakdown: MigrationBreakdown;
  formulaVersion: string;
  consent: MigrationConsentRecord;
  verificationStatus: VerificationStatus;
  reviewerNote: string;
  createdAt: string;
  updatedAt: string;
  submissionCount: number;
  history: MigrationHistoryEvent[];
  isSample?: boolean;
};

export type SaveMigrationInput = {
  idempotencyKey: string;
  originState: string;
  inGameUsername: string;
  discordUsername: string;
  stats: MigrationStatsSnapshot;
  score: number;
  tierId: TierId;
  tierName: string;
  passes: number;
  breakdown: MigrationBreakdown;
  formulaVersion: string;
  consent: MigrationConsentRecord;
};

export type SaveMigrationResult =
  | { ok: true; record: MigrationCandidateRecord; deduplicated: boolean }
  | { ok: false; error: string };

export const STATUS_META: Record<
  VerificationStatus,
  { label: string; badgeClass: string; description: string }
> = {
  pending_review: {
    label: "Pending Review",
    badgeClass: "border-accent/45 bg-accent/12 text-accent",
    description: "Awaiting coordinator check against in-game screenshots.",
  },
  verified: {
    label: "Verified",
    badgeClass: "border-foreground/35 bg-foreground/12 text-foreground",
    description: "Submitted statistics confirmed by a reviewer.",
  },
  needs_correction: {
    label: "Needs Correction",
    badgeClass: "border-accent/65 bg-muted text-accent",
    description: "Candidate asked to resubmit updated power numbers.",
  },
  flagged: {
    label: "Flagged",
    badgeClass: "border-destructive/55 bg-destructive/15 text-foreground",
    description: "Discrepancy or duplicate review required.",
  },
};

const SAMPLE_RECORDS: MigrationCandidateRecord[] = [
  {
    id: "MIG-SAMPLE-001",
    candidateKey: "772::samplescout_01::scout_demo_01",
    idempotencyKey: "sample-idem-001-b",
    originState: "772",
    inGameUsername: "SampleScout_01",
    discordUsername: "scout_demo_01",
    latestStats: {
      buildingPower: 145,
      techPower: 120,
      heroPower: 38,
      modVehiclePower: 19,
      t10Unlocked: true,
      destroyerEx: false,
    },
    latestScore: 53.4,
    latestTierId: "advanced",
    latestTierName: "Advanced",
    latestPasses: 20,
    latestBreakdown: {
      buildingTerm: 8.7,
      techTerm: 7.2,
      heroTerm: 45.6,
      modVehicleTerm: 20.9,
      baseOffset: -45,
      t10Bonus: 16,
      destroyerBonus: 0,
    },
    formulaVersion: FORMULA_VERSION,
    consent: {
      accepted: true,
      acceptedAt: "2026-12-28T18:42:00.000Z",
      termsVersion: TERMS_VERSION,
      privacyVersion: PRIVACY_VERSION,
      statementText: CONSENT_STATEMENT_TEXT,
    },
    verificationStatus: "pending_review",
    reviewerNote: "Sample record for previewing the verification workflow.",
    createdAt: "2026-12-27T14:15:00.000Z",
    updatedAt: "2026-12-28T18:42:00.000Z",
    submissionCount: 2,
    isSample: true,
    history: [
      {
        id: "hist-s1-a",
        timestamp: "2026-12-27T14:15:00.000Z",
        type: "submitted",
        summary: "Initial calculation submitted (37.40M · Intermediate).",
        idempotencyKey: "sample-idem-001-a",
        score: 37.4,
        tierName: "Intermediate",
        passes: 15,
        formulaVersion: FORMULA_VERSION,
        stats: {
          buildingPower: 145,
          techPower: 120,
          heroPower: 38,
          modVehiclePower: 19,
          t10Unlocked: false,
          destroyerEx: false,
        },
        consent: {
          accepted: true,
          acceptedAt: "2026-12-27T14:15:00.000Z",
          termsVersion: TERMS_VERSION,
          privacyVersion: PRIVACY_VERSION,
          statementText: CONSENT_STATEMENT_TEXT,
        },
        actor: "Candidate",
      },
      {
        id: "hist-s1-b",
        timestamp: "2026-12-28T18:42:00.000Z",
        type: "recalculated",
        summary: "Resubmitted with T10 unlocked (53.40M · Advanced).",
        idempotencyKey: "sample-idem-001-b",
        score: 53.4,
        tierName: "Advanced",
        passes: 20,
        formulaVersion: FORMULA_VERSION,
        stats: {
          buildingPower: 145,
          techPower: 120,
          heroPower: 38,
          modVehiclePower: 19,
          t10Unlocked: true,
          destroyerEx: false,
        },
        consent: {
          accepted: true,
          acceptedAt: "2026-12-28T18:42:00.000Z",
          termsVersion: TERMS_VERSION,
          privacyVersion: PRIVACY_VERSION,
          statementText: CONSENT_STATEMENT_TEXT,
        },
        actor: "Candidate",
      },
    ],
  },
  {
    id: "MIG-SAMPLE-002",
    candidateKey: "781::samplevanguard_02::vanguard_demo_02",
    idempotencyKey: "sample-idem-002-a",
    originState: "781",
    inGameUsername: "SampleVanguard_02",
    discordUsername: "vanguard_demo_02",
    latestStats: {
      buildingPower: 220,
      techPower: 195,
      heroPower: 52,
      modVehiclePower: 34,
      t10Unlocked: true,
      destroyerEx: true,
    },
    latestScore: 138.7,
    latestTierId: "elite",
    latestTierName: "Elite",
    latestPasses: 50,
    latestBreakdown: {
      buildingTerm: 13.2,
      techTerm: 11.7,
      heroTerm: 62.4,
      modVehicleTerm: 37.4,
      baseOffset: -45,
      t10Bonus: 16,
      destroyerBonus: 43,
    },
    formulaVersion: FORMULA_VERSION,
    consent: {
      accepted: true,
      acceptedAt: "2026-12-26T09:10:00.000Z",
      termsVersion: TERMS_VERSION,
      privacyVersion: PRIVACY_VERSION,
      statementText: CONSENT_STATEMENT_TEXT,
    },
    verificationStatus: "verified",
    reviewerNote: "Sample verified entry demonstrating completed review history.",
    createdAt: "2026-12-26T09:10:00.000Z",
    updatedAt: "2026-12-26T11:30:00.000Z",
    submissionCount: 1,
    isSample: true,
    history: [
      {
        id: "hist-s2-a",
        timestamp: "2026-12-26T09:10:00.000Z",
        type: "submitted",
        summary: "Initial calculation submitted (138.70M · Elite).",
        idempotencyKey: "sample-idem-002-a",
        score: 138.7,
        tierName: "Elite",
        passes: 50,
        formulaVersion: FORMULA_VERSION,
        stats: {
          buildingPower: 220,
          techPower: 195,
          heroPower: 52,
          modVehiclePower: 34,
          t10Unlocked: true,
          destroyerEx: true,
        },
        consent: {
          accepted: true,
          acceptedAt: "2026-12-26T09:10:00.000Z",
          termsVersion: TERMS_VERSION,
          privacyVersion: PRIVACY_VERSION,
          statementText: CONSENT_STATEMENT_TEXT,
        },
        actor: "Candidate",
      },
      {
        id: "hist-s2-b",
        timestamp: "2026-12-26T11:30:00.000Z",
        type: "status_changed",
        summary: "Status updated from Pending Review to Verified.",
        previousStatus: "pending_review",
        newStatus: "verified",
        note: "Sample verified entry demonstrating completed review history.",
        actor: "Admin Preview",
      },
    ],
  },
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function makeCandidateKey(originState: string, inGameUsername: string, discordUsername: string): string {
  return `${originState.trim().toLowerCase()}::${inGameUsername.trim().toLowerCase()}::${discordUsername.trim().toLowerCase()}`;
}

export function createIdempotencyKey(): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `idem-${Date.now().toString(36)}-${rand}`;
}

function makeRecordId(): string {
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `MIG-778-${rand}`;
}

function makeEventId(): string {
  const rand = Math.random().toString(36).slice(2, 7);
  return `evt-${Date.now().toString(36)}-${rand}`;
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function emitLogUpdated() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(MIGRATION_LOG_EVENT));
}

function writeRawLog(records: MigrationCandidateRecord[]): { ok: true } | { ok: false; error: string } {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return { ok: false, error: "Browser storage is unavailable in this session." };
    }
    window.localStorage.setItem(MIGRATION_LOG_STORAGE_KEY, JSON.stringify(records));
    emitLogUpdated();
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: "Could not save your record in browser storage. Please clear space or try again.",
    };
  }
}

export function loadMigrationLog(): MigrationCandidateRecord[] {
  if (typeof window === "undefined" || !window.localStorage) {
    return SAMPLE_RECORDS;
  }
  try {
    const raw = window.localStorage.getItem(MIGRATION_LOG_STORAGE_KEY);
    if (!raw) {
      return SAMPLE_RECORDS;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return SAMPLE_RECORDS;
    return parsed.filter((entry): entry is MigrationCandidateRecord => {
      return (
        isRecord(entry) &&
        typeof entry.id === "string" &&
        typeof entry.originState === "string" &&
        typeof entry.inGameUsername === "string" &&
        typeof entry.discordUsername === "string" &&
        typeof entry.latestScore === "number" &&
        Array.isArray(entry.history)
      );
    });
  } catch {
    return SAMPLE_RECORDS;
  }
}

export async function saveMigrationRecord(input: SaveMigrationInput): Promise<SaveMigrationResult> {
  // Brief confirmation tick so the save-before-reveal state is clearly observable
  await new Promise<void>((resolve) => {
    window.setTimeout(resolve, 420);
  });

  if (!input.consent.accepted) {
    return { ok: false, error: "Mandatory consent is required before saving or calculating." };
  }

  const existing = loadMigrationLog();

  // Idempotency check: retrying the same submission key never duplicates a record or history item
  const duplicateRecord = existing.find(
    (rec) =>
      rec.idempotencyKey === input.idempotencyKey ||
      rec.history.some((ev) => ev.idempotencyKey === input.idempotencyKey),
  );
  if (duplicateRecord) {
    return { ok: true, record: duplicateRecord, deduplicated: true };
  }

  const now = input.consent.acceptedAt || new Date().toISOString();
  const candidateKey = makeCandidateKey(
    input.originState,
    input.inGameUsername,
    input.discordUsername,
  );
  const existingIndex = existing.findIndex(
    (rec) => rec.candidateKey === candidateKey && !rec.isSample,
  );

  let updatedRecord: MigrationCandidateRecord;
  let nextRecords: MigrationCandidateRecord[];

  if (existingIndex >= 0) {
    const prev = existing[existingIndex];
    const event: MigrationHistoryEvent = {
      id: makeEventId(),
      timestamp: now,
      type: "recalculated",
      summary: `Recalculated and saved (${input.score.toFixed(2)}M · ${input.tierName}).`,
      idempotencyKey: input.idempotencyKey,
      score: input.score,
      tierName: input.tierName,
      passes: input.passes,
      formulaVersion: input.formulaVersion,
      stats: { ...input.stats },
      consent: { ...input.consent },
      actor: "Candidate",
    };

    updatedRecord = {
      ...prev,
      idempotencyKey: input.idempotencyKey,
      latestStats: { ...input.stats },
      latestScore: input.score,
      latestTierId: input.tierId,
      latestTierName: input.tierName,
      latestPasses: input.passes,
      latestBreakdown: { ...input.breakdown },
      formulaVersion: input.formulaVersion,
      consent: { ...input.consent },
      verificationStatus: "pending_review",
      updatedAt: now,
      submissionCount: prev.submissionCount + 1,
      history: [...prev.history, event],
    };

    nextRecords = [
      updatedRecord,
      ...existing.filter((_, idx) => idx !== existingIndex),
    ];
  } else {
    const event: MigrationHistoryEvent = {
      id: makeEventId(),
      timestamp: now,
      type: "submitted",
      summary: `Initial calculation saved (${input.score.toFixed(2)}M · ${input.tierName}).`,
      idempotencyKey: input.idempotencyKey,
      score: input.score,
      tierName: input.tierName,
      passes: input.passes,
      formulaVersion: input.formulaVersion,
      stats: { ...input.stats },
      consent: { ...input.consent },
      actor: "Candidate",
    };

    updatedRecord = {
      id: makeRecordId(),
      candidateKey,
      idempotencyKey: input.idempotencyKey,
      originState: input.originState.trim(),
      inGameUsername: input.inGameUsername.trim(),
      discordUsername: input.discordUsername.trim(),
      latestStats: { ...input.stats },
      latestScore: input.score,
      latestTierId: input.tierId,
      latestTierName: input.tierName,
      latestPasses: input.passes,
      latestBreakdown: { ...input.breakdown },
      formulaVersion: input.formulaVersion,
      consent: { ...input.consent },
      verificationStatus: "pending_review",
      reviewerNote: "",
      createdAt: now,
      updatedAt: now,
      submissionCount: 1,
      history: [event],
    };

    nextRecords = [updatedRecord, ...existing];
  }

  const writeResult = writeRawLog(nextRecords);
  if (!writeResult.ok) {
    return writeResult;
  }

  return { ok: true, record: updatedRecord, deduplicated: false };
}

export function updateCandidateVerification(
  id: string,
  nextStatus: VerificationStatus,
  note: string,
): { ok: true; records: MigrationCandidateRecord[] } | { ok: false; error: string } {
  const existing = loadMigrationLog();
  const idx = existing.findIndex((r) => r.id === id);
  if (idx < 0) {
    return { ok: false, error: "Candidate record not found." };
  }

  const prev = existing[idx];
  const trimmedNote = note.trim();
  const statusChanged = prev.verificationStatus !== nextStatus;
  const noteChanged = prev.reviewerNote !== trimmedNote;

  if (!statusChanged && !noteChanged) {
    return { ok: true, records: existing };
  }

  const now = new Date().toISOString();
  const newEvents: MigrationHistoryEvent[] = [];

  if (statusChanged) {
    newEvents.push({
      id: makeEventId(),
      timestamp: now,
      type: "status_changed",
      summary: `Status updated from ${STATUS_META[prev.verificationStatus].label} to ${STATUS_META[nextStatus].label}.`,
      previousStatus: prev.verificationStatus,
      newStatus: nextStatus,
      note: trimmedNote || undefined,
      actor: "Admin Preview",
    });
  } else if (noteChanged) {
    newEvents.push({
      id: makeEventId(),
      timestamp: now,
      type: "note_added",
      summary: "Reviewer note updated.",
      note: trimmedNote || undefined,
      actor: "Admin Preview",
    });
  }

  const updated: MigrationCandidateRecord = {
    ...prev,
    verificationStatus: nextStatus,
    reviewerNote: trimmedNote,
    updatedAt: now,
    history: [...prev.history, ...newEvents],
  };

  const nextRecords = existing.map((rec, index) => (index === idx ? updated : rec));
  const res = writeRawLog(nextRecords);
  if (!res.ok) return res;
  return { ok: true, records: nextRecords };
}

export function deleteCandidateRecord(
  id: string,
): { ok: true; records: MigrationCandidateRecord[] } | { ok: false; error: string } {
  const existing = loadMigrationLog();
  const nextRecords = existing.filter((rec) => rec.id !== id);
  const res = writeRawLog(nextRecords);
  if (!res.ok) return res;
  return { ok: true, records: nextRecords };
}

export function clearSampleRecords(): { ok: true; records: MigrationCandidateRecord[] } | { ok: false; error: string } {
  const existing = loadMigrationLog();
  const nextRecords = existing.filter((rec) => !rec.isSample);
  const res = writeRawLog(nextRecords);
  if (!res.ok) return res;
  return { ok: true, records: nextRecords };
}

function escapeCsvCell(value: string | number | boolean): string {
  const text = String(value);
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export function exportVerificationLogCsv(records: MigrationCandidateRecord[]): string {
  const headers = [
    "Record ID",
    "Sample Data",
    "Verification Status",
    "Origin State",
    "In-Game Username",
    "Discord Username",
    "Migration Score (M)",
    "Tier",
    "Estimated Passes",
    "Building Power (M)",
    "Tech Power (M)",
    "Hero Power (M)",
    "Mod Vehicle Power (M)",
    "T10 Unlocked",
    "Destroyer EX",
    "Formula Version",
    "Consent Accepted",
    "Consent Timestamp",
    "Terms Version",
    "Privacy Version",
    "Submissions Count",
    "History Events",
    "Reviewer Note",
    "Created At",
    "Updated At",
  ];

  const rows = records.map((rec) => [
    rec.id,
    rec.isSample ? "Yes" : "No",
    STATUS_META[rec.verificationStatus].label,
    rec.originState,
    rec.inGameUsername,
    rec.discordUsername,
    rec.latestScore.toFixed(2),
    rec.latestTierName,
    rec.latestPasses,
    rec.latestStats.buildingPower,
    rec.latestStats.techPower,
    rec.latestStats.heroPower,
    rec.latestStats.modVehiclePower,
    rec.latestStats.t10Unlocked ? "Yes" : "No",
    rec.latestStats.destroyerEx ? "Yes" : "No",
    rec.formulaVersion,
    rec.consent.accepted ? "Yes" : "No",
    rec.consent.acceptedAt,
    rec.consent.termsVersion,
    rec.consent.privacyVersion,
    rec.submissionCount,
    rec.history.length,
    rec.reviewerNote,
    rec.createdAt,
    rec.updatedAt,
  ]);

  return [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((row) => row.map(escapeCsvCell).join(",")),
  ].join("\n");
}
