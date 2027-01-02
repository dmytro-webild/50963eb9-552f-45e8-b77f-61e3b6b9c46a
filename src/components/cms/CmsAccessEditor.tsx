import { useEffect, useMemo, useState } from "react";
import {
  Check,
  ChevronDown,
  Copy,
  Eye,
  EyeOff,
  HardDrive,
  KeyRound,
  LogOut,
  Plus,
  RefreshCw,
  Shield,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import type { CmsTabId } from "@/utils/cmsAudit";
import {
  ALL_CMS_TAB_IDS,
  CMS_ACCESS_EVENT,
  CMS_PERMISSION_GROUPS,
  CMS_USERS_STORAGE_KEY,
  PERMISSION_PRESETS,
  createCmsUser,
  deleteCmsUser,
  generatePasscode,
  loadCmsUsers,
  updateCmsUser,
  type CmsAccessRole,
  type CmsUser,
} from "@/utils/cmsAccess";
import {
  cn,
  FIELD_CLASS,
  formatRelativeTime,
  LABEL_CLASS,
  TEXTAREA_CLASS,
} from "@/components/cms/cmsStyles";

const ROLE_META: Record<
  CmsAccessRole,
  { label: string; badgeClass: string; hint: string }
> = {
  owner: {
    label: "Owner",
    badgeClass: "border-accent/50 bg-accent/15 text-accent",
    hint: "Full access including user management",
  },
  editor: {
    label: "Editor",
    badgeClass: "border-foreground/30 bg-foreground/10 text-foreground",
    hint: "Username + password with selected sections",
  },
  guest: {
    label: "Guest · Passcode",
    badgeClass: "border-accent/30 bg-background/55 text-accent/90",
    hint: "Logs in with password only",
  },
};

function PermissionMatrix({
  selected,
  disabled,
  onChange,
}: {
  selected: CmsTabId[];
  disabled?: boolean;
  onChange: (next: CmsTabId[]) => void;
}) {
  const selectedSet = useMemo(() => new Set<CmsTabId>(selected), [selected]);

  const toggleTab = (id: CmsTabId) => {
    if (disabled) return;
    const next = new Set(selectedSet);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onChange(Array.from(next));
  };

  const toggleGroup = (ids: CmsTabId[], enableAll: boolean) => {
    if (disabled) return;
    const next = new Set(selectedSet);
    for (const id of ids) {
      if (enableAll) next.add(id);
      else next.delete(id);
    }
    onChange(Array.from(next));
  };

  return (
    <div className="flex flex-col gap-2.5">
      {!disabled && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[0.6rem] font-bold uppercase tracking-[0.08em] text-muted-foreground">
            Presets:
          </span>
          {PERMISSION_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              title={preset.description}
              onClick={() => onChange([...preset.permissions])}
              className="rounded-full border border-foreground/14 bg-background/45 px-2.5 py-1 text-[0.64rem] font-bold uppercase tracking-[0.04em] text-foreground/85 transition-colors hover:border-accent/60 hover:text-accent"
            >
              {preset.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => onChange([...ALL_CMS_TAB_IDS])}
            className="rounded-full border border-foreground/14 bg-background/45 px-2.5 py-1 text-[0.64rem] uppercase tracking-[0.04em] text-muted-foreground hover:border-accent/50 hover:text-foreground"
          >
            Select All
          </button>
          <button
            type="button"
            onClick={() => onChange([])}
            className="rounded-full border border-foreground/14 bg-background/45 px-2.5 py-1 text-[0.64rem] uppercase tracking-[0.04em] text-muted-foreground hover:border-destructive/50 hover:text-foreground"
          >
            Clear
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {CMS_PERMISSION_GROUPS.map((group) => {
          const groupIds = group.items.map((item) => item.id);
          const count = groupIds.filter((id) => selectedSet.has(id)).length;
          const allSelected = count === groupIds.length;
          return (
            <div
              key={group.id}
              className="cms-glass-subtle flex flex-col gap-2 rounded-[var(--radius)] p-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[0.6rem] font-bold uppercase tracking-[0.09em] text-muted-foreground">
                  {group.label} ·{" "}
                  <span className="tabular-nums text-foreground/80">
                    {disabled ? groupIds.length : count}/{groupIds.length}
                  </span>
                </span>
                {!disabled && (
                  <button
                    type="button"
                    onClick={() => toggleGroup(groupIds, !allSelected)}
                    className="text-[0.6rem] font-bold uppercase tracking-[0.05em] text-accent hover:underline"
                  >
                    {allSelected ? "None" : "All"}
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {group.items.map((item) => {
                  const active = disabled || selectedSet.has(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={disabled}
                      aria-pressed={active}
                      onClick={() => toggleTab(item.id)}
                      className={cn(
                        "inline-flex min-h-[28px] items-center gap-1 rounded-[var(--radius)] border px-2 text-[0.68rem] transition-colors",
                        active
                          ? "border-accent/55 bg-accent/15 font-bold text-accent"
                          : "border-foreground/12 bg-background/40 text-muted-foreground hover:border-foreground/30 hover:text-foreground",
                        disabled && "cursor-default opacity-80",
                      )}
                    >
                      {active && <Check className="size-3 shrink-0" aria-hidden="true" />}
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function UserAccessCard({
  user,
  isCurrentUser,
  onNotify,
  onChanged,
}: {
  user: CmsUser;
  isCurrentUser: boolean;
  onNotify: (kind: "ok" | "err", text: string) => void;
  onChanged: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);

  const [name, setName] = useState(user.name);
  const [username, setUsername] = useState(user.username);
  const [role, setRole] = useState<CmsAccessRole>(user.role);
  const [newPassword, setNewPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [notes, setNotes] = useState(user.notes ?? "");
  const [permissions, setPermissions] = useState<CmsTabId[]>(user.permissions);

  useEffect(() => {
    setName(user.name);
    setUsername(user.username);
    setRole(user.role);
    setNotes(user.notes ?? "");
    setPermissions(user.permissions);
  }, [user]);

  const roleMeta = ROLE_META[user.role];
  const permCount = user.role === "owner" ? ALL_CMS_TAB_IDS.length : user.permissions.length;

  const handleToggleEnabled = async () => {
    setBusy(true);
    try {
      const res = await updateCmsUser(user.id, { enabled: !user.enabled });
      if (!res.ok) {
        onNotify("err", res.error);
        return;
      }
      onChanged();
      onNotify(
        "ok",
        res.user.enabled
          ? `Access enabled for ${res.user.name}.`
          : `Access revoked for ${res.user.name}.`,
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSave = async () => {
    setBusy(true);
    try {
      const res = await updateCmsUser(user.id, {
        name,
        username,
        role,
        newPassword: newPassword.trim() || undefined,
        notes,
        permissions,
      });
      if (!res.ok) {
        onNotify("err", res.error);
        return;
      }
      setNewPassword("");
      onChanged();
      onNotify("ok", `Updated access and permissions for ${res.user.name}.`);
    } finally {
      setBusy(false);
    }
  };

  const handleCopyPassword = async () => {
    if (!newPassword.trim()) return;
    try {
      await navigator.clipboard.writeText(newPassword.trim());
      onNotify("ok", "Copied new password to clipboard.");
    } catch {
      onNotify("err", "Clipboard copy was blocked.");
    }
  };

  const handleDelete = () => {
    const res = deleteCmsUser(user.id);
    if (!res.ok) {
      onNotify("err", res.error);
      setConfirmDelete(false);
      return;
    }
    onChanged();
    onNotify("ok", `Removed ${user.name}.`);
  };

  return (
    <div
      className={cn(
        "cms-glass overflow-hidden rounded-[var(--radius-card)] transition-colors",
        !user.enabled && "opacity-70",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2.5 sm:px-4">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
        >
          <span
            className={cn(
              "flex size-8 shrink-0 items-center justify-center rounded-[var(--radius)] border",
              user.role === "owner"
                ? "border-accent/45 bg-accent/15 text-accent"
                : user.role === "guest"
                  ? "border-accent/30 bg-background/50 text-accent/90"
                  : "border-foreground/18 bg-background/50 text-foreground",
            )}
          >
            {user.role === "owner" ? (
              <ShieldCheck className="size-4" aria-hidden="true" />
            ) : user.role === "guest" ? (
              <KeyRound className="size-4" aria-hidden="true" />
            ) : (
              <UserCheck className="size-4" aria-hidden="true" />
            )}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="truncate text-[0.86rem] font-bold text-foreground">
                {user.name}
              </span>
              <span
                className={cn(
                  "rounded-full border px-2 py-0.5 text-[0.58rem] font-bold uppercase tracking-[0.06em]",
                  roleMeta.badgeClass,
                )}
              >
                {roleMeta.label}
              </span>
              {isCurrentUser && (
                <span className="rounded-full border border-foreground/20 bg-foreground/10 px-1.5 py-0.5 text-[0.56rem] font-bold uppercase tracking-[0.05em] text-foreground">
                  You
                </span>
              )}
              {!user.enabled && (
                <span className="rounded-full border border-destructive/45 bg-destructive/15 px-2 py-0.5 text-[0.58rem] font-bold uppercase tracking-[0.06em] text-foreground">
                  Revoked
                </span>
              )}
            </div>
            <p className="mt-0.5 truncate text-[0.68rem] text-muted-foreground tabular-nums">
              {user.role === "guest"
                ? "Password-only login"
                : `@${user.username}`}
              {" · "}
              {permCount}/{ALL_CMS_TAB_IDS.length} sections
              {user.lastLoginAt ? ` · Active ${formatRelativeTime(user.lastLoginAt).replace("Saved ", "")}` : ""}
            </p>
          </div>
        </button>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            role="switch"
            aria-checked={user.enabled}
            aria-label={user.enabled ? `Revoke access for ${user.name}` : `Enable access for ${user.name}`}
            disabled={busy}
            onClick={() => void handleToggleEnabled()}
            className={cn(
              "inline-flex min-h-[30px] items-center rounded-full border px-2.5 text-[0.62rem] font-bold uppercase tracking-[0.06em] transition-colors",
              user.enabled
                ? "border-accent/45 bg-accent/15 text-accent hover:bg-accent/25"
                : "border-foreground/18 bg-background/45 text-muted-foreground hover:text-foreground",
            )}
          >
            {user.enabled ? "Active" : "Paused"}
          </button>

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-label={expanded ? `Collapse ${user.name}` : `Edit permissions for ${user.name}`}
            className="flex size-8 items-center justify-center rounded-[var(--radius)] border border-foreground/12 bg-background/45 text-foreground/80 transition-colors hover:border-accent/50 hover:text-accent"
          >
            <ChevronDown
              className={cn(
                "size-4 transition-transform duration-150",
                expanded && "rotate-180",
              )}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {expanded && (
        <div className="flex flex-col gap-3.5 border-t border-foreground/10 bg-background/25 px-3.5 py-3.5 sm:px-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="flex flex-col gap-1">
              <label htmlFor={`acc-name-${user.id}`} className={LABEL_CLASS}>
                Display Name
              </label>
              <input
                id={`acc-name-${user.id}`}
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={FIELD_CLASS}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor={`acc-role-${user.id}`} className={LABEL_CLASS}>
                Role
              </label>
              <select
                id={`acc-role-${user.id}`}
                value={role}
                onChange={(e) => setRole(e.target.value as CmsAccessRole)}
                className={FIELD_CLASS}
              >
                <option value="guest">Guest (Password only)</option>
                <option value="editor">Editor (User + Password)</option>
                <option value="owner">Owner (Full Admin)</option>
              </select>
            </div>

            {role !== "guest" ? (
              <div className="flex flex-col gap-1">
                <label htmlFor={`acc-user-${user.id}`} className={LABEL_CLASS}>
                  Username
                </label>
                <input
                  id={`acc-user-${user.id}`}
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className={FIELD_CLASS}
                />
              </div>
            ) : (
              <div className="flex flex-col justify-end pb-1.5 text-[0.72rem] text-muted-foreground">
                No username needed — enters with passcode only.
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <label htmlFor={`acc-pass-${user.id}`} className={LABEL_CLASS}>
                {role === "guest" ? "Set New Guest Passcode" : "Reset Password (optional)"}
              </label>
              <div className="flex items-center gap-1.5">
                <div className="relative flex-1">
                  <input
                    id={`acc-pass-${user.id}`}
                    type={showPass ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Leave blank to keep current"
                    className={cn(FIELD_CLASS, "pr-9")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((prev) => !prev)}
                    aria-label={showPass ? "Hide password" : "Show password"}
                    className="absolute right-2 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center text-muted-foreground hover:text-foreground"
                  >
                    {showPass ? (
                      <EyeOff className="size-3.5" aria-hidden="true" />
                    ) : (
                      <Eye className="size-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setNewPassword(generatePasscode(10));
                    setShowPass(true);
                  }}
                  title="Generate passcode"
                  aria-label="Generate passcode"
                  className="flex size-[38px] shrink-0 items-center justify-center rounded-[var(--radius)] border border-foreground/14 bg-background/45 text-foreground/80 hover:border-accent hover:text-accent"
                >
                  <RefreshCw className="size-3.5" aria-hidden="true" />
                </button>
                {newPassword && (
                  <button
                    type="button"
                    onClick={() => void handleCopyPassword()}
                    title="Copy new password"
                    aria-label="Copy new password"
                    className="flex size-[38px] shrink-0 items-center justify-center rounded-[var(--radius)] border border-foreground/14 bg-background/45 text-accent hover:border-accent"
                  >
                    <Copy className="size-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor={`acc-notes-${user.id}`} className={LABEL_CLASS}>
                Notes (optional)
              </label>
              <input
                id={`acc-notes-${user.id}`}
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. R4 helper for alliance power updates"
                className={FIELD_CLASS}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className={LABEL_CLASS}>
              CMS Section Permissions{" "}
              {role === "owner" && "(Owners always have full access)"}
            </span>
            <PermissionMatrix
              selected={role === "owner" ? ALL_CMS_TAB_IDS : permissions}
              disabled={role === "owner"}
              onChange={setPermissions}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-foreground/10 pt-3">
            {confirmDelete ? (
              <div className="flex items-center gap-1.5 rounded-[var(--radius)] border border-destructive/50 bg-destructive/15 px-2.5 py-1">
                <span className="text-[0.68rem] font-bold uppercase tracking-[0.04em] text-foreground">
                  Delete {user.name}?
                </span>
                <button
                  type="button"
                  onClick={handleDelete}
                  className="rounded-[var(--radius)] bg-destructive px-2.5 py-1 text-[0.64rem] font-bold uppercase text-destructive-foreground"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  aria-label="Cancel delete"
                  className="p-1 text-muted-foreground hover:text-foreground"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-[var(--radius)] border border-destructive/35 bg-destructive/10 px-3 text-[0.68rem] font-bold uppercase tracking-[0.05em] text-foreground transition-colors hover:bg-destructive hover:text-destructive-foreground"
              >
                <Trash2 className="size-3.5 shrink-0" aria-hidden="true" />
                <span>Remove</span>
              </button>
            )}

            <button
              type="button"
              disabled={busy}
              onClick={() => void handleSave()}
              className="btn-primary min-h-[36px] px-4 text-[0.72rem] disabled:opacity-60"
            >
              <Check className="size-3.5 shrink-0" aria-hidden="true" />
              <span>{busy ? "Saving..." : "Save Changes"}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function CmsAccessEditor({
  currentUser,
  onNotify,
  onSignOut,
}: {
  currentUser: CmsUser;
  onNotify: (kind: "ok" | "err", text: string) => void;
  onSignOut: () => void;
}) {
  const [users, setUsers] = useState<CmsUser[]>(() => loadCmsUsers());
  const [showCreateForm, setShowCreateForm] = useState(false);

  // Create form state
  const [draftRole, setDraftRole] = useState<CmsAccessRole>("guest");
  const [draftName, setDraftName] = useState("");
  const [draftUsername, setDraftUsername] = useState("");
  const [draftPassword, setDraftPassword] = useState(() => generatePasscode(10));
  const [draftShowPass, setDraftShowPass] = useState(true);
  const [draftNotes, setDraftNotes] = useState("");
  const [draftPerms, setDraftPerms] = useState<CmsTabId[]>([
    "testimonials-alliances",
    "recruitment",
    "stories",
  ]);
  const [creating, setCreating] = useState(false);

  const reloadUsers = () => setUsers(loadCmsUsers());

  useEffect(() => {
    const sync = () => reloadUsers();
    const onStorage = (event: StorageEvent) => {
      if (event.key === CMS_USERS_STORAGE_KEY || event.key === null) sync();
    };
    window.addEventListener(CMS_ACCESS_EVENT, sync);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(CMS_ACCESS_EVENT, sync);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const stats = useMemo(() => {
    const owners = users.filter((u) => u.role === "owner").length;
    const editors = users.filter((u) => u.role === "editor").length;
    const guests = users.filter((u) => u.role === "guest").length;
    const active = users.filter((u) => u.enabled).length;
    return { total: users.length, owners, editors, guests, active };
  }, [users]);

  const handleCopyDraftPass = async () => {
    if (!draftPassword.trim()) return;
    try {
      await navigator.clipboard.writeText(draftPassword.trim());
      onNotify("ok", "Copied passcode to clipboard.");
    } catch {
      onNotify("err", "Clipboard copy was blocked.");
    }
  };

  const handleCreate = async () => {
    setCreating(true);
    try {
      const res = await createCmsUser({
        name: draftName,
        username: draftRole === "guest" ? undefined : draftUsername,
        role: draftRole,
        password: draftPassword,
        permissions: draftRole === "owner" ? ALL_CMS_TAB_IDS : draftPerms,
        notes: draftNotes,
      });
      if (!res.ok) {
        onNotify("err", res.error);
        return;
      }
      reloadUsers();
      setDraftName("");
      setDraftUsername("");
      setDraftNotes("");
      setDraftPassword(generatePasscode(10));
      setShowCreateForm(false);
      onNotify(
        "ok",
        res.user.role === "guest"
          ? `Added guest "${res.user.name}". Share their passcode so they can sign in.`
          : `Created ${res.user.role} "${res.user.name}" (@${res.user.username}).`,
      );
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="flex flex-col gap-3.5">
      {/* Header card */}
      <div className="cms-glass flex flex-col gap-3 rounded-[var(--radius-card)] !border-accent/28 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex min-w-0 flex-col gap-1">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-accent/35 bg-accent/12 px-2.5 py-0.5 text-[0.6rem] font-bold uppercase tracking-[0.1em] text-accent">
            <Shield className="size-3 shrink-0" aria-hidden="true" />
            <span>CMS Access Control</span>
          </span>
          <h2 className="text-[clamp(1.45rem,3vw,2rem)] leading-[1.04] text-foreground">
            Users, Guests &amp; Permissions
          </h2>
          <p className="max-w-[58ch] text-[0.76rem] leading-[1.45] text-muted-foreground">
            Create owners, editors, or password-only guests and control exactly which CMS sections each person can access. Revoke or update permissions in one click.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowCreateForm((prev) => !prev)}
            className="btn-primary min-h-[38px] px-3.5 text-[0.72rem]"
          >
            {showCreateForm ? (
              <X className="size-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <UserPlus className="size-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>{showCreateForm ? "Close Form" : "Add User / Guest"}</span>
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="btn-secondary min-h-[38px] px-3 text-[0.72rem]"
          >
            <LogOut className="size-3.5 shrink-0" aria-hidden="true" />
            <span>Lock CMS</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <div className="cms-glass flex flex-col gap-0.5 rounded-[var(--radius-card)] p-3">
          <span className="text-[0.6rem] font-bold uppercase tracking-[0.09em] text-muted-foreground">
            Total Accounts
          </span>
          <span className="font-[family-name:var(--font-heading)] text-[1.55rem] leading-none text-foreground tabular-nums">
            {stats.total}
          </span>
          <span className="text-[0.68rem] text-muted-foreground tabular-nums">
            {stats.active} active
          </span>
        </div>
        <div className="cms-glass flex flex-col gap-0.5 rounded-[var(--radius-card)] p-3">
          <span className="text-[0.6rem] font-bold uppercase tracking-[0.09em] text-muted-foreground">
            Guests (Passcode)
          </span>
          <span className="font-[family-name:var(--font-heading)] text-[1.55rem] leading-none text-accent tabular-nums">
            {stats.guests}
          </span>
          <span className="text-[0.68rem] text-muted-foreground">Password-only access</span>
        </div>
        <div className="cms-glass flex flex-col gap-0.5 rounded-[var(--radius-card)] p-3">
          <span className="text-[0.6rem] font-bold uppercase tracking-[0.09em] text-muted-foreground">
            Editors &amp; Owners
          </span>
          <span className="font-[family-name:var(--font-heading)] text-[1.55rem] leading-none text-foreground tabular-nums">
            {stats.editors + stats.owners}
          </span>
          <span className="text-[0.68rem] text-muted-foreground tabular-nums">
            {stats.owners} owner · {stats.editors} editor
          </span>
        </div>
        <div className="cms-glass flex flex-col gap-0.5 rounded-[var(--radius-card)] p-3">
          <span className="text-[0.6rem] font-bold uppercase tracking-[0.09em] text-muted-foreground">
            Signed In As
          </span>
          <span className="truncate font-[family-name:var(--font-heading)] text-[1.25rem] leading-tight text-foreground">
            {currentUser.name}
          </span>
          <span className="text-[0.68rem] text-accent">
            {ROLE_META[currentUser.role].label}
          </span>
        </div>
      </div>

      {/* Create User / Guest Card */}
      {showCreateForm && (
        <div className="cms-glass-strong flex flex-col gap-3.5 rounded-[var(--radius-card)] !border-accent/35 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 border-b border-foreground/12 pb-2.5">
            <div className="flex items-center gap-2">
              <UserPlus className="size-4 text-accent" aria-hidden="true" />
              <h3 className="text-[1rem] leading-none text-foreground">
                Add New User or Guest
              </h3>
            </div>
            <span className="text-[0.64rem] uppercase tracking-[0.06em] text-muted-foreground">
              {ROLE_META[draftRole].hint}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {(["guest", "editor", "owner"] as CmsAccessRole[]).map((roleOption) => {
              const active = draftRole === roleOption;
              return (
                <button
                  key={roleOption}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDraftRole(roleOption)}
                  className={cn(
                    "flex flex-col items-start gap-0.5 rounded-[var(--radius)] border px-3 py-2 text-left transition-colors",
                    active
                      ? "border-accent bg-accent/15 text-accent"
                      : "border-foreground/14 bg-background/40 text-foreground/80 hover:border-foreground/30",
                  )}
                >
                  <span className="text-[0.72rem] font-bold uppercase tracking-[0.06em]">
                    {ROLE_META[roleOption].label}
                  </span>
                  <span className="text-[0.64rem] opacity-80">
                    {ROLE_META[roleOption].hint}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="new-user-name" className={LABEL_CLASS}>
                Display Name
              </label>
              <input
                id="new-user-name"
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                placeholder={draftRole === "guest" ? "e.g. R4 Guest" : "e.g. Sarah"}
                className={FIELD_CLASS}
              />
            </div>

            {draftRole !== "guest" && (
              <div className="flex flex-col gap-1">
                <label htmlFor="new-user-username" className={LABEL_CLASS}>
                  Username
                </label>
                <input
                  id="new-user-username"
                  type="text"
                  value={draftUsername}
                  onChange={(e) => setDraftUsername(e.target.value)}
                  placeholder="e.g. sarah"
                  className={FIELD_CLASS}
                />
              </div>
            )}

            <div className="flex flex-col gap-1">
              <label htmlFor="new-user-password" className={LABEL_CLASS}>
                {draftRole === "guest" ? "Guest Passcode (Password Only)" : "Password"}
              </label>
              <div className="flex items-center gap-1.5">
                <div className="relative flex-1">
                  <input
                    id="new-user-password"
                    type={draftShowPass ? "text" : "password"}
                    value={draftPassword}
                    onChange={(e) => setDraftPassword(e.target.value)}
                    placeholder="At least 4 characters"
                    className={cn(FIELD_CLASS, "pr-9")}
                  />
                  <button
                    type="button"
                    onClick={() => setDraftShowPass((prev) => !prev)}
                    aria-label={draftShowPass ? "Hide password" : "Show password"}
                    className="absolute right-2 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center text-muted-foreground hover:text-foreground"
                  >
                    {draftShowPass ? (
                      <EyeOff className="size-3.5" aria-hidden="true" />
                    ) : (
                      <Eye className="size-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDraftPassword(generatePasscode(10));
                    setDraftShowPass(true);
                  }}
                  title="Generate random passcode"
                  aria-label="Generate random passcode"
                  className="flex size-[38px] shrink-0 items-center justify-center rounded-[var(--radius)] border border-foreground/14 bg-background/45 text-foreground/80 hover:border-accent hover:text-accent"
                >
                  <RefreshCw className="size-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopyDraftPass()}
                  title="Copy passcode"
                  aria-label="Copy passcode"
                  className="flex size-[38px] shrink-0 items-center justify-center rounded-[var(--radius)] border border-foreground/14 bg-background/45 text-accent hover:border-accent"
                >
                  <Copy className="size-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="new-user-notes" className={LABEL_CLASS}>
              Notes (optional)
            </label>
            <textarea
              id="new-user-notes"
              rows={2}
              value={draftNotes}
              onChange={(e) => setDraftNotes(e.target.value)}
              placeholder="Optional note about what this user or guest manages..."
              className={cn(TEXTAREA_CLASS, "min-h-[56px]")}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className={LABEL_CLASS}>
              Allowed CMS Sections{" "}
              {draftRole === "owner" && "(Owners always have full access)"}
            </span>
            <PermissionMatrix
              selected={draftRole === "owner" ? ALL_CMS_TAB_IDS : draftPerms}
              disabled={draftRole === "owner"}
              onChange={setDraftPerms}
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-foreground/12 pt-3">
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="btn-secondary min-h-[38px] px-3.5 text-[0.72rem]"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={creating}
              onClick={() => void handleCreate()}
              className="btn-primary min-h-[38px] px-4 text-[0.72rem] disabled:opacity-60"
            >
              <Plus className="size-3.5 shrink-0" aria-hidden="true" />
              <span>
                {creating
                  ? "Creating..."
                  : draftRole === "guest"
                    ? "Create Guest Passcode"
                    : "Create Account"}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Existing Users & Guests Directory */}
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2 px-1">
          <h3 className="inline-flex items-center gap-2 text-[0.95rem] leading-none text-foreground">
            <Users className="size-4 text-accent" aria-hidden="true" />
            <span>Authorized Accounts ({users.length})</span>
          </h3>
          <span className="text-[0.66rem] text-muted-foreground">
            Tap any user to edit password or permissions
          </span>
        </div>

        <div className="flex flex-col gap-2">
          {users.map((user) => (
            <UserAccessCard
              key={user.id}
              user={user}
              isCurrentUser={user.id === currentUser.id}
              onNotify={onNotify}
              onChanged={reloadUsers}
            />
          ))}
        </div>
      </div>

      {/* Concise storage scope note */}
      <div className="cms-glass-subtle flex items-start gap-2 rounded-[var(--radius)] px-3 py-2.5 text-[0.7rem] leading-[1.45] text-muted-foreground">
        <HardDrive className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden="true" />
        <p>
          Accounts, hashed passcodes, and section permissions are saved in this browser so you can test and manage access directly inside the CMS. For cross-device login enforcement, pair this with an external authentication backend once deployed.
        </p>
      </div>
    </div>
  );
}
