import { useRef, useState, type ChangeEvent } from "react";
import {
  Check,
  Copy,
  Download,
  FileCode2,
  History,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useProtocolContent, type ImportInspection } from "@/context/useProtocolContent";
import { formatBytes } from "@/utils/cmsAudit";
import { CmsEmptyState, CmsSectionHeader } from "@/components/cms/CmsPrimitives";
import { cn, FIELD_CLASS, LABEL_CLASS } from "@/components/cms/cmsStyles";

export function CmsHistoryAndTransfer({
  onNotify,
  onExportJson,
}: {
  onNotify: (kind: "ok" | "err", text: string) => void;
  onExportJson: () => void;
}) {
  const {
    content,
    snapshots,
    hasLocalOverrides,
    storageBytes,
    saveSnapshot,
    restoreSnapshot,
    renameSnapshot,
    deleteSnapshot,
    inspectImport,
    importContent,
    resetContent,
  } = useProtocolContent();

  const [snapshotLabel, setSnapshotLabel] = useState("");
  const [editingSnapId, setEditingSnapId] = useState<string | null>(null);
  const [editingSnapLabel, setEditingSnapLabel] = useState("");
  const [pendingImportJson, setPendingImportJson] = useState<string | null>(null);
  const [inspection, setInspection] = useState<ImportInspection | null>(null);
  const [importMode, setImportMode] = useState<"replace" | "merge">("merge");
  const [copiedJson, setCopiedJson] = useState(false);
  const [confirmResetAll, setConfirmResetAll] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleCreateSnapshot = () => {
    const res = saveSnapshot(snapshotLabel);
    if (res.ok) {
      setSnapshotLabel("");
      onNotify("ok", "Saved a restore snapshot in this browser.");
    } else {
      onNotify("err", res.error ?? "Could not save snapshot.");
    }
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(content, null, 2));
      setCopiedJson(true);
      onNotify("ok", "Copied full CMS JSON to clipboard.");
      window.setTimeout(() => setCopiedJson(false), 2000);
    } catch {
      onNotify("err", "Clipboard access was blocked by the browser.");
    }
  };

  const handleDownloadTsSeed = () => {
    const ts = `import type { ProtocolContentData } from "@/data/protocolContent";

// Exported from PROTOCOL 778 CMS on ${new Date().toISOString()}
export const EXPORTED_PROTOCOL_CONTENT: ProtocolContentData = ${JSON.stringify(content, null, 2)};
`;
    const blob = new Blob([ts], { type: "text/typescript" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "protocol-778-seed.ts";
    a.click();
    URL.revokeObjectURL(url);
    onNotify("ok", "Downloaded TypeScript seed file.");
  };

  const handleFileSelected = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      const result = inspectImport(text);
      setPendingImportJson(text);
      setInspection(result);
    } catch {
      onNotify("err", "Could not read the selected JSON file.");
    }
  };

  const handleConfirmImport = () => {
    if (!pendingImportJson) return;
    const res = importContent(pendingImportJson, importMode);
    if (res.ok) {
      onNotify(
        "ok",
        importMode === "merge"
          ? "Merged imported sections into current CMS content."
          : "Replaced CMS content with imported JSON backup.",
      );
      setPendingImportJson(null);
      setInspection(null);
    } else {
      onNotify("err", res.error ?? "Import failed.");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <CmsSectionHeader
        eyebrow="Studio Tool"
        title="History, Snapshots & Backups"
        description={`Save named local restore points, inspect and merge JSON imports safely, or export your full site configuration (${formatBytes(storageBytes)} currently stored in this browser).`}
      />

      {/* Snapshots creator & list */}
      <div className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-5">
        <div className="flex flex-col gap-1">
          <h3 className="flex items-center gap-2 text-[length:var(--text-h3)] leading-[1.1]">
            <History className="size-4 text-accent" aria-hidden="true" />
            <span>Version Snapshots</span>
          </h3>
          <p className="text-[0.78rem] text-muted-foreground">
            Create named checkpoints before major edits so you can roll back anytime. Up to 15 snapshots are kept locally.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={snapshotLabel}
            onChange={(e) => setSnapshotLabel(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleCreateSnapshot();
            }}
            placeholder="e.g. Before migration window update"
            aria-label="Snapshot name"
            className={cn(FIELD_CLASS, "flex-1")}
          />
          <button
            type="button"
            onClick={handleCreateSnapshot}
            className="btn-primary min-h-[42px] shrink-0 px-4 text-[0.78rem]"
          >
            <Plus className="size-4 shrink-0" aria-hidden="true" />
            <span>Save Snapshot</span>
          </button>
        </div>

        {snapshots.length === 0 ? (
          <CmsEmptyState
            title="No Snapshots Yet"
            description="Give a checkpoint a name above and save it to create a local restore point."
          />
        ) : (
          <ul className="flex flex-col gap-2.5">
            {snapshots.map((snap) => (
              <li
                key={snap.id}
                className="flex flex-col gap-3 rounded-[var(--radius)] border border-foreground/12 bg-background/60 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  {editingSnapId === snap.id ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={editingSnapLabel}
                        onChange={(e) => setEditingSnapLabel(e.target.value)}
                        className={cn(FIELD_CLASS, "min-h-[36px]")}
                        aria-label="Rename snapshot"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          renameSnapshot(snap.id, editingSnapLabel);
                          setEditingSnapId(null);
                        }}
                        className="btn-primary min-h-[36px] px-3 text-[0.72rem]"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingSnapId(null)}
                        aria-label="Cancel rename"
                        className="flex size-9 items-center justify-center rounded-[var(--radius)] border border-foreground/15 text-muted-foreground"
                      >
                        <X className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingSnapId(snap.id);
                          setEditingSnapLabel(snap.label);
                        }}
                        className="text-left font-[family-name:var(--font-heading)] text-[1.02rem] uppercase leading-[1.15] text-foreground hover:text-accent"
                        title="Click to rename"
                      >
                        {snap.label}
                      </button>
                      <p className="mt-1 text-[0.74rem] text-muted-foreground">
                        {new Date(snap.createdAt).toLocaleString()} · {snap.summary}
                      </p>
                    </>
                  )}
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (restoreSnapshot(snap.id)) {
                        onNotify("ok", `Restored snapshot "${snap.label}".`);
                      }
                    }}
                    className="btn-secondary min-h-[38px] px-3 text-[0.72rem]"
                  >
                    <RotateCcw className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>Restore</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      deleteSnapshot(snap.id);
                      onNotify("ok", `Deleted snapshot "${snap.label}".`);
                    }}
                    aria-label={`Delete snapshot ${snap.label}`}
                    className="flex size-[38px] items-center justify-center rounded-[var(--radius)] border border-destructive/40 text-foreground hover:bg-destructive/20"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Export / Import */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-5">
          <div>
            <h3 className="text-[length:var(--text-h3)] leading-[1.1]">Export Backup</h3>
            <p className="mt-1 text-[0.78rem] text-muted-foreground">
              Download your full site configuration to back it up, share with another coordinator, or commit directly into code.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={onExportJson} className="btn-primary min-h-[42px] px-4 text-[0.76rem]">
              <Download className="size-4 shrink-0" aria-hidden="true" />
              <span>Download JSON</span>
            </button>
            <button
              type="button"
              onClick={() => void handleCopyJson()}
              className="btn-secondary min-h-[42px] px-4 text-[0.76rem]"
            >
              {copiedJson ? (
                <Check className="size-4 shrink-0 text-accent" aria-hidden="true" />
              ) : (
                <Copy className="size-4 shrink-0" aria-hidden="true" />
              )}
              <span>{copiedJson ? "Copied" : "Copy JSON"}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadTsSeed}
              className="btn-secondary min-h-[42px] px-4 text-[0.76rem]"
            >
              <FileCode2 className="size-4 shrink-0" aria-hidden="true" />
              <span>TypeScript Seed</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-5">
          <div>
            <h3 className="text-[length:var(--text-h3)] leading-[1.1]">Import JSON</h3>
            <p className="mt-1 text-[0.78rem] text-muted-foreground">
              Preview detected sections and choose whether to overwrite only the sections present in the file or replace everything.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="btn-secondary min-h-[42px] px-4 text-[0.76rem]"
            >
              <Upload className="size-4 shrink-0" aria-hidden="true" />
              <span>Select JSON File</span>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              onChange={(event) => void handleFileSelected(event)}
              className="hidden"
            />
          </div>

          {inspection && (
            <div className="flex flex-col gap-3 rounded-[var(--radius)] border border-accent/40 bg-background/70 p-4">
              {!inspection.ok ? (
                <p className="text-[0.8rem] text-destructive">{inspection.error}</p>
              ) : (
                <>
                  <div>
                    <p className={LABEL_CLASS}>Detected in JSON</p>
                    <p className="mt-1 text-[0.78rem] text-foreground">
                      {inspection.sectionsFound.length} section{inspection.sectionsFound.length === 1 ? "" : "s"} ·{" "}
                      {inspection.counts.testimonials} testimonials · {inspection.counts.faqItems} FAQs ·{" "}
                      {inspection.counts.allianceContacts} contacts · {inspection.counts.galleryItems} gallery items
                    </p>
                  </div>
                  {inspection.warnings.map((w) => (
                    <p key={w} className="text-[0.74rem] text-accent">
                      {w}
                    </p>
                  ))}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      aria-pressed={importMode === "merge"}
                      onClick={() => setImportMode("merge")}
                      className={cn(
                        "min-h-[38px] rounded-[var(--radius)] border px-3 text-[0.72rem] font-bold uppercase tracking-[0.05em]",
                        importMode === "merge"
                          ? "border-accent bg-accent text-accent-foreground"
                          : "border-foreground/15 text-muted-foreground",
                      )}
                    >
                      Merge Sections
                    </button>
                    <button
                      type="button"
                      aria-pressed={importMode === "replace"}
                      onClick={() => setImportMode("replace")}
                      className={cn(
                        "min-h-[38px] rounded-[var(--radius)] border px-3 text-[0.72rem] font-bold uppercase tracking-[0.05em]",
                        importMode === "replace"
                          ? "border-accent bg-accent text-accent-foreground"
                          : "border-foreground/15 text-muted-foreground",
                      )}
                    >
                      Replace All
                    </button>
                  </div>
                  <p className="text-[0.74rem] leading-[1.45] text-muted-foreground">
                    {importMode === "merge"
                      ? `Overwrites every section included in this file (${inspection.sectionsFound.join(", ")}) and keeps your current content for sections not present in the file.`
                      : "Resets all sections to default content first, then applies every section included in this file."}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleConfirmImport}
                      className="btn-primary min-h-[38px] px-4 text-[0.74rem]"
                    >
                      Apply Import
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setInspection(null);
                        setPendingImportJson(null);
                      }}
                      className="btn-secondary min-h-[38px] px-3 text-[0.74rem]"
                    >
                      Cancel
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Danger Zone */}
      <div className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-destructive/40 bg-destructive/10 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-[length:var(--text-h3)] leading-[1.1] text-foreground">
            Restore All Default Content
          </h3>
          <p className="mt-1 text-[0.78rem] text-muted-foreground">
            Removes all local edits from this browser and returns every section to its original configuration. (Undoable in this session.)
          </p>
        </div>
        {confirmResetAll ? (
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => {
                resetContent();
                setConfirmResetAll(false);
                onNotify("ok", "Restored all default site content.");
              }}
              className="min-h-[42px] rounded-[var(--radius)] bg-destructive px-4 text-[0.76rem] font-bold uppercase tracking-[0.05em] text-destructive-foreground"
            >
              Confirm Reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmResetAll(false)}
              className="btn-secondary min-h-[42px] px-3 text-[0.76rem]"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={!hasLocalOverrides}
            onClick={() => setConfirmResetAll(true)}
            className={cn(
              "btn-secondary min-h-[42px] shrink-0 px-4 text-[0.76rem]",
              !hasLocalOverrides && "cursor-not-allowed opacity-45",
            )}
          >
            <RotateCcw className="size-4 shrink-0" aria-hidden="true" />
            <span>Reset Everything</span>
          </button>
        )}
      </div>
    </div>
  );
}
