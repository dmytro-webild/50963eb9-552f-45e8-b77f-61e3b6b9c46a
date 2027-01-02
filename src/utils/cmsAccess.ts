import type { CmsTabId } from "@/utils/cmsAudit";

export type CmsAccessRole = "owner" | "editor" | "guest";

export type CmsUser = {
  id: string;
  name: string;
  username: string;
  role: CmsAccessRole;
  salt: string;
  passwordHash: string;
  enabled: boolean;
  permissions: CmsTabId[];
  notes?: string;
  createdAt: string;
  lastLoginAt?: string;
};

export type CmsSession = {
  userId: string;
  signedInAt: string;
};

export type PermissionOption = {
  id: CmsTabId;
  label: string;
};

export type PermissionGroup = {
  id: string;
  label: string;
  items: PermissionOption[];
};

export const CMS_USERS_STORAGE_KEY = "protocol778:cms-users:v1";
export const CMS_SESSION_STORAGE_KEY = "protocol778:cms-session:v1";
export const CMS_ACCESS_EVENT = "protocol778:cms-access-updated";

export const CMS_PERMISSION_GROUPS: PermissionGroup[] = [
  {
    id: "workspace",
    label: "Workspace",
    items: [
      { id: "overview", label: "Overview" },
      { id: "access", label: "Access & Users" },
      { id: "verification", label: "Verification Log" },
      { id: "media", label: "Media Library" },
      { id: "history", label: "History & Backups" },
    ],
  },
  {
    id: "brand",
    label: "Layout & Brand",
    items: [
      { id: "visibility", label: "Visibility" },
      { id: "site", label: "Site & Nav" },
    ],
  },
  {
    id: "opening",
    label: "Opening & Story",
    items: [
      { id: "hero", label: "Hero" },
      { id: "statement", label: "Statement Quote" },
      { id: "plan", label: "Plan Steps" },
      { id: "journey", label: "Journey Strip" },
      { id: "migration", label: "Migration Center" },
    ],
  },
  {
    id: "community",
    label: "Community & Alliances",
    items: [
      { id: "community", label: "Community" },
      { id: "testimonials-alliances", label: "Voices & Alliances" },
      { id: "stories", label: "Testimonials" },
      { id: "recruitment", label: "Alliances & Power" },
      { id: "transmissions", label: "778 Transmissions" },
    ],
  },
  {
    id: "guides",
    label: "Guides & Stats",
    items: [
      { id: "tiers", label: "Tier Reference" },
      { id: "metrics", label: "Metrics" },
      { id: "migration-guide", label: "Migration Guide" },
      { id: "faq", label: "FAQ Guide" },
    ],
  },
  {
    id: "contact",
    label: "Contact",
    items: [{ id: "contact", label: "Contact Form" }],
  },
];

export const ALL_CMS_TAB_IDS: CmsTabId[] = CMS_PERMISSION_GROUPS.flatMap((group) =>
  group.items.map((item) => item.id),
);

const VALID_TAB_SET = new Set<string>(ALL_CMS_TAB_IDS);

export type PermissionPreset = {
  id: string;
  label: string;
  description: string;
  permissions: CmsTabId[];
};

export const PERMISSION_PRESETS: PermissionPreset[] = [
  {
    id: "full-editor",
    label: "Full Editor",
    description: "All content sections (no Access & Users admin)",
    permissions: ALL_CMS_TAB_IDS.filter((id) => id !== "access"),
  },
  {
    id: "community-alliances",
    label: "Alliances & Community",
    description: "Alliances, testimonials, community & transmissions",
    permissions: [
      "overview",
      "community",
      "testimonials-alliances",
      "stories",
      "recruitment",
      "transmissions",
      "media",
    ],
  },
  {
    id: "guides-faq",
    label: "Guides & Stats",
    description: "Migration guide, tier reference, metrics & FAQ",
    permissions: ["overview", "tiers", "metrics", "migration-guide", "faq", "migration"],
  },
  {
    id: "guest-helper",
    label: "Guest Helper",
    description: "Alliances & testimonials only",
    permissions: ["testimonials-alliances", "recruitment", "stories"],
  },
];

function canUseLocalStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function canUseSessionStorage(): boolean {
  return typeof window !== "undefined" && typeof window.sessionStorage !== "undefined";
}

function dispatchAccessEvent() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(CMS_ACCESS_EVENT));
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function generateSalt(): string {
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const arr = new Uint8Array(12);
    crypto.getRandomValues(arr);
    return bytesToHex(arr);
  }
  return `${Date.now().toString(16)}${Math.random().toString(16).slice(2, 12)}`;
}

export function generatePasscode(length = 10): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
  let result = "";
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const arr = new Uint8Array(length);
    crypto.getRandomValues(arr);
    for (let i = 0; i < length; i++) {
      result += alphabet[arr[i] % alphabet.length];
    }
    return result;
  }
  for (let i = 0; i < length; i++) {
    result += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return result;
}

function fallbackHash(input: string): string {
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `fb-${(h2 >>> 0).toString(16).padStart(8, "0")}${(h1 >>> 0).toString(16).padStart(8, "0")}`;
}

export async function hashPassword(password: string, salt: string): Promise<string> {
  const payload = `${salt}:${password}`;
  if (typeof crypto !== "undefined" && crypto.subtle && typeof TextEncoder !== "undefined") {
    try {
      const data = new TextEncoder().encode(payload);
      const digest = await crypto.subtle.digest("SHA-256", data);
      return bytesToHex(new Uint8Array(digest));
    } catch {
      return fallbackHash(payload);
    }
  }
  return fallbackHash(payload);
}

function sanitizePermissions(raw: unknown): CmsTabId[] {
  if (!Array.isArray(raw)) return [];
  const unique = new Set<CmsTabId>();
  for (const item of raw) {
    if (typeof item === "string" && VALID_TAB_SET.has(item)) {
      unique.add(item as CmsTabId);
    }
  }
  return Array.from(unique);
}

function isValidUser(value: unknown): value is CmsUser {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const r = value as Record<string, unknown>;
  const roleOk = r.role === "owner" || r.role === "editor" || r.role === "guest";
  return (
    typeof r.id === "string" &&
    r.id.trim().length > 0 &&
    typeof r.name === "string" &&
    r.name.trim().length > 0 &&
    typeof r.username === "string" &&
    roleOk &&
    typeof r.salt === "string" &&
    typeof r.passwordHash === "string" &&
    typeof r.enabled === "boolean" &&
    Array.isArray(r.permissions) &&
    typeof r.createdAt === "string"
  );
}

export function loadCmsUsers(): CmsUser[] {
  if (!canUseLocalStorage()) return [];
  try {
    const raw = window.localStorage.getItem(CMS_USERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidUser).map((u) => ({
      ...u,
      permissions: u.role === "owner" ? [...ALL_CMS_TAB_IDS] : sanitizePermissions(u.permissions),
    }));
  } catch {
    return [];
  }
}

export function saveCmsUsers(
  users: CmsUser[],
): { ok: true } | { ok: false; error: string } {
  if (!canUseLocalStorage()) {
    return { ok: false, error: "Browser storage is unavailable." };
  }
  try {
    window.localStorage.setItem(CMS_USERS_STORAGE_KEY, JSON.stringify(users));
    dispatchAccessEvent();
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not save access settings in browser storage." };
  }
}

export function loadCmsSession(): CmsSession | null {
  if (!canUseSessionStorage()) return null;
  try {
    const raw = window.sessionStorage.getItem(CMS_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return null;
    const r = parsed as Record<string, unknown>;
    if (typeof r.userId !== "string" || typeof r.signedInAt !== "string") return null;
    return { userId: r.userId, signedInAt: r.signedInAt };
  } catch {
    return null;
  }
}

export function saveCmsSession(userId: string): CmsSession {
  const session: CmsSession = { userId, signedInAt: new Date().toISOString() };
  if (canUseSessionStorage()) {
    try {
      window.sessionStorage.setItem(CMS_SESSION_STORAGE_KEY, JSON.stringify(session));
    } catch {
      // ignore session storage errors
    }
  }
  dispatchAccessEvent();
  return session;
}

export function clearCmsSession(): void {
  if (canUseSessionStorage()) {
    try {
      window.sessionStorage.removeItem(CMS_SESSION_STORAGE_KEY);
    } catch {
      // ignore session storage errors
    }
  }
  dispatchAccessEvent();
}

export function getActiveCmsUser(): CmsUser | null {
  const session = loadCmsSession();
  if (!session) return null;
  const users = loadCmsUsers();
  const user = users.find((u) => u.id === session.userId);
  if (!user || !user.enabled) return null;
  return user;
}

export function hasTabPermission(user: CmsUser | null, tab: CmsTabId): boolean {
  if (!user || !user.enabled) return false;
  if (user.role === "owner") return true;
  return user.permissions.includes(tab);
}

export function getFirstAllowedTab(user: CmsUser): CmsTabId {
  if (user.role === "owner") return "overview";
  const ordered = ALL_CMS_TAB_IDS.filter((id) => user.permissions.includes(id));
  return ordered[0] ?? "overview";
}

function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, "");
}

async function hasGuestPasswordCollision(
  users: CmsUser[],
  password: string,
  excludeUserId?: string,
): Promise<boolean> {
  for (const user of users) {
    if (user.id === excludeUserId) continue;
    if (user.role !== "guest") continue;
    const candidate = await hashPassword(password, user.salt);
    if (candidate === user.passwordHash) return true;
  }
  return false;
}

export type CreateCmsUserInput = {
  name: string;
  username?: string;
  role: CmsAccessRole;
  password: string;
  permissions: CmsTabId[];
  notes?: string;
};

export async function createCmsUser(
  input: CreateCmsUserInput,
): Promise<{ ok: true; user: CmsUser } | { ok: false; error: string }> {
  const name = input.name.trim();
  const password = input.password.trim();
  const role = input.role;
  const username = normalizeUsername(input.username ?? "");

  if (!name) return { ok: false, error: "Display name is required." };
  if (password.length < 4) {
    return { ok: false, error: "Password must be at least 4 characters." };
  }
  if (role !== "guest" && !username) {
    return { ok: false, error: "Username is required for Owner and Editor accounts." };
  }

  const users = loadCmsUsers();

  if (username && users.some((u) => u.username === username && u.role !== "guest")) {
    return { ok: false, error: `Username "${username}" already exists.` };
  }

  if (role === "guest" && (await hasGuestPasswordCollision(users, password))) {
    return {
      ok: false,
      error: "Another guest already uses this passcode. Choose a unique passcode so login stays unambiguous.",
    };
  }

  const permissions =
    role === "owner" ? [...ALL_CMS_TAB_IDS] : sanitizePermissions(input.permissions);
  if (role !== "owner" && permissions.length === 0) {
    return { ok: false, error: "Grant at least one CMS section permission." };
  }

  const salt = generateSalt();
  const passwordHash = await hashPassword(password, salt);
  const user: CmsUser = {
    id: `cms-user-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    name,
    username: role === "guest" ? "" : username,
    role,
    salt,
    passwordHash,
    enabled: true,
    permissions,
    notes: input.notes?.trim() || undefined,
    createdAt: new Date().toISOString(),
  };

  const saved = saveCmsUsers([...users, user]);
  if (!saved.ok) return saved;
  return { ok: true, user };
}

export type UpdateCmsUserPatch = {
  name?: string;
  username?: string;
  role?: CmsAccessRole;
  newPassword?: string;
  enabled?: boolean;
  permissions?: CmsTabId[];
  notes?: string;
};

export async function updateCmsUser(
  id: string,
  patch: UpdateCmsUserPatch,
): Promise<{ ok: true; user: CmsUser } | { ok: false; error: string }> {
  const users = loadCmsUsers();
  const idx = users.findIndex((u) => u.id === id);
  if (idx === -1) return { ok: false, error: "User not found." };

  const current = users[idx];
  const nextRole = patch.role ?? current.role;
  const nextEnabled = patch.enabled ?? current.enabled;
  const nextName = patch.name !== undefined ? patch.name.trim() : current.name;
  const nextUsername =
    nextRole === "guest"
      ? ""
      : patch.username !== undefined
        ? normalizeUsername(patch.username)
        : current.username;

  if (!nextName) return { ok: false, error: "Display name cannot be empty." };
  if (nextRole !== "guest" && !nextUsername) {
    return { ok: false, error: "Username is required for Owner and Editor accounts." };
  }

  if (
    nextUsername &&
    users.some((u) => u.id !== id && u.role !== "guest" && u.username === nextUsername)
  ) {
    return { ok: false, error: `Username "${nextUsername}" is already in use.` };
  }

  const remainingActiveOwners = users.filter(
    (u) => u.id !== id && u.role === "owner" && u.enabled,
  ).length;
  if (current.role === "owner" && current.enabled && (nextRole !== "owner" || !nextEnabled)) {
    if (remainingActiveOwners === 0) {
      return { ok: false, error: "At least one active Owner account must remain." };
    }
  }

  const nextPermissions =
    nextRole === "owner"
      ? [...ALL_CMS_TAB_IDS]
      : patch.permissions !== undefined
        ? sanitizePermissions(patch.permissions)
        : current.permissions;

  if (nextRole !== "owner" && nextPermissions.length === 0) {
    return { ok: false, error: "Grant at least one CMS section permission." };
  }

  let nextSalt = current.salt;
  let nextHash = current.passwordHash;
  if (patch.newPassword !== undefined && patch.newPassword.trim().length > 0) {
    const cleanPass = patch.newPassword.trim();
    if (cleanPass.length < 4) {
      return { ok: false, error: "Password must be at least 4 characters." };
    }
    if (nextRole === "guest" && (await hasGuestPasswordCollision(users, cleanPass, id))) {
      return {
        ok: false,
        error: "Another guest already uses this passcode. Choose a unique passcode.",
      };
    }
    nextSalt = generateSalt();
    nextHash = await hashPassword(cleanPass, nextSalt);
  }

  const updated: CmsUser = {
    ...current,
    name: nextName,
    username: nextUsername,
    role: nextRole,
    salt: nextSalt,
    passwordHash: nextHash,
    enabled: nextEnabled,
    permissions: nextPermissions,
    notes: patch.notes !== undefined ? patch.notes.trim() || undefined : current.notes,
  };

  const nextUsers = users.slice();
  nextUsers[idx] = updated;
  const saved = saveCmsUsers(nextUsers);
  if (!saved.ok) return saved;
  return { ok: true, user: updated };
}

export function deleteCmsUser(
  id: string,
): { ok: true } | { ok: false; error: string } {
  const users = loadCmsUsers();
  const target = users.find((u) => u.id === id);
  if (!target) return { ok: false, error: "User not found." };

  if (target.role === "owner" && target.enabled) {
    const otherActiveOwners = users.filter(
      (u) => u.id !== id && u.role === "owner" && u.enabled,
    ).length;
    if (otherActiveOwners === 0) {
      return { ok: false, error: "Cannot delete the last active Owner account." };
    }
  }

  const next = users.filter((u) => u.id !== id);
  const saved = saveCmsUsers(next);
  if (!saved.ok) return saved;

  const session = loadCmsSession();
  if (session?.userId === id) {
    clearCmsSession();
  }
  return { ok: true };
}

function recordLastLogin(userId: string): void {
  const users = loadCmsUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) return;
  const next = users.slice();
  next[idx] = { ...next[idx], lastLoginAt: new Date().toISOString() };
  saveCmsUsers(next);
}

export async function verifyUserCredentials(
  usernameRaw: string,
  passwordRaw: string,
): Promise<CmsUser | null> {
  const username = normalizeUsername(usernameRaw);
  const password = passwordRaw.trim();
  if (!username || !password) return null;

  const users = loadCmsUsers();
  const user = users.find((u) => u.role !== "guest" && u.username === username);
  if (!user || !user.enabled) return null;

  const hash = await hashPassword(password, user.salt);
  if (hash !== user.passwordHash) return null;

  recordLastLogin(user.id);
  saveCmsSession(user.id);
  return { ...user, lastLoginAt: new Date().toISOString() };
}

export async function verifyGuestPassword(passwordRaw: string): Promise<CmsUser | null> {
  const password = passwordRaw.trim();
  if (!password) return null;

  const users = loadCmsUsers();
  const guests = users.filter((u) => u.role === "guest" && u.enabled);
  for (const guest of guests) {
    const hash = await hashPassword(password, guest.salt);
    if (hash === guest.passwordHash) {
      recordLastLogin(guest.id);
      saveCmsSession(guest.id);
      return { ...guest, lastLoginAt: new Date().toISOString() };
    }
  }
  return null;
}
