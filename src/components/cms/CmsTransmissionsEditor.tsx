import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import {
  Check,
  Download,
  Eye,
  EyeOff,
  Pencil,
  Play,
  Plus,
  Search,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { PLAYER_ROSTER, type TransmissionMessage } from "@/data/randomTransmissions";
import { CmsSectionHeader } from "@/components/cms/CmsPrimitives";
import {
  FIELD_CLASS,
  GLASS_CARD_CLASS,
  GLASS_SUBTLE_CLASS,
  LABEL_CLASS,
  TEXTAREA_CLASS,
  cn,
} from "@/components/cms/cmsStyles";
import {
  TRANSMISSIONS_PREFS_EVENT,
  TRANSMISSIONS_UPDATED_EVENT,
  addTransmission,
  deleteTransmission,
  loadTransmissionPrefs,
  loadTransmissionsLibrary,
  parseImportedTransmissions,
  resetTransmissionsLibrary,
  saveTransmissionPrefs,
  saveTransmissionsLibrary,
  triggerTransmissionPreview,
  updateTransmission,
  type TransmissionPrefs,
} from "@/utils/transmissionsStore";

const PAGE_SIZE = 30;

export function CmsTransmissionsEditor({
  onNotify,
}: {
  onNotify: (kind: "ok" | "err", text: string) => void;
}) {
  const [library, setLibrary] = useState<TransmissionMessage[]>(() => loadTransmissionsLibrary());
  const [prefs, setPrefs] = useState<TransmissionPrefs>(() => loadTransmissionPrefs());
  const [query, setQuery] = useState("");
  const [playerFilter, setPlayerFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "enabled" | "disabled">("all");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const [newPlayer, setNewPlayer] = useState(PLAYER_ROSTER[0]?.nickname ?? "");
  const [newMessage, setNewMessage] = useState("");
  const [addOpen, setAddOpen] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPlayer, setEditPlayer] = useState("");
  const [editMessage, setEditMessage] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const syncLibrary = () => setLibrary(loadTransmissionsLibrary());
    const syncPrefs = () => setPrefs(loadTransmissionPrefs());
    window.addEventListener(TRANSMISSIONS_UPDATED_EVENT, syncLibrary);
    window.addEventListener(TRANSMISSIONS_PREFS_EVENT, syncPrefs);
    return () => {
      window.removeEventListener(TRANSMISSIONS_UPDATED_EVENT, syncLibrary);
      window.removeEventListener(TRANSMISSIONS_PREFS_EVENT, syncPrefs);
    };
  }, []);

  const stats = useMemo(() => {
    const players = new Set(library.map((item) => item.player));
    const activeCount = library.filter((item) => item.enabled).length;
    return {
      total: library.length,
      active: activeCount,
      disabled: library.length - activeCount,
      playerCount: players.size,
    };
  }, [library]);

  const playerCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of library) {
      map.set(item.player, (map.get(item.player) ?? 0) + 1);
    }
    return map;
  }, [library]);

  const playerOptions = useMemo(() => {
    const set = new Set<string>(PLAYER_ROSTER.map((p) => p.nickname));
    for (const item of library) set.add(item.player);
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [library]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return library.filter((item) => {
      if (playerFilter !== "all" && item.player !== playerFilter) return false;
      if (statusFilter === "enabled" && !item.enabled) return false;
      if (statusFilter === "disabled" && item.enabled) return false;
      if (!q) return true;
      return (
        item.player.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q)
      );
    });
  }, [library, playerFilter, statusFilter, query]);

  const visibleItems = filtered.slice(0, visibleCount);

  const handleAdd = () => {
    const res = addTransmission(newPlayer, newMessage);
    if (!res.ok) {
      onNotify("err", res.error);
      return;
    }
    setNewMessage("");
    setAddOpen(false);
    setLibrary(loadTransmissionsLibrary());
    onNotify("ok", `Added transmission for ${res.item.player}.`);
  };

  const handleStartEdit = (item: TransmissionMessage) => {
    setEditingId(item.id);
    setEditPlayer(item.player);
    setEditMessage(item.message);
  };

  const handleSaveEdit = (id: string) => {
    const res = updateTransmission(id, { player: editPlayer, message: editMessage });
    if (!res.ok) {
      onNotify("err", res.error);
      return;
    }
    setEditingId(null);
    setLibrary(loadTransmissionsLibrary());
    onNotify("ok", "Updated transmission message.");
  };

  const handleToggleItem = (item: TransmissionMessage) => {
    const res = updateTransmission(item.id, { enabled: !item.enabled });
    if (!res.ok) {
      onNotify("err", res.error);
      return;
    }
    setLibrary(loadTransmissionsLibrary());
  };

  const handleDelete = (item: TransmissionMessage) => {
    const res = deleteTransmission(item.id);
    if (!res.ok) {
      onNotify("err", res.error);
      return;
    }
    setLibrary(loadTransmissionsLibrary());
    onNotify("ok", `Deleted transmission for ${item.player}.`);
  };

  const handleReset = () => {
    const res = resetTransmissionsLibrary();
    if (!res.ok) {
      onNotify("err", res.error);
      return;
    }
    setLibrary(loadTransmissionsLibrary());
    setPlayerFilter("all");
    setStatusFilter("all");
    setQuery("");
    onNotify("ok", "Reset library to the default 336 Server 778 transmissions.");
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(library, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "protocol-778-transmissions.json";
    anchor.click();
    URL.revokeObjectURL(url);
    onNotify("ok", `Exported ${library.length} transmissions.`);
  };

  const handleImportFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === "string" ? reader.result : "";
      const parsed = parseImportedTransmissions(text);
      if (!parsed.ok) {
        onNotify("err", parsed.error);
        return;
      }
      const saved = saveTransmissionsLibrary(parsed.items);
      if (!saved.ok) {
        onNotify("err", saved.error);
        return;
      }
      setLibrary(loadTransmissionsLibrary());
      onNotify("ok", `Imported ${parsed.items.length} transmissions.`);
    };
    reader.onerror = () => onNotify("err", "Could not read selected file.");
    reader.readAsText(file);
  };

  const handleToggleGlobalEnabled = () => {
    const next = saveTransmissionPrefs({ enabled: !prefs.enabled });
    setPrefs(next);
    onNotify(
      "ok",
      next.enabled
        ? "Random transmissions enabled on this browser."
        : "Random transmissions disabled on this browser.",
    );
  };

  const handleToggleSound = () => {
    const next = saveTransmissionPrefs({ soundEnabled: !prefs.soundEnabled });
    setPrefs(next);
    onNotify("ok", next.soundEnabled ? "Popup sound enabled." : "Popup sound muted.");
  };

  return (
    <div className="flex flex-col gap-3">
      <CmsSectionHeader
        eyebrow="Live Server Broadcasts"
        title="778 Random Transmissions"
        description="Manage the roast library shown every 2 minutes across PROTOCOL 778. Edits are saved in this browser until backend storage is connected; use Export/Import to share updates across devices. Sound is off by default and consecutive duplicates for the same player are automatically avoided."
        onReset={handleReset}
        resetLabel="Reset 336 Defaults"
        actions={
          <>
            <button
              type="button"
              onClick={() => triggerTransmissionPreview()}
              className="btn-secondary min-h-[34px] px-2.5 text-[0.68rem]"
            >
              <Play className="size-3.5 shrink-0 text-accent" aria-hidden="true" />
              <span>Preview Popup</span>
            </button>
            <button
              type="button"
              onClick={() => setAddOpen((prev) => !prev)}
              className="btn-primary min-h-[34px] px-3 text-[0.68rem]"
            >
              <Plus className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Add Message</span>
            </button>
          </>
        }
      />

      {/* Compact Stats + Global Controls */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <div className={cn(GLASS_CARD_CLASS, "p-3")}>
          <p className={LABEL_CLASS}>Total Messages</p>
          <p className="mt-1 font-[family-name:var(--font-heading)] text-[1.45rem] leading-none text-foreground tabular-nums">
            {stats.total}
          </p>
        </div>
        <div className={cn(GLASS_CARD_CLASS, "p-3")}>
          <p className={LABEL_CLASS}>Active Pool</p>
          <p className="mt-1 font-[family-name:var(--font-heading)] text-[1.45rem] leading-none text-accent tabular-nums">
            {stats.active}
          </p>
        </div>
        <div className={cn(GLASS_CARD_CLASS, "p-3")}>
          <p className={LABEL_CLASS}>Players Covered</p>
          <p className="mt-1 font-[family-name:var(--font-heading)] text-[1.45rem] leading-none text-foreground tabular-nums">
            {stats.playerCount}
          </p>
        </div>
        <div className={cn(GLASS_CARD_CLASS, "flex flex-col justify-between gap-2 p-3")}>
          <p className={LABEL_CLASS}>Broadcast Mode</p>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleToggleGlobalEnabled}
              className={cn(
                "min-h-[28px] flex-1 rounded-[var(--radius)] border px-2 text-[0.64rem] font-bold uppercase tracking-[0.06em] transition-colors",
                prefs.enabled
                  ? "border-accent/55 bg-accent/18 text-accent"
                  : "border-foreground/15 bg-background/45 text-muted-foreground",
              )}
            >
              {prefs.enabled ? "On (2m)" : "Off"}
            </button>
            <button
              type="button"
              onClick={handleToggleSound}
              aria-label={prefs.soundEnabled ? "Mute sound" : "Enable sound"}
              className="flex size-[28px] shrink-0 items-center justify-center rounded-[var(--radius)] border border-foreground/15 bg-background/45 text-foreground hover:border-accent/55"
            >
              {prefs.soundEnabled ? (
                <Volume2 className="size-3.5 text-accent" aria-hidden="true" />
              ) : (
                <VolumeX className="size-3.5 text-muted-foreground" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Add Form */}
      {addOpen && (
        <div className={cn(GLASS_CARD_CLASS, "flex flex-col gap-3 p-4")}>
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[0.95rem] leading-none text-foreground">New Transmission</h3>
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              aria-label="Close new transmission form"
              className="flex size-7 items-center justify-center rounded-[var(--radius)] text-muted-foreground hover:text-foreground"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)]">
            <div className="flex flex-col gap-1">
              <label htmlFor="tx-new-player" className={LABEL_CLASS}>
                Player Nickname
              </label>
              <input
                id="tx-new-player"
                list="tx-player-roster"
                value={newPlayer}
                onChange={(e) => setNewPlayer(e.target.value)}
                placeholder="Exact in-game nickname"
                className={FIELD_CLASS}
              />
              <datalist id="tx-player-roster">
                {playerOptions.map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="tx-new-message" className={LABEL_CLASS}>
                Roast Message
              </label>
              <textarea
                id="tx-new-message"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Write a short, witty Server 778 inside joke..."
                rows={2}
                className={TEXTAREA_CLASS}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="btn-secondary min-h-[34px] px-3 text-[0.68rem]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleAdd}
              className="btn-primary min-h-[34px] px-3 text-[0.68rem]"
            >
              <Check className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Save Transmission</span>
            </button>
          </div>
        </div>
      )}

      {/* Search / Filter / Export Toolbar */}
      <div className={cn(GLASS_CARD_CLASS, "flex flex-col gap-2.5 p-3 lg:flex-row lg:items-center lg:justify-between")}>
        <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Search player or joke..."
              aria-label="Search transmissions"
              className={cn(FIELD_CLASS, "pl-8")}
            />
          </div>
          <select
            value={playerFilter}
            onChange={(e) => {
              setPlayerFilter(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            aria-label="Filter by player"
            className={cn(FIELD_CLASS, "sm:w-[13rem]")}
          >
            <option value="all">All players ({stats.playerCount})</option>
            {playerOptions.map((name) => (
              <option key={name} value={name}>
                {name} ({playerCounts.get(name) ?? 0})
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as "all" | "enabled" | "disabled");
              setVisibleCount(PAGE_SIZE);
            }}
            aria-label="Filter by status"
            className={cn(FIELD_CLASS, "sm:w-[9rem]")}
          >
            <option value="all">All status</option>
            <option value="enabled">Active ({stats.active})</option>
            <option value="disabled">Muted ({stats.disabled})</option>
          </select>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="btn-secondary min-h-[34px] px-2.5 text-[0.68rem]"
          >
            <Upload className="size-3.5 shrink-0" aria-hidden="true" />
            <span>Import</span>
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="btn-secondary min-h-[34px] px-2.5 text-[0.68rem]"
          >
            <Download className="size-3.5 shrink-0" aria-hidden="true" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Results List */}
      <div className={cn(GLASS_CARD_CLASS, "flex flex-col gap-2 p-3")}>
        <div className="flex items-center justify-between gap-2 px-1 text-[0.68rem] text-muted-foreground">
          <span>
            Showing <strong className="text-foreground tabular-nums">{visibleItems.length}</strong> of{" "}
            <strong className="text-foreground tabular-nums">{filtered.length}</strong> messages
          </span>
          {playerFilter !== "all" && (
            <button
              type="button"
              onClick={() => setPlayerFilter("all")}
              className="text-accent hover:underline"
            >
              Clear player filter
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <p className="py-10 text-center text-[0.8rem] text-muted-foreground">
            No transmissions match your current filter.
          </p>
        ) : (
          <ul className="flex flex-col gap-1.5">
            {visibleItems.map((item) => {
              const isEditing = editingId === item.id;
              return (
                <li
                  key={item.id}
                  className={cn(
                    GLASS_SUBTLE_CLASS,
                    "flex flex-col gap-2 p-3 transition-colors",
                    !item.enabled && "opacity-60",
                  )}
                >
                  {isEditing ? (
                    <div className="flex flex-col gap-2">
                      <input
                        type="text"
                        value={editPlayer}
                        onChange={(e) => setEditPlayer(e.target.value)}
                        aria-label="Edit player nickname"
                        className={FIELD_CLASS}
                      />
                      <textarea
                        value={editMessage}
                        onChange={(e) => setEditMessage(e.target.value)}
                        rows={2}
                        aria-label="Edit transmission message"
                        className={TEXTAREA_CLASS}
                      />
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="btn-secondary min-h-[30px] px-2.5 text-[0.66rem]"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(item.id)}
                          className="btn-primary min-h-[30px] px-2.5 text-[0.66rem]"
                        >
                          <Check className="size-3 shrink-0" aria-hidden="true" />
                          <span>Save</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-[family-name:var(--font-heading)] text-[0.95rem] normal-case leading-none text-accent">
                            {item.player}
                          </span>
                          {item.isCustom && (
                            <span className="rounded-full border border-accent/35 bg-accent/12 px-1.5 py-0.5 text-[0.58rem] font-bold uppercase tracking-[0.06em] text-accent">
                              Custom
                            </span>
                          )}
                          {!item.enabled && (
                            <span className="rounded-full border border-foreground/15 bg-foreground/10 px-1.5 py-0.5 text-[0.58rem] font-bold uppercase tracking-[0.06em] text-muted-foreground">
                              Muted
                            </span>
                          )}
                        </div>
                        <p className="mt-1.5 text-[0.8rem] leading-[1.45] text-foreground/90">
                          {item.message}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => triggerTransmissionPreview(item)}
                          title="Preview this popup"
                          aria-label={`Preview transmission for ${item.player}`}
                          className="flex size-7 items-center justify-center rounded-[var(--radius)] border border-foreground/12 bg-background/45 text-muted-foreground hover:border-accent/55 hover:text-accent"
                        >
                          <Play className="size-3" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleItem(item)}
                          title={item.enabled ? "Mute this message" : "Activate this message"}
                          aria-label={item.enabled ? `Mute message for ${item.player}` : `Activate message for ${item.player}`}
                          className="flex size-7 items-center justify-center rounded-[var(--radius)] border border-foreground/12 bg-background/45 text-muted-foreground hover:border-accent/55 hover:text-foreground"
                        >
                          {item.enabled ? (
                            <Eye className="size-3" aria-hidden="true" />
                          ) : (
                            <EyeOff className="size-3" aria-hidden="true" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStartEdit(item)}
                          title="Edit"
                          aria-label={`Edit transmission for ${item.player}`}
                          className="flex size-7 items-center justify-center rounded-[var(--radius)] border border-foreground/12 bg-background/45 text-muted-foreground hover:border-accent/55 hover:text-foreground"
                        >
                          <Pencil className="size-3" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          title="Delete"
                          aria-label={`Delete transmission for ${item.player}`}
                          className="flex size-7 items-center justify-center rounded-[var(--radius)] border border-foreground/12 bg-background/45 text-muted-foreground hover:border-destructive/55 hover:text-destructive"
                        >
                          <Trash2 className="size-3" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        {filtered.length > visibleItems.length && (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
              className="btn-secondary min-h-[34px] px-4 text-[0.68rem]"
            >
              Load {Math.min(PAGE_SIZE, filtered.length - visibleItems.length)} more ({filtered.length - visibleItems.length} remaining)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
