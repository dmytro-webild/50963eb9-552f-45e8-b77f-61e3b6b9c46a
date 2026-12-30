import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export const FIELD_CLASS =
  "w-full min-w-0 min-h-[42px] rounded-[var(--radius)] border border-foreground/15 bg-background/75 px-3 py-2 text-[length:var(--text-small)] leading-[1.4] text-foreground placeholder:text-muted-foreground/65 outline-none transition-colors focus:border-accent";

export const TEXTAREA_CLASS =
  "w-full min-w-0 min-h-[90px] resize-y rounded-[var(--radius)] border border-foreground/15 bg-background/75 px-3 py-2.5 text-[length:var(--text-small)] leading-[1.55] text-foreground placeholder:text-muted-foreground/65 outline-none transition-colors focus:border-accent";

export const LABEL_CLASS =
  "text-[0.68rem] font-bold uppercase tracking-[0.07em] text-muted-foreground";

export function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function moveItem<T>(list: T[], fromIndex: number, toIndex: number): T[] {
  if (toIndex < 0 || toIndex >= list.length || fromIndex === toIndex) return list;
  const next = list.slice();
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function formatRelativeTime(iso: string | null): string {
  if (!iso) return "Default content";
  const diffSec = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 10) return "Saved just now";
  if (diffSec < 60) return `Saved ${diffSec}s ago`;
  const diffMin = Math.round(diffSec / 60);
  if (diffMin < 60) return `Saved ${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `Saved ${diffHr}h ago`;
  return `Saved ${new Date(iso).toLocaleDateString()}`;
}
