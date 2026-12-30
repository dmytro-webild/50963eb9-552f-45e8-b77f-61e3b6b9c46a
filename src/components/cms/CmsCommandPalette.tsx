import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Command, Search, X } from "lucide-react";
import { useProtocolContent } from "@/context/useProtocolContent";
import { searchAllContent, type CmsTabId } from "@/utils/cmsAudit";
import { cn } from "@/components/cms/cmsStyles";

export type CommandItem = {
  id: string;
  label: string;
  group: "Sections" | "Actions";
  hint?: string;
  onSelect: () => void;
};

export function CmsCommandPalette({
  open,
  onClose,
  commands,
  onNavigate,
}: {
  open: boolean;
  onClose: () => void;
  commands: CommandItem[];
  onNavigate: (tab: CmsTabId, itemId?: string) => void;
}) {
  const { content } = useProtocolContent();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const filteredCommands = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (cmd) =>
        cmd.label.toLowerCase().includes(q) ||
        cmd.group.toLowerCase().includes(q) ||
        (cmd.hint ?? "").toLowerCase().includes(q),
    );
  }, [commands, query]);

  const contentMatches = useMemo(() => {
    if (query.trim().length < 2) return [];
    return searchAllContent(content, query).slice(0, 12);
  }, [content, query]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick search and commands"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[90] flex items-start justify-center bg-background/80 px-4 pt-[10vh] backdrop-blur-sm"
    >
      <div className="flex max-h-[75svh] w-full max-w-[38rem] flex-col overflow-hidden rounded-[var(--radius-card)] border border-foreground/20 bg-muted shadow-2xl">
        <div className="flex items-center gap-3 border-b border-foreground/15 px-4 py-3">
          <Search className="size-4 shrink-0 text-accent" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to a section, run an action, or search site content..."
            className="min-w-0 flex-1 bg-transparent text-[length:var(--text-small)] text-foreground placeholder:text-muted-foreground outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="flex size-8 items-center justify-center rounded-[var(--radius)] border border-foreground/15 text-muted-foreground hover:text-foreground"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-col gap-4 overflow-y-auto p-3">
          {filteredCommands.length > 0 && (
            <div className="flex flex-col gap-1">
              <p className="px-2 pb-1 text-[0.65rem] font-bold uppercase tracking-[0.08em] text-muted-foreground">
                Navigation &amp; Actions
              </p>
              {filteredCommands.map((cmd) => (
                <button
                  key={cmd.id}
                  type="button"
                  onClick={() => {
                    cmd.onSelect();
                    onClose();
                  }}
                  className="flex items-center justify-between gap-3 rounded-[var(--radius)] px-3 py-2.5 text-left transition-colors hover:bg-background/70"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={cn(
                        "rounded px-1.5 py-0.5 text-[0.6rem] font-bold uppercase tracking-[0.06em]",
                        cmd.group === "Actions"
                          ? "bg-accent/15 text-accent"
                          : "bg-foreground/10 text-muted-foreground",
                      )}
                    >
                      {cmd.group}
                    </span>
                    <span className="truncate text-[0.84rem] text-foreground">{cmd.label}</span>
                  </div>
                  <span className="shrink-0 text-[0.68rem] text-muted-foreground">
                    {cmd.hint ?? "Jump"}
                  </span>
                </button>
              ))}
            </div>
          )}

          {contentMatches.length > 0 && (
            <div className="flex flex-col gap-1 border-t border-foreground/10 pt-3">
              <p className="px-2 pb-1 text-[0.65rem] font-bold uppercase tracking-[0.08em] text-muted-foreground">
                Matching Content
              </p>
              {contentMatches.map((match) => (
                <button
                  key={match.id}
                  type="button"
                  onClick={() => {
                    onNavigate(match.tab, match.itemId);
                    onClose();
                  }}
                  className="flex items-start justify-between gap-3 rounded-[var(--radius)] px-3 py-2.5 text-left transition-colors hover:bg-background/70"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[0.64rem] font-bold uppercase tracking-[0.06em] text-accent">
                        {match.sectionLabel}
                      </span>
                      <span className="truncate text-[0.82rem] font-bold text-foreground">
                        {match.title}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[0.72rem] text-muted-foreground">
                      {match.snippet}
                    </p>
                  </div>
                  <ArrowRight className="mt-1 size-3.5 shrink-0 text-accent" aria-hidden="true" />
                </button>
              ))}
            </div>
          )}

          {filteredCommands.length === 0 && contentMatches.length === 0 && (
            <p className="py-8 text-center text-[0.8rem] text-muted-foreground">
              Nothing matches &ldquo;{query}&rdquo;.
            </p>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-foreground/10 bg-background/50 px-4 py-2 text-[0.68rem] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Command className="size-3" aria-hidden="true" />
            <span>Press Ctrl+K / ⌘K anytime</span>
          </span>
          <span>ESC to close</span>
        </div>
      </div>
    </div>
  );
}
