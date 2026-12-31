import { useMemo, useState } from "react";
import { MessageSquareQuote, Shield } from "lucide-react";
import { useProtocolContent } from "@/context/useProtocolContent";
import { RecruitmentEditor, StoriesEditor } from "@/components/cms/CmsCommunityEditors";
import { formatGlobalPowerCompact } from "@/components/sections/testimonials/allianceMeta";
import { cn } from "@/components/cms/cmsStyles";

export type CommunityStudioTab = "alliances" | "testimonials";

export function CmsTestimonialsAlliancesStudio({
  onNotify,
  initialTab = "alliances",
  focusItemId,
}: {
  onNotify: (kind: "ok" | "err", text: string) => void;
  initialTab?: CommunityStudioTab;
  focusItemId?: string | null;
}) {
  const { content } = useProtocolContent();
  const [activeTab, setActiveTab] = useState<CommunityStudioTab>(initialTab);

  const combinedPower = useMemo(
    () =>
      content.allianceContacts.reduce(
        (sum, item) =>
          sum +
          (typeof item.globalPower === "number" && Number.isFinite(item.globalPower) && item.globalPower > 0
            ? item.globalPower
            : 0),
        0,
      ),
    [content.allianceContacts],
  );

  return (
    <div className="flex flex-col gap-3.5">
      <div
        role="tablist"
        aria-label="Testimonials and Alliances editor tabs"
        className="cms-glass grid grid-cols-1 gap-1.5 rounded-[var(--radius-card)] p-1 sm:grid-cols-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "alliances"}
          onClick={() => setActiveTab("alliances")}
          className={cn(
            "flex min-h-[38px] items-center justify-between gap-2.5 rounded-[var(--radius)] px-3 text-left transition-colors",
            activeTab === "alliances"
              ? "bg-accent font-bold text-accent-foreground"
              : "text-foreground/80 hover:bg-background/40 hover:text-foreground",
          )}
        >
          <span className="flex items-center gap-2 text-[0.72rem] uppercase tracking-[0.06em]">
            <Shield className="size-3.5 shrink-0" aria-hidden="true" />
            <span>Alliances &amp; Power</span>
          </span>
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-[0.62rem] font-bold tabular-nums",
              activeTab === "alliances"
                ? "bg-accent-foreground/20 text-accent-foreground"
                : "bg-foreground/10 text-muted-foreground",
            )}
          >
            {content.allianceContacts.length}
            {combinedPower > 0 ? ` · ${formatGlobalPowerCompact(combinedPower)}` : ""}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "testimonials"}
          onClick={() => setActiveTab("testimonials")}
          className={cn(
            "flex min-h-[38px] items-center justify-between gap-2.5 rounded-[var(--radius)] px-3 text-left transition-colors",
            activeTab === "testimonials"
              ? "bg-accent font-bold text-accent-foreground"
              : "text-foreground/80 hover:bg-background/40 hover:text-foreground",
          )}
        >
          <span className="flex items-center gap-2 text-[0.72rem] uppercase tracking-[0.06em]">
            <MessageSquareQuote className="size-3.5 shrink-0" aria-hidden="true" />
            <span>Testimonials</span>
          </span>
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-[0.62rem] font-bold tabular-nums",
              activeTab === "testimonials"
                ? "bg-accent-foreground/20 text-accent-foreground"
                : "bg-foreground/10 text-muted-foreground",
            )}
          >
            {content.playerStories.length}
          </span>
        </button>
      </div>

      {activeTab === "alliances" ? (
        <RecruitmentEditor onNotify={onNotify} focusItemId={focusItemId} />
      ) : (
        <StoriesEditor onNotify={onNotify} focusItemId={focusItemId} />
      )}
    </div>
  );
}
