import { useMemo, useState } from "react";
import { AlertTriangle, ArrowRight, Film, HardDrive, Image as ImageIcon, Layers } from "lucide-react";
import { useProtocolContent } from "@/context/useProtocolContent";
import {
  collectMediaAssets,
  formatBytes,
  type CmsTabId,
  type MediaAsset,
} from "@/utils/cmsAudit";
import { CmsEmptyState, CmsSectionHeader } from "@/components/cms/CmsPrimitives";
import { cn } from "@/components/cms/cmsStyles";

type MediaFilter = "all" | "external" | "uploaded" | "generated" | "missing-alt" | "video";

export function CmsMediaLibrary({
  onNavigate,
}: {
  onNavigate: (tab: CmsTabId) => void;
}) {
  const { content, storageBytes } = useProtocolContent();
  const [filter, setFilter] = useState<MediaFilter>("all");

  const assets = useMemo(() => collectMediaAssets(content), [content]);

  const counts = useMemo(() => {
    const uploaded = assets.filter((a) => a.source === "uploaded").length;
    const external = assets.filter((a) => a.source === "external").length;
    const generated = assets.filter((a) => a.source === "generated").length;
    const missingAlt = assets.filter((a) => a.kind === "image" && !a.hasAlt).length;
    const video = assets.filter((a) => a.kind === "video").length;
    const uploadedBytes = assets.reduce((sum, a) => sum + a.estimatedBytes, 0);
    return { uploaded, external, generated, missingAlt, video, uploadedBytes };
  }, [assets]);

  const visibleAssets = useMemo(() => {
    if (filter === "all") return assets;
    if (filter === "missing-alt") return assets.filter((a) => a.kind === "image" && !a.hasAlt);
    if (filter === "video") return assets.filter((a) => a.kind === "video");
    return assets.filter((a) => a.source === filter);
  }, [assets, filter]);

  const filterButtons: { id: MediaFilter; label: string; count: number }[] = [
    { id: "all", label: "All Media", count: assets.length },
    { id: "external", label: "Stock / URL", count: counts.external },
    { id: "generated", label: "Site Assets", count: counts.generated },
    { id: "uploaded", label: "Uploaded Local", count: counts.uploaded },
    { id: "video", label: "Videos", count: counts.video },
    { id: "missing-alt", label: "Missing Alt", count: counts.missingAlt },
  ];

  const renderPreview = (asset: MediaAsset) => {
    if (asset.kind === "video") {
      return (
        <div className="flex size-full flex-col items-center justify-center gap-1.5 bg-background/80 text-accent">
          <Film className="size-6" aria-hidden="true" />
          <span className="text-[0.62rem] font-bold uppercase tracking-[0.08em]">Video Clip</span>
        </div>
      );
    }
    return (
      <img
        src={asset.src}
        alt={asset.alt || asset.label}
        loading="lazy"
        className={cn(
          "size-full",
          asset.kind === "logo" ? "bg-background/80 object-contain p-4" : "object-cover",
        )}
      />
    );
  };

  return (
    <div className="flex flex-col gap-5">
      <CmsSectionHeader
        eyebrow="Studio Tool"
        title="Media Library"
        description="Inspect every photo, portrait, logo, and video clip active across the website. Jump straight to any section to replace imagery or update alt text."
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="flex items-center gap-3 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-4">
          <Layers className="size-5 shrink-0 text-accent" aria-hidden="true" />
          <div>
            <p className="font-[family-name:var(--font-heading)] text-[1.45rem] leading-none text-foreground tabular-nums">
              {assets.length}
            </p>
            <p className="mt-1 text-[0.72rem] text-muted-foreground">Total referenced assets</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-4">
          <ImageIcon className="size-5 shrink-0 text-accent" aria-hidden="true" />
          <div>
            <p className="font-[family-name:var(--font-heading)] text-[1.45rem] leading-none text-foreground tabular-nums">
              {counts.missingAlt}
            </p>
            <p className="mt-1 text-[0.72rem] text-muted-foreground">Images missing alt text</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-4">
          <HardDrive className="size-5 shrink-0 text-accent" aria-hidden="true" />
          <div>
            <p className="font-[family-name:var(--font-heading)] text-[1.45rem] leading-none text-foreground tabular-nums">
              {formatBytes(counts.uploadedBytes)}
            </p>
            <p className="mt-1 text-[0.72rem] text-muted-foreground">
              Local uploads ({formatBytes(storageBytes)} total saved)
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {filterButtons.map((btn) => (
          <button
            key={btn.id}
            type="button"
            aria-pressed={filter === btn.id}
            onClick={() => setFilter(btn.id)}
            className={cn(
              "inline-flex min-h-[38px] items-center gap-2 rounded-[var(--radius)] border px-3 text-[0.72rem] font-bold uppercase tracking-[0.05em]",
              filter === btn.id
                ? "border-accent bg-accent text-accent-foreground"
                : "border-foreground/15 bg-muted/30 text-muted-foreground hover:border-accent/50 hover:text-foreground",
            )}
          >
            <span>{btn.label}</span>
            <span className="font-sans text-[0.68rem] opacity-80 tabular-nums">{btn.count}</span>
          </button>
        ))}
      </div>

      {visibleAssets.length === 0 ? (
        <CmsEmptyState
          title="No Matching Media"
          description="No media items match the current filter. Switch back to All Media to inspect every asset on the site."
          action={
            <button
              type="button"
              onClick={() => setFilter("all")}
              className="btn-secondary min-h-[40px] px-4 text-[0.75rem]"
            >
              Show All Media
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visibleAssets.map((asset) => (
            <div
              key={asset.id}
              className="flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-foreground/10 bg-background">
                {renderPreview(asset)}
                <span className="absolute left-2 top-2 rounded bg-background/85 px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-[0.06em] text-foreground">
                  {asset.source}
                </span>
                {asset.estimatedBytes > 0 && (
                  <span className="absolute right-2 top-2 rounded bg-background/85 px-2 py-0.5 text-[0.6rem] font-bold text-accent">
                    {formatBytes(asset.estimatedBytes)}
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col gap-2.5 p-4">
                <div className="min-w-0">
                  <p className="text-[0.65rem] font-bold uppercase tracking-[0.07em] text-accent">
                    {asset.location}
                  </p>
                  <h3 className="mt-0.5 truncate font-[family-name:var(--font-heading)] text-[1rem] uppercase leading-[1.15] text-foreground">
                    {asset.label}
                  </h3>
                </div>

                {asset.kind === "image" && !asset.hasAlt ? (
                  <p className="inline-flex items-center gap-1.5 text-[0.74rem] text-accent">
                    <AlertTriangle className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>Missing alt text</span>
                  </p>
                ) : (
                  <p className="line-clamp-2 text-[0.74rem] leading-[1.45] text-muted-foreground">
                    {asset.alt || "No alt description set"}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => onNavigate(asset.tab)}
                  className="mt-auto inline-flex min-h-[38px] items-center justify-between gap-2 rounded-[var(--radius)] border border-foreground/15 bg-background/60 px-3 text-[0.72rem] font-bold uppercase tracking-[0.05em] text-foreground transition-colors hover:border-accent hover:text-accent"
                >
                  <span>Edit in {asset.location}</span>
                  <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
