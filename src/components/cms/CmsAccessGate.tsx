import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import {
  ALL_CMS_TAB_IDS,
  createCmsUser,
  saveCmsSession,
  verifyGuestPassword,
  verifyUserCredentials,
  type CmsUser,
} from "@/utils/cmsAccess";
import { cn, FIELD_CLASS, LABEL_CLASS } from "@/components/cms/cmsStyles";

type LoginMode = "user" | "guest";

export function CmsAccessGate({
  hasAnyUsers,
  hasAnyGuests,
  onAuthenticated,
}: {
  hasAnyUsers: boolean;
  hasAnyGuests: boolean;
  onAuthenticated: (user: CmsUser) => void;
}) {
  const [mode, setMode] = useState<LoginMode>("user");

  // First-time owner setup state
  const [ownerName, setOwnerName] = useState("Owner");
  const [ownerUsername, setOwnerUsername] = useState("admin");
  const [ownerPassword, setOwnerPassword] = useState("");
  const [ownerConfirm, setOwnerConfirm] = useState("");

  // Sign-in state
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [guestPasscode, setGuestPasscode] = useState("");

  const [showPass, setShowPass] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSetupOwner = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (ownerPassword.trim().length < 4) {
      setError("Choose a password of at least 4 characters.");
      return;
    }
    if (ownerPassword !== ownerConfirm) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const created = await createCmsUser({
        name: ownerName,
        username: ownerUsername,
        role: "owner",
        password: ownerPassword,
        permissions: ALL_CMS_TAB_IDS,
        notes: "Primary CMS owner account",
      });
      if (!created.ok) {
        setError(created.error);
        return;
      }
      saveCmsSession(created.user.id);
      onAuthenticated(created.user);
    } finally {
      setBusy(false);
    }
  };

  const handleSignIn = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const user =
        mode === "guest"
          ? await verifyGuestPassword(guestPasscode)
          : await verifyUserCredentials(username, password);
      if (!user) {
        setError(
          mode === "guest"
            ? "Invalid or disabled guest passcode."
            : "Invalid username, password, or disabled account.",
        );
        return;
      }
      onAuthenticated(user);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section
      aria-label="CMS Access Control"
      className="cms-shell relative flex min-h-[100svh] flex-col items-center justify-center overflow-x-clip px-4 pb-16 pt-[calc(clamp(1.25rem,2.1vw,1.875rem)+5rem)] text-foreground"
    >
      <div className="cms-glass-strong flex w-full max-w-[28rem] flex-col gap-5 rounded-[var(--radius-card)] p-5 sm:p-7">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1.5">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-accent/35 bg-accent/12 px-2.5 py-0.5 text-[0.6rem] font-bold uppercase tracking-[0.1em] text-accent">
              <ShieldCheck className="size-3 shrink-0" aria-hidden="true" />
              <span>{hasAnyUsers ? "Protected Studio" : "Initial Setup"}</span>
            </span>
            <h1 className="font-[family-name:var(--font-heading)] text-[clamp(1.7rem,4vw,2.25rem)] uppercase leading-[1.02] text-foreground">
              {hasAnyUsers ? "CMS Sign In" : "Create Owner Account"}
            </h1>
            <p className="text-[0.78rem] leading-[1.5] text-muted-foreground">
              {hasAnyUsers
                ? "Sign in with your account or enter a guest passcode to access permitted sections."
                : "Set the primary owner account and password. You can add editors and password-only guests inside Access & Users right after."}
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-[var(--radius)] border border-destructive/50 bg-destructive/15 px-3 py-2.5 text-[0.76rem] text-foreground"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {!hasAnyUsers ? (
          <form onSubmit={(e) => void handleSetupOwner(e)} className="flex flex-col gap-3.5">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="setup-owner-name" className={LABEL_CLASS}>
                Display Name
              </label>
              <input
                id="setup-owner-name"
                type="text"
                required
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="e.g. Leader / Owner"
                className={FIELD_CLASS}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="setup-owner-username" className={LABEL_CLASS}>
                Username
              </label>
              <input
                id="setup-owner-username"
                type="text"
                required
                autoComplete="username"
                value={ownerUsername}
                onChange={(e) => setOwnerUsername(e.target.value)}
                placeholder="admin"
                className={FIELD_CLASS}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="setup-owner-password" className={LABEL_CLASS}>
                Password
              </label>
              <div className="relative">
                <input
                  id="setup-owner-password"
                  type={showPass ? "text" : "password"}
                  required
                  minLength={4}
                  autoComplete="new-password"
                  value={ownerPassword}
                  onChange={(e) => setOwnerPassword(e.target.value)}
                  placeholder="At least 4 characters"
                  className={cn(FIELD_CLASS, "pr-10")}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((prev) => !prev)}
                  aria-label={showPass ? "Hide password" : "Show password"}
                  className="absolute right-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded text-muted-foreground hover:text-foreground"
                >
                  {showPass ? (
                    <EyeOff className="size-3.5" aria-hidden="true" />
                  ) : (
                    <Eye className="size-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="setup-owner-confirm" className={LABEL_CLASS}>
                Confirm Password
              </label>
              <input
                id="setup-owner-confirm"
                type={showPass ? "text" : "password"}
                required
                minLength={4}
                autoComplete="new-password"
                value={ownerConfirm}
                onChange={(e) => setOwnerConfirm(e.target.value)}
                placeholder="Repeat password"
                className={FIELD_CLASS}
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="btn-primary mt-1 min-h-[42px] w-full text-[0.76rem] disabled:opacity-60"
            >
              <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />
              <span>{busy ? "Creating Account..." : "Create Owner & Open CMS"}</span>
            </button>
          </form>
        ) : (
          <>
            <div
              role="tablist"
              aria-label="Sign-in method"
              className="cms-glass-subtle grid grid-cols-2 gap-1 rounded-[var(--radius)] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === "user"}
                onClick={() => {
                  setMode("user");
                  setError(null);
                }}
                className={cn(
                  "flex min-h-[34px] items-center justify-center gap-1.5 rounded-[var(--radius)] px-2 text-[0.7rem] font-bold uppercase tracking-[0.05em] transition-colors",
                  mode === "user"
                    ? "bg-accent text-accent-foreground"
                    : "text-foreground/75 hover:text-foreground",
                )}
              >
                <UserCheck className="size-3.5 shrink-0" aria-hidden="true" />
                <span>User / Admin</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "guest"}
                onClick={() => {
                  setMode("guest");
                  setError(null);
                }}
                className={cn(
                  "flex min-h-[34px] items-center justify-center gap-1.5 rounded-[var(--radius)] px-2 text-[0.7rem] font-bold uppercase tracking-[0.05em] transition-colors",
                  mode === "guest"
                    ? "bg-accent text-accent-foreground"
                    : "text-foreground/75 hover:text-foreground",
                )}
              >
                <KeyRound className="size-3.5 shrink-0" aria-hidden="true" />
                <span>Guest Passcode</span>
              </button>
            </div>

            <form onSubmit={(e) => void handleSignIn(e)} className="flex flex-col gap-3.5">
              {mode === "user" ? (
                <>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="cms-login-user" className={LABEL_CLASS}>
                      Username
                    </label>
                    <input
                      id="cms-login-user"
                      type="text"
                      required
                      autoComplete="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="admin"
                      className={FIELD_CLASS}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="cms-login-pass" className={LABEL_CLASS}>
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="cms-login-pass"
                        type={showPass ? "text" : "password"}
                        required
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter password"
                        className={cn(FIELD_CLASS, "pr-10")}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass((prev) => !prev)}
                        aria-label={showPass ? "Hide password" : "Show password"}
                        className="absolute right-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded text-muted-foreground hover:text-foreground"
                      >
                        {showPass ? (
                          <EyeOff className="size-3.5" aria-hidden="true" />
                        ) : (
                          <Eye className="size-3.5" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="cms-guest-passcode" className={LABEL_CLASS}>
                    Guest Password Only
                  </label>
                  <div className="relative">
                    <input
                      id="cms-guest-passcode"
                      type={showPass ? "text" : "password"}
                      required
                      autoComplete="one-time-code"
                      value={guestPasscode}
                      onChange={(e) => setGuestPasscode(e.target.value)}
                      placeholder="Enter your guest passcode"
                      className={cn(FIELD_CLASS, "pr-10")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((prev) => !prev)}
                      aria-label={showPass ? "Hide passcode" : "Show passcode"}
                      className="absolute right-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded text-muted-foreground hover:text-foreground"
                    >
                      {showPass ? (
                        <EyeOff className="size-3.5" aria-hidden="true" />
                      ) : (
                        <Eye className="size-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  {!hasAnyGuests && (
                    <p className="text-[0.68rem] text-muted-foreground">
                      No guest passcodes have been added yet. An owner can create them inside Access &amp; Users.
                    </p>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="btn-primary mt-1 min-h-[42px] w-full text-[0.76rem] disabled:opacity-60"
              >
                <Lock className="size-4 shrink-0" aria-hidden="true" />
                <span>{busy ? "Verifying..." : mode === "guest" ? "Enter as Guest" : "Sign In"}</span>
              </button>
            </form>
          </>
        )}

        <div className="flex items-center justify-between gap-2 border-t border-foreground/12 pt-3 text-[0.7rem] text-muted-foreground">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 font-bold uppercase tracking-[0.05em] text-foreground/80 transition-colors hover:text-accent"
          >
            <ArrowLeft className="size-3.5 shrink-0" aria-hidden="true" />
            <span>Back to Site</span>
          </Link>
          <span>Stored locally in browser</span>
        </div>
      </div>
    </section>
  );
}
