import { useState, type ChangeEvent, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Copy,
  ImagePlus,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import { cn, FIELD_CLASS, LABEL_CLASS } from "@/components/cms/cmsStyles";
import { readCmsImageFile } from "@/utils/portraitUpload";
import { formatBytes } from "@/utils/cmsAudit";

export function CmsSectionHeader({
  eyebrow,
  title,
  description,
  onReset,
  resetLabel = "Reset Section",
  actions,
}: {
  eyebrow: string;
  title: string;
  description: string;
  onReset?: () => void;
  resetLabel?: string;
  actions?: ReactNode;
}) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="cms-glass flex flex-col gap-3 rounded-[var(--radius-card)] px-4 py-3.5 sm:px-5 sm:py-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-[0.62rem] font-bold uppercase tracking-[0.12em] text-accent">{eyebrow}</p>
        <h2 className="text-[clamp(1.35rem,2.4vw,1.85rem)] leading-[1.06] text-foreground [overflow-wrap:anywhere]">
          {title}
        </h2>
        <p className="max-w-[62ch] text-pretty text-[0.78rem] leading-[1.45] text-muted-foreground">
          {description}
        </p>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-1.5">
        {onReset && (
          confirmReset ? (
            <div className="inline-flex items-center gap-1.5 rounded-[var(--radius)] border border-destructive/45 bg-destructive/15 px-2 py-1 backdrop-blur-sm">
              <span className="text-[0.68rem] text-foreground">Reset?</span>
              <button
                type="button"
                onClick={() => {
                  onReset();
                  setConfirmReset(false);
                }}
                className="min-h-[26px] rounded-[var(--radius)] bg-destructive px-2 text-[0.66rem] font-bold uppercase tracking-[0.04em] text-destructive-foreground"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                aria-label="Cancel reset"
                className="flex size-6 items-center justify-center rounded-[var(--radius)] text-muted-foreground hover:text-foreground"
              >
                <X className="size-3" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="btn-secondary min-h-[34px] px-2.5 text-[0.68rem]"
            >
              <RotateCcw className="size-3.5 shrink-0" aria-hidden="true" />
              <span>{resetLabel}</span>
            </button>
          )
        )}
        {actions}
      </div>
    </div>
  );
}

export function CmsCard({
  title,
  subtitle,
  leading,
  badges,
  expanded,
  onToggleExpand,
  onMoveUp,
  onMoveDown,
  canMoveUp = false,
  canMoveDown = false,
  onDuplicate,
  onDelete,
  deleteLabel = "Remove item",
  highlighted = false,
  tone = "default",
  children,
}: {
  title: string;
  subtitle?: string;
  leading?: ReactNode;
  badges?: ReactNode;
  expanded: boolean;
  onToggleExpand: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  canMoveUp?: boolean;
  canMoveDown?: boolean;
  onDuplicate?: () => void;
  onDelete?: () => void;
  deleteLabel?: string;
  highlighted?: boolean;
  tone?: "default" | "accent" | "dashed";
  children: ReactNode;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div
      className={cn(
        "cms-glass overflow-hidden rounded-[var(--radius-card)] transition-colors",
        tone === "accent"
          ? "!border-accent/40"
          : tone === "dashed"
            ? "!border-dashed !border-foreground/22 opacity-90"
            : "",
        highlighted && "ring-2 ring-accent/70",
      )}
    >
      <div className="flex flex-wrap items-center gap-2 px-3.5 py-2.5 sm:flex-nowrap sm:gap-2.5">
        <button
          type="button"
          onClick={onToggleExpand}
          aria-expanded={expanded}
          className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
        >
          {leading && <div className="shrink-0">{leading}</div>}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="truncate font-[family-name:var(--font-heading)] text-[0.95rem] uppercase leading-[1.15] tracking-[0.02em] text-foreground">
                {title || "Untitled"}
              </span>
              {badges}
            </div>
            {subtitle && (
              <p className="mt-0.5 truncate text-[0.72rem] text-muted-foreground">{subtitle}</p>
            )}
          </div>
          <ChevronDown
            className={cn(
              "size-4 shrink-0 text-muted-foreground transition-transform duration-200",
              expanded && "rotate-180 text-accent",
            )}
            aria-hidden="true"
          />
        </button>

        <div className="flex shrink-0 items-center gap-0.5 border-l border-foreground/10 pl-1.5">
          {onMoveUp && (
            <button
              type="button"
              onClick={onMoveUp}
              disabled={!canMoveUp}
              aria-label="Move up"
              title="Move up"
              className="flex size-7 items-center justify-center rounded-[var(--radius)] border border-transparent text-muted-foreground transition-colors hover:border-foreground/15 hover:bg-background/40 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ArrowUp className="size-3.5" aria-hidden="true" />
            </button>
          )}
          {onMoveDown && (
            <button
              type="button"
              onClick={onMoveDown}
              disabled={!canMoveDown}
              aria-label="Move down"
              title="Move down"
              className="flex size-7 items-center justify-center rounded-[var(--radius)] border border-transparent text-muted-foreground transition-colors hover:border-foreground/15 hover:bg-background/40 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ArrowDown className="size-3.5" aria-hidden="true" />
            </button>
          )}
          {onDuplicate && (
            <button
              type="button"
              onClick={onDuplicate}
              aria-label="Duplicate"
              title="Duplicate"
              className="flex size-7 items-center justify-center rounded-[var(--radius)] border border-transparent text-muted-foreground transition-colors hover:border-foreground/15 hover:bg-background/40 hover:text-accent"
            >
              <Copy className="size-3.5" aria-hidden="true" />
            </button>
          )}
          {onDelete && (
            confirmDelete ? (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDelete(false);
                    onDelete();
                  }}
                  className="h-7 rounded-[var(--radius)] bg-destructive px-2 text-[0.64rem] font-bold uppercase tracking-[0.04em] text-destructive-foreground"
                >
                  Delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  aria-label="Cancel delete"
                  className="flex size-6 items-center justify-center rounded-[var(--radius)] text-muted-foreground hover:text-foreground"
                >
                  <X className="size-3" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                aria-label={deleteLabel}
                title={deleteLabel}
                className="flex size-7 items-center justify-center rounded-[var(--radius)] border border-transparent text-muted-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/15 hover:text-foreground"
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
              </button>
            )
          )}
        </div>
      </div>

      {expanded && (
        <div className="flex flex-col gap-3 border-t border-foreground/10 bg-background/30 p-3.5 sm:p-4">
          {children}
        </div>
      )}
    </div>
  );
}

export function CmsImageField({
  label,
  src,
  alt,
  onChangeSrc,
  onChangeAlt,
  maxDimension = 1280,
  allowRemove = true,
  onNotify,
  idPrefix,
}: {
  label: string;
  src: string;
  alt: string;
  onChangeSrc: (next: string) => void;
  onChangeAlt: (next: string) => void;
  maxDimension?: number;
  allowRemove?: boolean;
  onNotify?: (kind: "ok" | "err", text: string) => void;
  idPrefix: string;
}) {
  const isDataUrl = src.startsWith("data:");
  const approxBytes = isDataUrl ? Math.round((src.length * 3) / 4) : 0;

  const handleUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const dataUrl = await readCmsImageFile(file, {
        maxDimension,
        quality: 0.82,
        mimeType: "image/jpeg",
      });
      onChangeSrc(dataUrl);
      if (!alt.trim()) {
        onChangeAlt(file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "));
      }
      onNotify?.("ok", `Uploaded and optimized ${file.name}.`);
    } catch (err) {
      onNotify?.("err", err instanceof Error ? err.message : "Could not load image.");
    }
  };

  return (
    <div className="cms-glass-subtle flex flex-col gap-2.5 rounded-[var(--radius)] p-3 sm:flex-row sm:items-start">
      <div className="relative h-20 w-full shrink-0 overflow-hidden rounded-[var(--radius)] border border-foreground/12 bg-background/50 sm:w-28">
        {src ? (
          <img
            src={src}
            alt={alt || label}
            className="size-full object-cover"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-[0.68rem] uppercase tracking-[0.06em] text-muted-foreground">
            No image
          </div>
        )}
        {isDataUrl && (
          <span className="absolute bottom-1 right-1 rounded bg-background/85 px-1.5 py-0.5 text-[0.6rem] font-bold uppercase tracking-[0.04em] text-accent">
            {formatBytes(approxBytes)}
          </span>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className={LABEL_CLASS}>{label}</span>
          <div className="flex flex-wrap items-center gap-1.5">
            <label className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-[var(--radius)] border border-accent/45 bg-accent/10 px-2.5 text-[0.68rem] font-bold uppercase tracking-[0.06em] text-accent transition-colors hover:bg-accent hover:text-accent-foreground">
              <ImagePlus className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Upload</span>
              <input
                type="file"
                accept="image/*"
                onChange={(event) => void handleUpload(event)}
                className="hidden"
              />
            </label>
            {allowRemove && src && (
              <button
                type="button"
                onClick={() => {
                  onChangeSrc("");
                  onChangeAlt("");
                }}
                className="inline-flex min-h-[34px] items-center rounded-[var(--radius)] border border-foreground/20 px-2.5 text-[0.68rem] uppercase tracking-[0.05em] text-muted-foreground hover:text-foreground"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label htmlFor={`${idPrefix}-src`} className="text-[0.65rem] uppercase tracking-[0.06em] text-muted-foreground">
              Image URL
            </label>
            <input
              id={`${idPrefix}-src`}
              type="text"
              value={isDataUrl ? "" : src}
              onChange={(e) => onChangeSrc(e.target.value)}
              placeholder={isDataUrl ? "Uploaded locally — paste URL to replace" : "https://..."}
              className={cn(FIELD_CLASS, "min-h-[38px] text-[0.78rem]")}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor={`${idPrefix}-alt`} className="text-[0.65rem] uppercase tracking-[0.06em] text-muted-foreground">
              Alt Text
            </label>
            <input
              id={`${idPrefix}-alt`}
              type="text"
              value={alt}
              onChange={(e) => onChangeAlt(e.target.value)}
              placeholder="Describe what the image shows"
              className={cn(FIELD_CLASS, "min-h-[38px] text-[0.78rem]")}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export function CmsEmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="cms-glass-subtle flex flex-col items-center justify-center gap-2.5 rounded-[var(--radius-card)] !border-dashed !border-foreground/22 px-5 py-9 text-center">
      <p className="font-[family-name:var(--font-heading)] text-[length:var(--text-h3)] uppercase leading-[1.1] text-foreground">
        {title}
      </p>
      <p className="max-w-[42ch] text-pretty text-[0.78rem] leading-[1.45] text-muted-foreground">
        {description}
      </p>
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}
