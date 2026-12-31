import { useEffect, useMemo, useState, type ChangeEvent } from "react";
import {
  CheckCircle2,
  Clock,
  ImagePlus,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useProtocolContent } from "@/context/useProtocolContent";
import type {
  AllianceContact,
  CommunityPillar,
  FaqCategory,
  FaqItem,
  PlayerApprovalStatus,
  PlayerCardVariant,
  PlayerStory,
  RecruitmentStatus,
} from "@/data/protocolContent";
import { AllianceEmblem, PlayerAvatar } from "@/components/sections/testimonials/AllianceEmblem";
import {
  formatGlobalPower,
  formatGlobalPowerCompact,
} from "@/components/sections/testimonials/allianceMeta";
import { readCmsImageFile, readPortraitFile } from "@/utils/portraitUpload";
import { isStoryPending } from "@/utils/cmsAudit";
import {
  CmsCard,
  CmsEmptyState,
  CmsImageField,
  CmsSectionHeader,
} from "@/components/cms/CmsPrimitives";
import {
  cn,
  FIELD_CLASS,
  LABEL_CLASS,
  makeId,
  moveItem,
  TEXTAREA_CLASS,
} from "@/components/cms/cmsStyles";

type NotifyFn = (kind: "ok" | "err", text: string) => void;

const THEME_OPTIONS = [
  "Alliance Leadership",
  "Community Atmosphere",
  "Competitive Spirit",
  "Friendship",
  "Shared Achievements",
  "Teamwork",
];

export function CommunityEditor({ onNotify }: { onNotify: NotifyFn }) {
  const { content, updateCommunityShowcase, resetSection } = useProtocolContent();
  const c = content.communityShowcase;
  const [openId, setOpenId] = useState<string | null>(c.pillars[0]?.id ?? null);

  const patch = (next: Partial<typeof c>) => updateCommunityShowcase({ ...c, ...next });

  const updatePillar = (id: string, nextPatch: Partial<CommunityPillar>) => {
    patch({
      pillars: c.pillars.map((p) => (p.id === id ? { ...p, ...nextPatch } : p)),
    });
  };

  return (
    <div className="flex flex-col gap-5">
      <CmsSectionHeader
        eyebrow="Homepage Section"
        title="Community Showcase"
        description="Edit the State 778 Community headline, lead banner visual, and supporting pillars with images and highlights."
        onReset={() => {
          resetSection("communityShowcase");
          onNotify("ok", "Restored default community showcase.");
        }}
        actions={
          <button
            type="button"
            onClick={() => {
              const id = makeId("pillar");
              const num = String(c.pillars.length + 1).padStart(2, "0");
              patch({
                pillars: [
                  ...c.pillars,
                  {
                    id,
                    eyebrow: `${num} · Highlight`,
                    title: "New Community Pillar",
                    description: "",
                    highlights: ["Highlight point"],
                    imageSrc: "",
                    imageAlt: "",
                    featured: false,
                  },
                ],
              });
              setOpenId(id);
            }}
            className="btn-primary min-h-[40px] px-4 text-[0.74rem]"
          >
            <Plus className="size-4 shrink-0" aria-hidden="true" />
            <span>Add Pillar</span>
          </button>
        }
      />

      <div className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="comm-eyebrow" className={LABEL_CLASS}>Eyebrow</label>
            <input
              id="comm-eyebrow"
              type="text"
              value={c.eyebrow}
              onChange={(e) => patch({ eyebrow: e.target.value })}
              className={FIELD_CLASS}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="comm-title" className={LABEL_CLASS}>Title</label>
            <input
              id="comm-title"
              type="text"
              value={c.title}
              onChange={(e) => patch({ title: e.target.value })}
              className={FIELD_CLASS}
            />
          </div>
          <div className="flex flex-col gap-1.5 md:col-span-2">
            <label htmlFor="comm-sub" className={LABEL_CLASS}>Subtitle</label>
            <textarea
              id="comm-sub"
              value={c.subtitle}
              onChange={(e) => patch({ subtitle: e.target.value })}
              className={TEXTAREA_CLASS}
            />
          </div>
        </div>

        <CmsImageField
          idPrefix="comm-lead"
          label="Lead Panoramic Visual"
          src={c.imageLead.imageSrc}
          alt={c.imageLead.imageAlt}
          onChangeSrc={(imageSrc) => patch({ imageLead: { ...c.imageLead, imageSrc } })}
          onChangeAlt={(imageAlt) => patch({ imageLead: { ...c.imageLead, imageAlt } })}
          onNotify={onNotify}
        />
      </div>

      <div className="flex flex-col gap-3">
        {c.pillars.map((pillar, idx) => (
          <CmsCard
            key={pillar.id}
            title={pillar.title}
            subtitle={pillar.eyebrow}
            tone={pillar.featured ? "accent" : "default"}
            badges={
              pillar.featured ? (
                <span className="rounded-full border border-accent/45 bg-accent/15 px-2 py-0.5 text-[0.62rem] font-bold uppercase tracking-[0.06em] text-accent">
                  Featured
                </span>
              ) : undefined
            }
            expanded={openId === pillar.id}
            onToggleExpand={() => setOpenId(openId === pillar.id ? null : pillar.id)}
            canMoveUp={idx > 0}
            canMoveDown={idx < c.pillars.length - 1}
            onMoveUp={() => patch({ pillars: moveItem(c.pillars, idx, idx - 1) })}
            onMoveDown={() => patch({ pillars: moveItem(c.pillars, idx, idx + 1) })}
            onDuplicate={() => {
              const copy = { ...pillar, id: makeId("pillar"), title: `${pillar.title} (Copy)` };
              patch({ pillars: [...c.pillars.slice(0, idx + 1), copy, ...c.pillars.slice(idx + 1)] });
              setOpenId(copy.id);
            }}
            onDelete={
              c.pillars.length > 1
                ? () => patch({ pillars: c.pillars.filter((p) => p.id !== pillar.id) })
                : undefined
            }
          >
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label htmlFor={`pil-eye-${pillar.id}`} className={LABEL_CLASS}>Eyebrow</label>
                <input
                  id={`pil-eye-${pillar.id}`}
                  type="text"
                  value={pillar.eyebrow}
                  onChange={(e) => updatePillar(pillar.id, { eyebrow: e.target.value })}
                  className={FIELD_CLASS}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor={`pil-ttl-${pillar.id}`} className={LABEL_CLASS}>Title</label>
                <input
                  id={`pil-ttl-${pillar.id}`}
                  type="text"
                  value={pillar.title}
                  onChange={(e) => updatePillar(pillar.id, { title: e.target.value })}
                  className={FIELD_CLASS}
                />
              </div>
              <div className="flex flex-col gap-1.5 md:col-span-2">
                <label htmlFor={`pil-desc-${pillar.id}`} className={LABEL_CLASS}>Description</label>
                <textarea
                  id={`pil-desc-${pillar.id}`}
                  value={pillar.description}
                  onChange={(e) => updatePillar(pillar.id, { description: e.target.value })}
                  className={TEXTAREA_CLASS}
                />
              </div>
              <div className="flex flex-col gap-1.5 md:col-span-2">
                <label htmlFor={`pil-hl-${pillar.id}`} className={LABEL_CLASS}>
                  Highlights (one per line)
                </label>
                <textarea
                  id={`pil-hl-${pillar.id}`}
                  value={pillar.highlights.join("\n")}
                  onChange={(e) =>
                    updatePillar(pillar.id, {
                      highlights: e.target.value
                        .split(/\r?\n/)
                        .map((line) => line.trim())
                        .filter(Boolean),
                    })
                  }
                  className={TEXTAREA_CLASS}
                />
              </div>
            </div>

            <div className="flex justify-start">
              <button
                type="button"
                aria-pressed={pillar.featured}
                onClick={() => updatePillar(pillar.id, { featured: !pillar.featured })}
                className={cn(
                  "min-h-[38px] rounded-[var(--radius)] border px-3 text-[0.7rem] font-bold uppercase tracking-[0.06em]",
                  pillar.featured
                    ? "border-accent bg-accent text-accent-foreground"
                    : "border-foreground/20 text-muted-foreground",
                )}
              >
                {pillar.featured ? "Featured Pillar" : "Set as Featured"}
              </button>
            </div>

            <CmsImageField
              idPrefix={`pil-img-${pillar.id}`}
              label="Pillar Visual"
              src={pillar.imageSrc}
              alt={pillar.imageAlt}
              onChangeSrc={(imageSrc) => updatePillar(pillar.id, { imageSrc })}
              onChangeAlt={(imageAlt) => updatePillar(pillar.id, { imageAlt })}
              onNotify={onNotify}
            />
          </CmsCard>
        ))}
      </div>
    </div>
  );
}

export function StoriesEditor({
  onNotify,
  focusItemId,
}: {
  onNotify: NotifyFn;
  focusItemId?: string | null;
}) {
  const { content, setPlayerStories, resetSection } = useProtocolContent();
  const stories = content.playerStories;

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "approved">("all");
  const [allianceFilter, setAllianceFilter] = useState<string>("All");
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() =>
    focusItemId ? new Set([focusItemId]) : stories[0] ? new Set([stories[0].id]) : new Set(),
  );

  useEffect(() => {
    if (focusItemId) {
      setExpandedIds((prev) => new Set(prev).add(focusItemId));
    }
  }, [focusItemId]);

  const alliances = useMemo(() => {
    const set = new Set<string>();
    content.allianceContacts.forEach((a) => {
      if (a.allianceCode.trim()) set.add(a.allianceCode.trim());
    });
    stories.forEach((s) => set.add(s.destinationAlliance.trim() || "778"));
    return Array.from(set);
  }, [stories, content.allianceContacts]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return stories.filter((s) => {
      const pending = isStoryPending(s);
      if (statusFilter === "pending" && !pending) return false;
      if (statusFilter === "approved" && pending) return false;
      if (allianceFilter !== "All" && (s.destinationAlliance.trim() || "778") !== allianceFilter) {
        return false;
      }
      if (!q) return true;
      return (
        s.playerNickname.toLowerCase().includes(q) ||
        s.destinationAlliance.toLowerCase().includes(q) ||
        (s.theme ?? "").toLowerCase().includes(q) ||
        s.testimonial.toLowerCase().includes(q)
      );
    });
  }, [stories, search, statusFilter, allianceFilter]);

  const pendingCount = useMemo(() => stories.filter(isStoryPending).length, [stories]);
  const approvedCount = stories.length - pendingCount;

  const updateStory = (id: string, nextPatch: Partial<PlayerStory>) => {
    setPlayerStories(stories.map((s) => (s.id === id ? { ...s, ...nextPatch } : s)));
  };

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handlePortraitUpload = async (id: string, nickname: string, event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const dataUrl = await readPortraitFile(file);
      updateStory(id, {
        imageSrc: dataUrl,
        imageAlt: `${nickname || "Player"} portrait`,
      });
      onNotify("ok", `Portrait uploaded for ${nickname || "player"}.`);
    } catch (err) {
      onNotify("err", err instanceof Error ? err.message : "Could not upload portrait.");
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <CmsSectionHeader
        eyebrow="Homepage Section"
        title="Player Testimonials"
        description={`${stories.length} entries (${pendingCount} pending approval · ${approvedCount} approved). Switch entries to Approved only after replacing drafts with genuine player quotes.`}
        onReset={() => {
          resetSection("playerStories");
          onNotify("ok", "Restored default player testimonial drafts.");
        }}
        actions={
          <button
            type="button"
            onClick={() => {
              const id = makeId("player");
              setPlayerStories([
                {
                  id,
                  playerNickname: "New Player",
                  originState: "",
                  destinationAlliance: "SWRD",
                  theme: "Community Atmosphere",
                  cardVariant: "editorial",
                  approvalStatus: "pending",
                  testimonial: "Draft — pending player approval: Replace with the player's genuine submission.",
                  featured: false,
                  isPlaceholder: true,
                },
                ...stories,
              ]);
              setExpandedIds((prev) => new Set(prev).add(id));
              onNotify("ok", "Added a new pending testimonial entry.");
            }}
            className="btn-primary min-h-[40px] px-4 text-[0.74rem]"
          >
            <Plus className="size-4 shrink-0" aria-hidden="true" />
            <span>Add Testimonial</span>
          </button>
        }
      />

      {/* Filter & search toolbar */}
      <div className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-4">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search player nickname, alliance, theme, or quote..."
              className={cn(FIELD_CLASS, "pl-9")}
            />
          </div>
          <select
            value={allianceFilter}
            onChange={(e) => setAllianceFilter(e.target.value)}
            aria-label="Filter by alliance"
            className={cn(FIELD_CLASS, "lg:w-44")}
          >
            <option value="All">All Alliances</option>
            {alliances.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
          <div className="flex flex-wrap gap-1.5">
            {(["all", "pending", "approved"] as const).map((status) => (
              <button
                key={status}
                type="button"
                aria-pressed={statusFilter === status}
                onClick={() => setStatusFilter(status)}
                className={cn(
                  "min-h-[40px] rounded-[var(--radius)] border px-3 text-[0.7rem] font-bold uppercase tracking-[0.05em]",
                  statusFilter === status
                    ? "border-accent bg-accent text-accent-foreground"
                    : "border-foreground/15 bg-background/60 text-muted-foreground",
                )}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-[0.74rem] text-muted-foreground">
          <span>
            Showing {filtered.length} of {stories.length} testimonials
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setExpandedIds(new Set(filtered.map((s) => s.id)))}
              className="text-[0.7rem] uppercase tracking-[0.05em] text-accent hover:underline"
            >
              Expand All
            </button>
            <button
              type="button"
              onClick={() => setExpandedIds(new Set())}
              className="text-[0.7rem] uppercase tracking-[0.05em] text-muted-foreground hover:text-foreground"
            >
              Collapse All
            </button>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <CmsEmptyState
          title="No Matching Testimonials"
          description="Try clearing your search or switching the alliance/status filter."
          action={
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatusFilter("all");
                setAllianceFilter("All");
              }}
              className="btn-secondary min-h-[40px] px-4 text-[0.75rem]"
            >
              Clear Filters
            </button>
          }
        />
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((story) => {
            const globalIdx = stories.findIndex((s) => s.id === story.id);
            const pending = isStoryPending(story);
            return (
              <CmsCard
                key={story.id}
                title={story.playerNickname || "Unnamed Player"}
                subtitle={`${story.destinationAlliance || "778"} · ${story.theme ?? "Community"} · ${story.cardVariant ?? "editorial"}`}
                tone={pending ? "dashed" : "accent"}
                highlighted={focusItemId === story.id}
                leading={
                  <PlayerAvatar
                    nickname={story.playerNickname}
                    allianceCode={story.destinationAlliance}
                    imageSrc={story.imageSrc}
                    imageAlt={story.imageAlt}
                    size="sm"
                  />
                }
                badges={
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-[0.06em]",
                      pending
                        ? "border-foreground/20 bg-background/60 text-muted-foreground"
                        : "border-accent/45 bg-accent/15 text-accent",
                    )}
                  >
                    {pending ? <Clock className="size-2.5" aria-hidden="true" /> : <CheckCircle2 className="size-2.5" aria-hidden="true" />}
                    <span>{pending ? "Pending" : "Approved"}</span>
                  </span>
                }
                expanded={expandedIds.has(story.id)}
                onToggleExpand={() => toggleExpand(story.id)}
                canMoveUp={globalIdx > 0}
                canMoveDown={globalIdx < stories.length - 1}
                onMoveUp={() => setPlayerStories(moveItem(stories, globalIdx, globalIdx - 1))}
                onMoveDown={() => setPlayerStories(moveItem(stories, globalIdx, globalIdx + 1))}
                onDuplicate={() => {
                  const copy: PlayerStory = {
                    ...story,
                    id: makeId("player"),
                    playerNickname: `${story.playerNickname} (Copy)`,
                    approvalStatus: "pending",
                    isPlaceholder: true,
                  };
                  setPlayerStories([
                    ...stories.slice(0, globalIdx + 1),
                    copy,
                    ...stories.slice(globalIdx + 1),
                  ]);
                  setExpandedIds((prev) => new Set(prev).add(copy.id));
                }}
                onDelete={() => setPlayerStories(stories.filter((s) => s.id !== story.id))}
              >
                {/* Live mini quote preview */}
                <div className="flex flex-col gap-3 rounded-[var(--radius)] border border-foreground/12 bg-background/65 p-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex min-w-0 items-start gap-3">
                    <PlayerAvatar
                      nickname={story.playerNickname}
                      allianceCode={story.destinationAlliance}
                      imageSrc={story.imageSrc}
                      imageAlt={story.imageAlt}
                      size="md"
                    />
                    <div className="min-w-0">
                      <p className="text-[0.62rem] font-bold uppercase tracking-[0.08em] text-accent">
                        Live Card Preview · {story.cardVariant ?? "editorial"}
                      </p>
                      <p className="mt-1 text-[0.82rem] leading-[1.5] text-foreground/90">
                        {pending ? story.testimonial : `“${story.testimonial}”`}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2">
                    <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-[var(--radius)] border border-accent/45 bg-accent/10 px-3 text-[0.68rem] font-bold uppercase tracking-[0.05em] text-accent hover:bg-accent hover:text-accent-foreground">
                      <ImagePlus className="size-3.5" aria-hidden="true" />
                      <span>Portrait</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => void handlePortraitUpload(story.id, story.playerNickname, e)}
                        className="hidden"
                      />
                    </label>
                    {story.imageSrc && (
                      <button
                        type="button"
                        onClick={() => updateStory(story.id, { imageSrc: undefined, imageAlt: undefined })}
                        className="inline-flex min-h-[36px] items-center rounded-[var(--radius)] border border-foreground/20 px-2.5 text-[0.68rem] uppercase text-muted-foreground hover:text-foreground"
                      >
                        Remove Photo
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor={`st-nick-${story.id}`} className={LABEL_CLASS}>Nickname</label>
                    <input
                      id={`st-nick-${story.id}`}
                      type="text"
                      value={story.playerNickname}
                      onChange={(e) => updateStory(story.id, { playerNickname: e.target.value })}
                      className={FIELD_CLASS}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor={`st-all-${story.id}`} className={LABEL_CLASS}>Alliance Code</label>
                    <input
                      id={`st-all-${story.id}`}
                      type="text"
                      list={`st-all-list-${story.id}`}
                      value={story.destinationAlliance}
                      onChange={(e) => updateStory(story.id, { destinationAlliance: e.target.value })}
                      className={FIELD_CLASS}
                    />
                    <datalist id={`st-all-list-${story.id}`}>
                      {alliances.map((code) => (
                        <option key={code} value={code} />
                      ))}
                    </datalist>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor={`st-allname-${story.id}`} className={LABEL_CLASS}>Full Alliance Name</label>
                    <input
                      id={`st-allname-${story.id}`}
                      type="text"
                      placeholder={story.destinationAlliance}
                      value={story.allianceName ?? ""}
                      onChange={(e) => updateStory(story.id, { allianceName: e.target.value || undefined })}
                      className={FIELD_CLASS}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor={`st-orig-${story.id}`} className={LABEL_CLASS}>Origin State (Optional)</label>
                    <input
                      id={`st-orig-${story.id}`}
                      type="text"
                      value={story.originState}
                      onChange={(e) => updateStory(story.id, { originState: e.target.value })}
                      className={FIELD_CLASS}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor={`st-theme-${story.id}`} className={LABEL_CLASS}>Topic / Theme</label>
                    <select
                      id={`st-theme-${story.id}`}
                      value={story.theme ?? ""}
                      onChange={(e) => updateStory(story.id, { theme: e.target.value || undefined })}
                      className={FIELD_CLASS}
                    >
                      <option value="">General Community</option>
                      {THEME_OPTIONS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor={`st-var-${story.id}`} className={LABEL_CLASS}>Card Layout</label>
                    <select
                      id={`st-var-${story.id}`}
                      value={story.cardVariant ?? "editorial"}
                      onChange={(e) =>
                        updateStory(story.id, { cardVariant: e.target.value as PlayerCardVariant })
                      }
                      className={FIELD_CLASS}
                    >
                      <option value="monolith">Monolith Feature (Wide)</option>
                      <option value="editorial">Editorial Quote</option>
                      <option value="signal">Signal Telemetry</option>
                      <option value="dossier">Metallic Dossier</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-1.5 md:col-span-2 lg:col-span-3">
                    <label htmlFor={`st-txt-${story.id}`} className={LABEL_CLASS}>Testimonial Text</label>
                    <textarea
                      id={`st-txt-${story.id}`}
                      value={story.testimonial}
                      onChange={(e) => updateStory(story.id, { testimonial: e.target.value })}
                      className={TEXTAREA_CLASS}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5 md:col-span-1 lg:col-span-2">
                    <label htmlFor={`st-img-${story.id}`} className={LABEL_CLASS}>
                      Portrait Image URL (Optional)
                    </label>
                    <input
                      id={`st-img-${story.id}`}
                      type="text"
                      value={story.imageSrc?.startsWith("data:") ? "" : story.imageSrc ?? ""}
                      onChange={(e) =>
                        updateStory(story.id, {
                          imageSrc: e.target.value.trim() ? e.target.value : undefined,
                        })
                      }
                      placeholder={
                        story.imageSrc?.startsWith("data:")
                          ? "Uploaded locally — paste URL to replace"
                          : "https://..."
                      }
                      className={FIELD_CLASS}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor={`st-alt-${story.id}`} className={LABEL_CLASS}>
                      Image Alt Text
                    </label>
                    <input
                      id={`st-alt-${story.id}`}
                      type="text"
                      value={story.imageAlt ?? ""}
                      onChange={(e) =>
                        updateStory(story.id, {
                          imageAlt: e.target.value ? e.target.value : undefined,
                        })
                      }
                      placeholder="Describe the player portrait"
                      className={FIELD_CLASS}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    aria-pressed={pending}
                    onClick={() => {
                      const nextStatus: PlayerApprovalStatus = pending ? "approved" : "pending";
                      updateStory(story.id, {
                        approvalStatus: nextStatus,
                        isPlaceholder: nextStatus === "pending",
                      });
                    }}
                    className={cn(
                      "inline-flex min-h-[38px] items-center gap-1.5 rounded-[var(--radius)] border px-3 text-[0.7rem] font-bold uppercase tracking-[0.06em]",
                      pending
                        ? "border-foreground/25 bg-background text-muted-foreground hover:border-accent hover:text-accent"
                        : "border-accent bg-accent text-accent-foreground",
                    )}
                  >
                    {pending ? <Sparkles className="size-3.5" aria-hidden="true" /> : <CheckCircle2 className="size-3.5" aria-hidden="true" />}
                    <span>{pending ? "Mark as Approved Quote" : "Approved Quote"}</span>
                  </button>
                </div>
              </CmsCard>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function FaqEditor({
  onNotify,
  focusItemId,
}: {
  onNotify: NotifyFn;
  focusItemId?: string | null;
}) {
  const { content, setFaqCategories, setFaqItems, resetSection } = useProtocolContent();
  const categories = content.faqCategories;
  const items = content.faqItems;

  const [mode, setMode] = useState<"questions" | "categories">("questions");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() =>
    focusItemId ? new Set([focusItemId]) : items[0] ? new Set([items[0].id]) : new Set(),
  );

  useEffect(() => {
    if (focusItemId) {
      setMode("questions");
      setExpandedIds((prev) => new Set(prev).add(focusItemId));
    }
  }, [focusItemId]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((f) => {
      if (categoryFilter !== "All" && f.category !== categoryFilter) return false;
      if (!q) return true;
      return f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q);
    });
  }, [items, search, categoryFilter]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="flex flex-col gap-5">
      <CmsSectionHeader
        eyebrow="Homepage Section"
        title="FAQ & Migration Guide"
        description={`${items.length} FAQ entries across ${categories.length} categories. Manage both questions and category tabs cleanly.`}
        onReset={() => {
          resetSection("faqCategories");
          resetSection("faqItems");
          onNotify("ok", "Restored default FAQ categories and entries.");
        }}
        actions={
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                if (mode === "questions") {
                  const id = makeId("faq");
                  setFaqItems([
                    {
                      id,
                      category: categories[0]?.id ?? "migration-basics",
                      question: "New FAQ Question",
                      answer: "Editable placeholder: add confirmed answer.",
                      featured: false,
                      isPlaceholder: true,
                    },
                    ...items,
                  ]);
                  setExpandedIds((prev) => new Set(prev).add(id));
                } else {
                  const id = makeId("cat");
                  setFaqCategories([
                    ...categories,
                    { id, label: "New Category", summary: "Short summary of this FAQ group." },
                  ]);
                }
              }}
              className="btn-primary min-h-[40px] px-4 text-[0.74rem]"
            >
              <Plus className="size-4 shrink-0" aria-hidden="true" />
              <span>{mode === "questions" ? "Add Question" : "Add Category"}</span>
            </button>
          </div>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-pressed={mode === "questions"}
          onClick={() => setMode("questions")}
          className={cn(
            "min-h-[40px] rounded-[var(--radius)] border px-4 text-[0.72rem] font-bold uppercase tracking-[0.06em]",
            mode === "questions"
              ? "border-accent bg-accent text-accent-foreground"
              : "border-foreground/15 bg-muted/30 text-muted-foreground",
          )}
        >
          Questions ({items.length})
        </button>
        <button
          type="button"
          aria-pressed={mode === "categories"}
          onClick={() => setMode("categories")}
          className={cn(
            "min-h-[40px] rounded-[var(--radius)] border px-4 text-[0.72rem] font-bold uppercase tracking-[0.06em]",
            mode === "categories"
              ? "border-accent bg-accent text-accent-foreground"
              : "border-foreground/15 bg-muted/30 text-muted-foreground",
          )}
        >
          Categories ({categories.length})
        </button>
      </div>

      {mode === "categories" ? (
        <div className="flex flex-col gap-3">
          {categories.map((cat: FaqCategory, idx) => {
            const count = items.filter((i) => i.category === cat.id).length;
            return (
              <div
                key={cat.id}
                className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={LABEL_CLASS}>
                    Category #{idx + 1} · {count} question{count === 1 ? "" : "s"}
                  </span>
                  <button
                    type="button"
                    disabled={categories.length <= 1 || count > 0}
                    onClick={() => setFaqCategories(categories.filter((c) => c.id !== cat.id))}
                    title={count > 0 ? "Move or delete questions in this category first" : "Delete category"}
                    className="inline-flex min-h-[32px] items-center gap-1 rounded-[var(--radius)] border border-destructive/40 px-2.5 text-[0.66rem] uppercase text-foreground hover:bg-destructive/20 disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <Trash2 className="size-3" aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <input
                    type="text"
                    value={cat.label}
                    onChange={(e) =>
                      setFaqCategories(
                        categories.map((c) => (c.id === cat.id ? { ...c, label: e.target.value } : c)),
                      )
                    }
                    placeholder="Category label"
                    className={FIELD_CLASS}
                  />
                  <input
                    type="text"
                    value={cat.summary}
                    onChange={(e) =>
                      setFaqCategories(
                        categories.map((c) => (c.id === cat.id ? { ...c, summary: e.target.value } : c)),
                      )
                    }
                    placeholder="Short category summary"
                    className={FIELD_CLASS}
                  />
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-2.5 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-4 md:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search FAQ questions or answers..."
                className={cn(FIELD_CLASS, "pl-9")}
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter FAQ by category"
              className={cn(FIELD_CLASS, "md:w-56")}
            >
              <option value="All">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-3">
            {filteredItems.map((faq: FaqItem) => {
              const globalIdx = items.findIndex((i) => i.id === faq.id);
              const catLabel = categories.find((c) => c.id === faq.category)?.label ?? faq.category;
              return (
                <CmsCard
                  key={faq.id}
                  title={faq.question || "Untitled question"}
                  subtitle={`${catLabel} · ${faq.answer}`}
                  tone={faq.isPlaceholder ? "dashed" : "default"}
                  highlighted={focusItemId === faq.id}
                  badges={
                    faq.isPlaceholder ? (
                      <span className="rounded-full border border-foreground/20 px-2 py-0.5 text-[0.6rem] uppercase tracking-[0.06em] text-muted-foreground">
                        Editable Draft
                      </span>
                    ) : faq.featured ? (
                      <span className="rounded-full border border-accent/45 bg-accent/15 px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-[0.06em] text-accent">
                        Featured
                      </span>
                    ) : undefined
                  }
                  expanded={expandedIds.has(faq.id)}
                  onToggleExpand={() => toggleExpand(faq.id)}
                  canMoveUp={globalIdx > 0}
                  canMoveDown={globalIdx < items.length - 1}
                  onMoveUp={() => setFaqItems(moveItem(items, globalIdx, globalIdx - 1))}
                  onMoveDown={() => setFaqItems(moveItem(items, globalIdx, globalIdx + 1))}
                  onDuplicate={() => {
                    const copy: FaqItem = { ...faq, id: makeId("faq"), question: `${faq.question} (Copy)` };
                    setFaqItems([...items.slice(0, globalIdx + 1), copy, ...items.slice(globalIdx + 1)]);
                    setExpandedIds((prev) => new Set(prev).add(copy.id));
                  }}
                  onDelete={() => setFaqItems(items.filter((i) => i.id !== faq.id))}
                >
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor={`faq-cat-${faq.id}`} className={LABEL_CLASS}>Category</label>
                      <select
                        id={`faq-cat-${faq.id}`}
                        value={faq.category}
                        onChange={(e) =>
                          setFaqItems(
                            items.map((i) => (i.id === faq.id ? { ...i, category: e.target.value } : i)),
                          )
                        }
                        className={FIELD_CLASS}
                      >
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex flex-col gap-1.5 md:col-span-2">
                      <label htmlFor={`faq-q-${faq.id}`} className={LABEL_CLASS}>Question</label>
                      <input
                        id={`faq-q-${faq.id}`}
                        type="text"
                        value={faq.question}
                        onChange={(e) =>
                          setFaqItems(
                            items.map((i) => (i.id === faq.id ? { ...i, question: e.target.value } : i)),
                          )
                        }
                        className={FIELD_CLASS}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5 md:col-span-3">
                      <label htmlFor={`faq-a-${faq.id}`} className={LABEL_CLASS}>Answer</label>
                      <textarea
                        id={`faq-a-${faq.id}`}
                        value={faq.answer}
                        onChange={(e) =>
                          setFaqItems(
                            items.map((i) => (i.id === faq.id ? { ...i, answer: e.target.value } : i)),
                          )
                        }
                        className={TEXTAREA_CLASS}
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      aria-pressed={faq.isPlaceholder}
                      onClick={() =>
                        setFaqItems(
                          items.map((i) =>
                            i.id === faq.id ? { ...i, isPlaceholder: !i.isPlaceholder } : i,
                          ),
                        )
                      }
                      className={cn(
                        "min-h-[36px] rounded-[var(--radius)] border px-3 text-[0.68rem] font-bold uppercase tracking-[0.05em]",
                        faq.isPlaceholder
                          ? "border-foreground/25 text-muted-foreground"
                          : "border-accent bg-accent/15 text-accent",
                      )}
                    >
                      {faq.isPlaceholder ? "Editable Placeholder" : "Confirmed Answer"}
                    </button>
                    <button
                      type="button"
                      aria-pressed={faq.featured}
                      onClick={() =>
                        setFaqItems(
                          items.map((i) => (i.id === faq.id ? { ...i, featured: !i.featured } : i)),
                        )
                      }
                      className={cn(
                        "min-h-[36px] rounded-[var(--radius)] border px-3 text-[0.68rem] font-bold uppercase tracking-[0.05em]",
                        faq.featured
                          ? "border-accent bg-accent text-accent-foreground"
                          : "border-foreground/20 text-muted-foreground",
                      )}
                    >
                      {faq.featured ? "Featured" : "Mark Featured"}
                    </button>
                  </div>
                </CmsCard>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

export function RecruitmentEditor({
  onNotify,
  focusItemId,
}: {
  onNotify: NotifyFn;
  focusItemId?: string | null;
}) {
  const { content, setAllianceContacts, resetSection } = useProtocolContent();
  const contacts = content.allianceContacts;

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | RecruitmentStatus>("All");
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() =>
    focusItemId ? new Set([focusItemId]) : contacts[0] ? new Set([contacts[0].id]) : new Set(),
  );

  useEffect(() => {
    if (focusItemId) {
      setExpandedIds((prev) => new Set(prev).add(focusItemId));
    }
  }, [focusItemId]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return contacts.filter((c) => {
      if (statusFilter !== "All" && c.status !== statusFilter) return false;
      if (!q) return true;
      return (
        c.allianceCode.toLowerCase().includes(q) ||
        c.allianceName.toLowerCase().includes(q) ||
        c.contactHandle.toLowerCase().includes(q) ||
        c.focusLabel.toLowerCase().includes(q)
      );
    });
  }, [contacts, search, statusFilter]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const updateContact = (id: string, nextPatch: Partial<AllianceContact>) => {
    setAllianceContacts(contacts.map((c) => (c.id === id ? { ...c, ...nextPatch } : c)));
  };

  const { totalPower, reportedPowerCount } = useMemo(() => {
    let total = 0;
    let reported = 0;
    for (const c of contacts) {
      if (typeof c.globalPower === "number" && Number.isFinite(c.globalPower) && c.globalPower > 0) {
        total += c.globalPower;
        reported += 1;
      }
    }
    return { totalPower: total, reportedPowerCount: reported };
  }, [contacts]);

  return (
    <div className="flex flex-col gap-5">
      <CmsSectionHeader
        eyebrow="Homepage Section"
        title="Alliances & Global Power"
        description={`${contacts.length} alliances listed · ${
          totalPower > 0
            ? reportedPowerCount < contacts.length
              ? `${formatGlobalPowerCompact(totalPower)} reported global power (${reportedPowerCount}/${contacts.length})`
              : `${formatGlobalPowerCompact(totalPower)} combined global power`
            : "Add global power values below"
        }. Changes update the Find Your Alliance list immediately.`}
        onReset={() => {
          resetSection("allianceContacts");
          onNotify("ok", "Restored default alliance list.");
        }}
        actions={
          <button
            type="button"
            onClick={() => {
              const id = makeId("alliance");
              setAllianceContacts([
                ...contacts,
                {
                  id,
                  allianceCode: `A${String(contacts.length + 1).padStart(2, "0")}`,
                  allianceName: "New Alliance",
                  focusLabel: "Primary Focus — TBD",
                  status: "Open",
                  globalPower: undefined,
                  contactLabel: "Alliance Focus",
                  contactHandle: "Primary Focus — TBD",
                  notes: "",
                  featured: false,
                  isPlaceholder: false,
                },
              ]);
              setExpandedIds((prev) => new Set(prev).add(id));
              onNotify("ok", "Added a new alliance entry.");
            }}
            className="btn-primary min-h-[40px] px-4 text-[0.74rem]"
          >
            <Plus className="size-4 shrink-0" aria-hidden="true" />
            <span>Add Alliance</span>
          </button>
        }
      />

      <div className="flex flex-col gap-2.5 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-4 md:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search alliance tag, name, or focus..."
            className={cn(FIELD_CLASS, "pl-9")}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as "All" | RecruitmentStatus)}
          aria-label="Filter by recruitment status"
          className={cn(FIELD_CLASS, "md:w-44")}
        >
          <option value="All">All Statuses</option>
          <option value="Open">Open</option>
          <option value="Selective">Selective</option>
          <option value="Pending">Pending</option>
        </select>
      </div>

      <div className="flex flex-col gap-3">
        {filtered.map((contact) => {
          const globalIdx = contacts.findIndex((c) => c.id === contact.id);
          const hasPower =
            typeof contact.globalPower === "number" &&
            Number.isFinite(contact.globalPower) &&
            contact.globalPower > 0;
          return (
            <CmsCard
              key={contact.id}
              title={`${contact.allianceCode} · ${contact.allianceName}`}
              subtitle={`${hasPower ? `${formatGlobalPowerCompact(contact.globalPower)} (${formatGlobalPower(contact.globalPower)})` : "Power TBD"} · ${contact.focusLabel}`}
              tone={contact.status === "Open" ? "accent" : contact.isPlaceholder ? "dashed" : "default"}
              highlighted={focusItemId === contact.id}
              badges={
                <div className="flex items-center gap-1.5">
                  <span className="rounded-full border border-foreground/20 bg-background/60 px-2 py-0.5 text-[0.6rem] font-bold uppercase tabular-nums tracking-[0.05em] text-foreground">
                    {hasPower ? formatGlobalPowerCompact(contact.globalPower) : "TBD"}
                  </span>
                  <span
                    className={cn(
                      "rounded-full border px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-[0.06em]",
                      contact.status === "Open"
                        ? "border-accent/45 bg-accent/15 text-accent"
                        : "border-foreground/20 text-muted-foreground",
                    )}
                  >
                    {contact.status}
                  </span>
                </div>
              }
              expanded={expandedIds.has(contact.id)}
              onToggleExpand={() => toggleExpand(contact.id)}
              canMoveUp={globalIdx > 0}
              canMoveDown={globalIdx < contacts.length - 1}
              onMoveUp={() => setAllianceContacts(moveItem(contacts, globalIdx, globalIdx - 1))}
              onMoveDown={() => setAllianceContacts(moveItem(contacts, globalIdx, globalIdx + 1))}
              onDuplicate={() => {
                const copy: AllianceContact = {
                  ...contact,
                  id: makeId("alliance"),
                  allianceCode: `${contact.allianceCode}*`,
                  allianceName: `${contact.allianceName} (Copy)`,
                };
                setAllianceContacts([
                  ...contacts.slice(0, globalIdx + 1),
                  copy,
                  ...contacts.slice(globalIdx + 1),
                ]);
                setExpandedIds((prev) => new Set(prev).add(copy.id));
              }}
              onDelete={() => setAllianceContacts(contacts.filter((c) => c.id !== contact.id))}
            >
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor={`rc-code-${contact.id}`} className={LABEL_CLASS}>Alliance Tag</label>
                  <input
                    id={`rc-code-${contact.id}`}
                    type="text"
                    value={contact.allianceCode}
                    onChange={(e) => updateContact(contact.id, { allianceCode: e.target.value })}
                    className={FIELD_CLASS}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor={`rc-name-${contact.id}`} className={LABEL_CLASS}>Alliance Name</label>
                  <input
                    id={`rc-name-${contact.id}`}
                    type="text"
                    value={contact.allianceName}
                    onChange={(e) => updateContact(contact.id, { allianceName: e.target.value })}
                    className={FIELD_CLASS}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor={`rc-status-${contact.id}`} className={LABEL_CLASS}>Status</label>
                  <select
                    id={`rc-status-${contact.id}`}
                    value={contact.status}
                    onChange={(e) =>
                      updateContact(contact.id, {
                        status: e.target.value as RecruitmentStatus,
                      })
                    }
                    className={FIELD_CLASS}
                  >
                    <option value="Open">Open</option>
                    <option value="Selective">Selective</option>
                    <option value="Pending">Pending</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <label htmlFor={`rc-power-${contact.id}`} className={LABEL_CLASS}>
                    Global Power (full numeric value)
                  </label>
                  <input
                    id={`rc-power-${contact.id}`}
                    type="number"
                    min="0"
                    step="1"
                    inputMode="numeric"
                    placeholder="e.g. "
                    value={typeof contact.globalPower === "number" && Number.isFinite(contact.globalPower) ? contact.globalPower : ""}
                    onChange={(e) => {
                      const raw = e.target.value.trim();
                      if (!raw) {
                        updateContact(contact.id, { globalPower: undefined });
                        return;
                      }
                      const parsed = Number(raw);
                      updateContact(contact.id, {
                        globalPower: Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined,
                      });
                    }}
                    className={cn(FIELD_CLASS, "tabular-nums")}
                  />
                  <p className="text-[0.68rem] text-muted-foreground">
                    Displays as:{" "}
                    <span className="font-bold text-foreground tabular-nums">
                      {hasPower
                        ? `${formatGlobalPowerCompact(contact.globalPower)} (${formatGlobalPower(contact.globalPower)})`
                        : "Power TBD"}
                    </span>
                  </p>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor={`rc-focus-${contact.id}`} className={LABEL_CLASS}>Focus Label</label>
                  <input
                    id={`rc-focus-${contact.id}`}
                    type="text"
                    value={contact.focusLabel}
                    onChange={(e) =>
                      updateContact(contact.id, {
                        focusLabel: e.target.value,
                        contactHandle: e.target.value,
                      })
                    }
                    className={FIELD_CLASS}
                  />
                </div>
                <div className="flex flex-col gap-2 md:col-span-3">
                  <span className={LABEL_CLASS}>Alliance Logo</span>
                  <div className="flex flex-col gap-3 rounded-[var(--radius)] border border-foreground/12 bg-background/55 p-3 sm:flex-row sm:items-center">
                    <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius)] border border-foreground/15 bg-muted p-1 text-accent">
                      <AllianceEmblem
                        code={contact.allianceCode}
                        logoSrc={contact.logoSrc}
                        logoAlt={contact.logoAlt}
                        className={contact.logoSrc ? "size-full" : "size-7"}
                      />
                    </span>
                    <div className="grid min-w-0 flex-1 grid-cols-1 gap-2 sm:grid-cols-2">
                      <input
                        id={`rc-logo-${contact.id}`}
                        type="url"
                        placeholder="Paste logo URL or upload an image..."
                        value={contact.logoSrc ?? ""}
                        onChange={(e) => updateContact(contact.id, { logoSrc: e.target.value })}
                        className={FIELD_CLASS}
                      />
                      <input
                        id={`rc-logo-alt-${contact.id}`}
                        type="text"
                        placeholder={`${contact.allianceCode || "Alliance"} logo alt text`}
                        value={contact.logoAlt ?? ""}
                        onChange={(e) => updateContact(contact.id, { logoAlt: e.target.value })}
                        className={FIELD_CLASS}
                      />
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                      <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-[var(--radius)] border border-accent/45 bg-accent/10 px-3 text-[0.68rem] font-bold uppercase tracking-[0.06em] text-accent transition-colors hover:bg-accent hover:text-accent-foreground">
                        <ImagePlus className="size-3.5 shrink-0" aria-hidden="true" />
                        <span>Upload</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(event) => {
                            const file = event.target.files?.[0];
                            event.target.value = "";
                            if (!file) return;
                            void readCmsImageFile(file, {
                              maxDimension: 256,
                              quality: 0.88,
                              mimeType: "image/webp",
                            })
                              .then((dataUrl) => {
                                updateContact(contact.id, {
                                  logoSrc: dataUrl,
                                  logoAlt: contact.logoAlt?.trim() || `${contact.allianceCode} logo`,
                                });
                                onNotify("ok", `Updated logo for ${contact.allianceCode}.`);
                              })
                              .catch((err) => {
                                onNotify(
                                  "err",
                                  err instanceof Error ? err.message : "Could not upload logo.",
                                );
                              });
                          }}
                        />
                      </label>
                      {contact.logoSrc && (
                        <button
                          type="button"
                          onClick={() => updateContact(contact.id, { logoSrc: "", logoAlt: "" })}
                          className="inline-flex min-h-[38px] items-center rounded-[var(--radius)] border border-foreground/20 px-2.5 text-[0.68rem] uppercase tracking-[0.05em] text-muted-foreground hover:text-foreground"
                        >
                          Reset
                        </button>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-1.5 md:col-span-3">
                  <label htmlFor={`rc-notes-${contact.id}`} className={LABEL_CLASS}>Description / Notes</label>
                  <textarea
                    id={`rc-notes-${contact.id}`}
                    value={contact.notes}
                    onChange={(e) => updateContact(contact.id, { notes: e.target.value })}
                    className={TEXTAREA_CLASS}
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  aria-pressed={contact.featured}
                  onClick={() => updateContact(contact.id, { featured: !contact.featured })}
                  className={cn(
                    "min-h-[36px] rounded-[var(--radius)] border px-3 text-[0.68rem] font-bold uppercase tracking-[0.05em]",
                    contact.featured
                      ? "border-accent bg-accent/15 text-accent"
                      : "border-foreground/25 text-muted-foreground",
                  )}
                >
                  {contact.featured ? "Featured Alliance" : "Mark as Featured"}
                </button>
                <button
                  type="button"
                  aria-pressed={!contact.isPlaceholder}
                  onClick={() => updateContact(contact.id, { isPlaceholder: !contact.isPlaceholder })}
                  className={cn(
                    "min-h-[36px] rounded-[var(--radius)] border px-3 text-[0.68rem] font-bold uppercase tracking-[0.05em]",
                    contact.isPlaceholder
                      ? "border-foreground/25 text-muted-foreground"
                      : "border-accent bg-accent/15 text-accent",
                  )}
                >
                  {contact.isPlaceholder ? "Draft Entry" : "Confirmed Entry"}
                </button>
              </div>
            </CmsCard>
          );
        })}
      </div>
    </div>
  );
}
