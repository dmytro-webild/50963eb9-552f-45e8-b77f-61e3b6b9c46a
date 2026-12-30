import { useRef, useState, type ChangeEvent } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  Download,
  Eye,
  Info,
  MessageSquareQuote,
  Plus,
  Radio,
  RotateCcw,
  Star,
  Trash2,
  Upload,
  Users,
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { useProtocolContent } from "@/context/useProtocolContent";
import type {
  AllianceContact,
  CommunityPillar,
  FaqCategoryId,
  FaqItem,
  PlayerStory,
  RecruitmentStatus,
  SectionVisibility,
} from "@/data/protocolContent";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

type AdminTab = "visibility" | "community" | "stories" | "faq" | "recruitment";

const TABS: { id: AdminTab; label: string; icon: typeof Eye }[] = [
  { id: "visibility", label: "Visibility", icon: Eye },
  { id: "community", label: "Community", icon: Users },
  { id: "stories", label: "Player Stories", icon: MessageSquareQuote },
  { id: "faq", label: "FAQ Guide", icon: BookOpen },
  { id: "recruitment", label: "Recruitment", icon: Radio },
];

const VISIBILITY_ITEMS: { key: keyof SectionVisibility; label: string; description: string }[] = [
  {
    key: "conversionJourney",
    label: "Conversion Journey Strip",
    description: "5-step navigation strip (Discover → Check → Explore → Select → Apply).",
  },
  {
    key: "communityShowcase",
    label: "Community Showcase",
    description: "Panoramic lead visual and 3 community pillars.",
  },
  {
    key: "playerStories",
    label: "Player Stories",
    description: "Real migration testimonials and editable placeholder slots.",
  },
  {
    key: "faqGuide",
    label: "FAQ & Migration Guide",
    description: "Categorized interactive accordion for migration questions.",
  },
  {
    key: "recruitmentDirectory",
    label: "Alliance Recruitment Contacts",
    description: "Filterable alliance contact cards linked to the application form.",
  },
];

const STATUS_OPTIONS: RecruitmentStatus[] = ["Open", "Selective", "Pending"];

const FIELD_CLASS =
  "w-full min-w-0 min-h-[44px] rounded-[var(--radius)] border border-foreground/15 bg-background/70 px-3.5 py-2.5 text-[length:var(--text-small)] leading-[1.4] text-foreground placeholder:text-muted-foreground/70 outline-none transition-colors focus:border-accent";

const TEXTAREA_CLASS =
  "w-full min-w-0 min-h-[96px] rounded-[var(--radius)] border border-foreground/15 bg-background/70 px-3.5 py-2.5 text-[length:var(--text-small)] leading-[1.5] text-foreground placeholder:text-muted-foreground/70 outline-none transition-colors focus:border-accent";

const LABEL_CLASS = "text-[0.72rem] font-bold uppercase tracking-[0.06em] text-muted-foreground";

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export default function AdminPage() {
  const {
    content,
    hasLocalOverrides,
    updateSectionVisibility,
    updateCommunityShowcase,
    setPlayerStories,
    setFaqItems,
    setAllianceContacts,
    importContent,
    resetContent,
  } = useProtocolContent();

  const [activeTab, setActiveTab] = useState<AdminTab>("visibility");
  const [notice, setNotice] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const flashNotice = (kind: "ok" | "err", text: string) => {
    setNotice({ kind, text });
    window.setTimeout(() => {
      setNotice((prev) => (prev?.text === text ? null : prev));
    }, 3500);
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(content, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "protocol-778-content.json";
    a.click();
    URL.revokeObjectURL(url);
    flashNotice("ok", "Exported content snapshot as JSON.");
  };

  const handleImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      const result = importContent(text);
      if (result.ok) {
        flashNotice("ok", "Imported content snapshot into this browser.");
      } else {
        flashNotice("err", result.error ?? "Could not import JSON file.");
      }
    } catch {
      flashNotice("err", "Could not read the selected file.");
    }
  };

  const handleReset = () => {
    resetContent();
    flashNotice("ok", "Restored default content configuration.");
  };

  const updatePillar = (id: string, patch: Partial<CommunityPillar>) => {
    updateCommunityShowcase({
      ...content.communityShowcase,
      pillars: content.communityShowcase.pillars.map((pillar) =>
        pillar.id === id ? { ...pillar, ...patch } : pillar,
      ),
    });
  };

  const addStory = () => {
    const next: PlayerStory = {
      id: makeId("story"),
      playerNickname: "",
      originState: "",
      destinationAlliance: "",
      testimonial: "",
      featured: false,
      isPlaceholder: true,
    };
    setPlayerStories([...content.playerStories, next]);
  };

  const updateStory = (id: string, patch: Partial<PlayerStory>) => {
    setPlayerStories(
      content.playerStories.map((story) => (story.id === id ? { ...story, ...patch } : story)),
    );
  };

  const removeStory = (id: string) => {
    setPlayerStories(content.playerStories.filter((story) => story.id !== id));
  };

  const addFaqItem = () => {
    const next: FaqItem = {
      id: makeId("faq"),
      category: content.faqCategories[0]?.id ?? "migration-basics",
      question: "",
      answer: "",
      featured: false,
      isPlaceholder: true,
    };
    setFaqItems([...content.faqItems, next]);
  };

  const updateFaqItem = (id: string, patch: Partial<FaqItem>) => {
    setFaqItems(content.faqItems.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const removeFaqItem = (id: string) => {
    setFaqItems(content.faqItems.filter((item) => item.id !== id));
  };

  const addContact = () => {
    const next: AllianceContact = {
      id: makeId("alliance"),
      allianceCode: "NEW",
      allianceName: "New Alliance",
      focusLabel: "Primary Focus — TBD",
      status: "Pending",
      contactLabel: "Recruitment Lead",
      contactHandle: "",
      contactHref: "",
      notes: "",
      featured: false,
      isPlaceholder: true,
    };
    setAllianceContacts([...content.allianceContacts, next]);
  };

  const updateContact = (id: string, patch: Partial<AllianceContact>) => {
    setAllianceContacts(
      content.allianceContacts.map((contact) =>
        contact.id === id ? { ...contact, ...patch } : contact,
      ),
    );
  };

  const removeContact = (id: string) => {
    setAllianceContacts(content.allianceContacts.filter((contact) => contact.id !== id));
  };

  return (
    <section
      aria-label="PROTOCOL 778 Content Manager"
      className="min-h-svh bg-background pb-[var(--section-space)] pt-[clamp(6.5rem,10vw,8.5rem)] text-foreground"
    >
      <div className="mx-auto flex w-[var(--container)] flex-col gap-8">
        {/* Header */}
        <div className="flex flex-col gap-6 border-b border-foreground/15 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-3">
            <Link
              to="/"
              className="inline-flex min-h-[44px] w-fit items-center gap-2 text-[length:var(--text-small)] uppercase tracking-[0.06em] text-accent transition-opacity hover:opacity-80"
            >
              <ArrowLeft className="size-4 shrink-0" aria-hidden="true" />
              <span>Back to Public Site</span>
            </Link>
            <h1 className="text-[length:var(--text-h1)] leading-[1.04] [overflow-wrap:anywhere]">
              Content Manager
            </h1>
            <p className="max-w-[54ch] text-pretty text-[length:var(--text-body)] leading-[1.55] text-muted-foreground">
              Update community showcase copy, player stories, FAQ entries, recruitment contacts, featured flags, and section visibility. Changes apply immediately on the homepage.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleExport}
              className="btn-secondary min-h-[44px] px-4"
            >
              <Download className="size-4 shrink-0" aria-hidden="true" />
              <span>Export JSON</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="btn-secondary min-h-[44px] px-4"
            >
              <Upload className="size-4 shrink-0" aria-hidden="true" />
              <span>Import JSON</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={(event) => void handleImportFile(event)}
              className="hidden"
            />
            <button
              type="button"
              onClick={handleReset}
              disabled={!hasLocalOverrides}
              className={cn(
                "btn-secondary min-h-[44px] px-4",
                !hasLocalOverrides && "cursor-not-allowed opacity-45",
              )}
            >
              <RotateCcw className="size-4 shrink-0" aria-hidden="true" />
              <span>Reset Defaults</span>
            </button>
          </div>
        </div>

        {/* Honest local storage notice */}
        <div className="flex items-start gap-3 rounded-[var(--radius-card)] border border-accent/35 bg-accent/10 p-4 text-[length:var(--text-small)] leading-[1.5] text-foreground/90">
          <Info className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
          <p>
            Edits are stored locally in this browser and immediately update the live preview without editing code. Because no backend database or login service is connected yet, this page is not password-protected and does not sync across other visitors&apos; devices—export a JSON snapshot to back up or share updates.
          </p>
        </div>

        {notice && (
          <div
            role="status"
            className={cn(
              "rounded-[var(--radius)] border px-4 py-3 text-[length:var(--text-small)]",
              notice.kind === "ok"
                ? "border-accent/50 bg-accent/15 text-accent"
                : "border-destructive/60 bg-destructive/15 text-foreground",
            )}
          >
            {notice.text}
          </div>
        )}

        {/* Tab bar */}
        <div className="-mx-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
          <div role="tablist" aria-label="Content sections" className="flex w-max gap-2 sm:w-full sm:flex-wrap">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "inline-flex min-h-[48px] shrink-0 items-center gap-2 whitespace-nowrap rounded-[var(--radius)] border px-4 py-2.5 font-[family-name:var(--font-heading)] text-[length:var(--text-small)] uppercase leading-none tracking-[0.04em] transition-colors",
                    active
                      ? "border-accent bg-accent text-accent-foreground"
                      : "border-foreground/15 bg-muted/35 text-foreground/85 hover:border-accent/50",
                  )}
                >
                  <Icon className="size-4 shrink-0" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Visibility panel */}
        {activeTab === "visibility" && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {VISIBILITY_ITEMS.map((item) => {
              const enabled = content.sectionVisibility[item.key];
              return (
                <div
                  key={item.key}
                  className="flex items-start justify-between gap-4 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-5"
                >
                  <div className="min-w-0">
                    <h2 className="text-[length:var(--text-h3)] leading-[1.15]">{item.label}</h2>
                    <p className="mt-1.5 text-[length:var(--text-small)] leading-[1.45] text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    aria-label={`Toggle ${item.label}`}
                    onClick={() => updateSectionVisibility({ [item.key]: !enabled })}
                    className={cn(
                      "min-h-[44px] min-w-[76px] shrink-0 rounded-[var(--radius)] border px-3 text-[length:var(--text-small)] font-bold uppercase tracking-[0.04em] transition-colors",
                      enabled
                        ? "border-accent bg-accent text-accent-foreground"
                        : "border-foreground/20 bg-background text-muted-foreground",
                    )}
                  >
                    {enabled ? "Shown" : "Hidden"}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Community panel */}
        {activeTab === "community" && (
          <div className="flex flex-col gap-6">
            <div className="grid grid-cols-1 gap-4 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-5 sm:p-6 md:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="comm-eyebrow" className={LABEL_CLASS}>Eyebrow</label>
                <input
                  id="comm-eyebrow"
                  type="text"
                  value={content.communityShowcase.eyebrow}
                  onChange={(e) =>
                    updateCommunityShowcase({ ...content.communityShowcase, eyebrow: e.target.value })
                  }
                  className={FIELD_CLASS}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="comm-title" className={LABEL_CLASS}>Title</label>
                <input
                  id="comm-title"
                  type="text"
                  value={content.communityShowcase.title}
                  onChange={(e) =>
                    updateCommunityShowcase({ ...content.communityShowcase, title: e.target.value })
                  }
                  className={FIELD_CLASS}
                />
              </div>
              <div className="flex flex-col gap-1.5 md:col-span-2">
                <label htmlFor="comm-subtitle" className={LABEL_CLASS}>Subtitle</label>
                <textarea
                  id="comm-subtitle"
                  value={content.communityShowcase.subtitle}
                  onChange={(e) =>
                    updateCommunityShowcase({ ...content.communityShowcase, subtitle: e.target.value })
                  }
                  className={TEXTAREA_CLASS}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="comm-lead-src" className={LABEL_CLASS}>Lead Image URL</label>
                <input
                  id="comm-lead-src"
                  type="text"
                  value={content.communityShowcase.imageLead.imageSrc}
                  onChange={(e) =>
                    updateCommunityShowcase({
                      ...content.communityShowcase,
                      imageLead: { ...content.communityShowcase.imageLead, imageSrc: e.target.value },
                    })
                  }
                  className={FIELD_CLASS}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="comm-lead-alt" className={LABEL_CLASS}>Lead Image Alt Text</label>
                <input
                  id="comm-lead-alt"
                  type="text"
                  value={content.communityShowcase.imageLead.imageAlt}
                  onChange={(e) =>
                    updateCommunityShowcase({
                      ...content.communityShowcase,
                      imageLead: { ...content.communityShowcase.imageLead, imageAlt: e.target.value },
                    })
                  }
                  className={FIELD_CLASS}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              {content.communityShowcase.pillars.map((pillar) => (
                <div
                  key={pillar.id}
                  className="flex flex-col gap-3.5 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[length:var(--text-small)] font-bold uppercase tracking-[0.06em] text-accent">
                      {pillar.eyebrow}
                    </span>
                    <button
                      type="button"
                      aria-pressed={pillar.featured}
                      onClick={() => updatePillar(pillar.id, { featured: !pillar.featured })}
                      className={cn(
                        "inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius)] border px-3 text-[0.75rem] uppercase tracking-[0.05em]",
                        pillar.featured
                          ? "border-accent bg-accent text-accent-foreground"
                          : "border-foreground/20 text-muted-foreground",
                      )}
                    >
                      <Star className="size-3.5" aria-hidden="true" />
                      <span>{pillar.featured ? "Featured" : "Feature"}</span>
                    </button>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor={`pillar-title-${pillar.id}`} className={LABEL_CLASS}>Title</label>
                    <input
                      id={`pillar-title-${pillar.id}`}
                      type="text"
                      value={pillar.title}
                      onChange={(e) => updatePillar(pillar.id, { title: e.target.value })}
                      className={FIELD_CLASS}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor={`pillar-desc-${pillar.id}`} className={LABEL_CLASS}>Description</label>
                    <textarea
                      id={`pillar-desc-${pillar.id}`}
                      value={pillar.description}
                      onChange={(e) => updatePillar(pillar.id, { description: e.target.value })}
                      className={TEXTAREA_CLASS}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor={`pillar-highlights-${pillar.id}`} className={LABEL_CLASS}>
                      Highlights (one per line)
                    </label>
                    <textarea
                      id={`pillar-highlights-${pillar.id}`}
                      value={pillar.highlights.join(String.fromCharCode(10))}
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
              ))}
            </div>
          </div>
        )}

        {/* Player Stories panel */}
        {activeTab === "stories" && (
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[length:var(--text-small)] text-muted-foreground">
                {content.playerStories.length} story slot{content.playerStories.length === 1 ? "" : "s"} configured. Mark real submissions by turning off &ldquo;Placeholder&rdquo;.
              </p>
              <button type="button" onClick={addStory} className="btn-primary min-h-[44px] px-4">
                <Plus className="size-4 shrink-0" aria-hidden="true" />
                <span>Add Story</span>
              </button>
            </div>

            {content.playerStories.length === 0 ? (
              <div className="rounded-[var(--radius-card)] border border-dashed border-foreground/25 bg-muted/20 p-8 text-center text-[length:var(--text-small)] text-muted-foreground">
                No player stories configured yet. Click &ldquo;Add Story&rdquo; to create one.
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {content.playerStories.map((story) => (
                  <div
                    key={story.id}
                    className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          aria-pressed={story.featured}
                          onClick={() => updateStory(story.id, { featured: !story.featured })}
                          className={cn(
                            "inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius)] border px-3 text-[0.75rem] uppercase tracking-[0.05em]",
                            story.featured
                              ? "border-accent bg-accent text-accent-foreground"
                              : "border-foreground/20 text-muted-foreground",
                          )}
                        >
                          <Star className="size-3.5" aria-hidden="true" />
                          <span>{story.featured ? "Featured" : "Feature"}</span>
                        </button>
                        <button
                          type="button"
                          aria-pressed={story.isPlaceholder}
                          onClick={() => updateStory(story.id, { isPlaceholder: !story.isPlaceholder })}
                          className={cn(
                            "min-h-[44px] rounded-[var(--radius)] border px-3 text-[0.75rem] uppercase tracking-[0.05em]",
                            story.isPlaceholder
                              ? "border-foreground/25 bg-background text-muted-foreground"
                              : "border-accent/50 bg-accent/15 text-accent",
                          )}
                        >
                          {story.isPlaceholder ? "Placeholder" : "Live Story"}
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeStory(story.id)}
                        aria-label={`Remove story ${story.playerNickname || story.id}`}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius)] border border-destructive/40 px-3 text-[0.75rem] uppercase tracking-[0.05em] text-foreground transition-colors hover:bg-destructive/20"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor={`story-nick-${story.id}`} className={LABEL_CLASS}>Player Nickname</label>
                        <input
                          id={`story-nick-${story.id}`}
                          type="text"
                          value={story.playerNickname}
                          onChange={(e) => updateStory(story.id, { playerNickname: e.target.value })}
                          className={FIELD_CLASS}
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor={`story-origin-${story.id}`} className={LABEL_CLASS}>Origin State</label>
                        <input
                          id={`story-origin-${story.id}`}
                          type="text"
                          value={story.originState}
                          onChange={(e) => updateStory(story.id, { originState: e.target.value })}
                          className={FIELD_CLASS}
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor={`story-alliance-${story.id}`} className={LABEL_CLASS}>Destination Alliance</label>
                        <input
                          id={`story-alliance-${story.id}`}
                          type="text"
                          value={story.destinationAlliance}
                          onChange={(e) => updateStory(story.id, { destinationAlliance: e.target.value })}
                          className={FIELD_CLASS}
                        />
                      </div>
                      <div className="flex flex-col gap-1.5 md:col-span-3">
                        <label htmlFor={`story-text-${story.id}`} className={LABEL_CLASS}>Testimonial</label>
                        <textarea
                          id={`story-text-${story.id}`}
                          value={story.testimonial}
                          onChange={(e) => updateStory(story.id, { testimonial: e.target.value })}
                          className={TEXTAREA_CLASS}
                        />
                      </div>
                      <div className="flex flex-col gap-1.5 md:col-span-2">
                        <label htmlFor={`story-img-${story.id}`} className={LABEL_CLASS}>Optional Player Image URL</label>
                        <input
                          id={`story-img-${story.id}`}
                          type="text"
                          value={story.imageSrc ?? ""}
                          onChange={(e) =>
                            updateStory(story.id, { imageSrc: e.target.value || undefined })
                          }
                          placeholder="Leave empty for default avatar icon"
                          className={FIELD_CLASS}
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor={`story-alt-${story.id}`} className={LABEL_CLASS}>Image Alt Text</label>
                        <input
                          id={`story-alt-${story.id}`}
                          type="text"
                          value={story.imageAlt ?? ""}
                          onChange={(e) =>
                            updateStory(story.id, { imageAlt: e.target.value || undefined })
                          }
                          className={FIELD_CLASS}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* FAQ panel */}
        {activeTab === "faq" && (
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[length:var(--text-small)] text-muted-foreground">
                {content.faqItems.length} FAQ entr{content.faqItems.length === 1 ? "y" : "ies"} across {content.faqCategories.length} categories.
              </p>
              <button type="button" onClick={addFaqItem} className="btn-primary min-h-[44px] px-4">
                <Plus className="size-4 shrink-0" aria-hidden="true" />
                <span>Add Question</span>
              </button>
            </div>

            <div className="flex flex-col gap-4">
              {content.faqItems.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        aria-pressed={item.featured}
                        onClick={() => updateFaqItem(item.id, { featured: !item.featured })}
                        className={cn(
                          "inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius)] border px-3 text-[0.75rem] uppercase tracking-[0.05em]",
                          item.featured
                            ? "border-accent bg-accent text-accent-foreground"
                            : "border-foreground/20 text-muted-foreground",
                        )}
                      >
                        <Star className="size-3.5" aria-hidden="true" />
                        <span>{item.featured ? "Featured" : "Feature"}</span>
                      </button>
                      <button
                        type="button"
                        aria-pressed={item.isPlaceholder}
                        onClick={() => updateFaqItem(item.id, { isPlaceholder: !item.isPlaceholder })}
                        className={cn(
                          "min-h-[44px] rounded-[var(--radius)] border px-3 text-[0.75rem] uppercase tracking-[0.05em]",
                          item.isPlaceholder
                            ? "border-foreground/25 bg-background text-muted-foreground"
                            : "border-accent/50 bg-accent/15 text-accent",
                        )}
                      >
                        {item.isPlaceholder ? "Editable Note" : "Confirmed"}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFaqItem(item.id)}
                      aria-label={`Remove FAQ ${item.question || item.id}`}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius)] border border-destructive/40 px-3 text-[0.75rem] uppercase tracking-[0.05em] text-foreground transition-colors hover:bg-destructive/20"
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor={`faq-cat-${item.id}`} className={LABEL_CLASS}>Category</label>
                      <select
                        id={`faq-cat-${item.id}`}
                        value={item.category}
                        onChange={(e) =>
                          updateFaqItem(item.id, { category: e.target.value as FaqCategoryId })
                        }
                        className={FIELD_CLASS}
                      >
                        {content.faqCategories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex flex-col gap-1.5 md:col-span-2">
                      <label htmlFor={`faq-q-${item.id}`} className={LABEL_CLASS}>Question</label>
                      <input
                        id={`faq-q-${item.id}`}
                        type="text"
                        value={item.question}
                        onChange={(e) => updateFaqItem(item.id, { question: e.target.value })}
                        className={FIELD_CLASS}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5 md:col-span-3">
                      <label htmlFor={`faq-a-${item.id}`} className={LABEL_CLASS}>Answer</label>
                      <textarea
                        id={`faq-a-${item.id}`}
                        value={item.answer}
                        onChange={(e) => updateFaqItem(item.id, { answer: e.target.value })}
                        className={TEXTAREA_CLASS}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recruitment panel */}
        {activeTab === "recruitment" && (
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[length:var(--text-small)] text-muted-foreground">
                {content.allianceContacts.length} alliance contact{content.allianceContacts.length === 1 ? "" : "s"} configured.
              </p>
              <button type="button" onClick={addContact} className="btn-primary min-h-[44px] px-4">
                <Plus className="size-4 shrink-0" aria-hidden="true" />
                <span>Add Alliance</span>
              </button>
            </div>

            <div className="flex flex-col gap-4">
              {content.allianceContacts.map((contact) => (
                <div
                  key={contact.id}
                  className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        aria-pressed={contact.featured}
                        onClick={() => updateContact(contact.id, { featured: !contact.featured })}
                        className={cn(
                          "inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius)] border px-3 text-[0.75rem] uppercase tracking-[0.05em]",
                          contact.featured
                            ? "border-accent bg-accent text-accent-foreground"
                            : "border-foreground/20 text-muted-foreground",
                        )}
                      >
                        <Star className="size-3.5" aria-hidden="true" />
                        <span>{contact.featured ? "Featured" : "Feature"}</span>
                      </button>
                      <button
                        type="button"
                        aria-pressed={contact.isPlaceholder}
                        onClick={() => updateContact(contact.id, { isPlaceholder: !contact.isPlaceholder })}
                        className={cn(
                          "min-h-[44px] rounded-[var(--radius)] border px-3 text-[0.75rem] uppercase tracking-[0.05em]",
                          contact.isPlaceholder
                            ? "border-foreground/25 bg-background text-muted-foreground"
                            : "border-accent/50 bg-accent/15 text-accent",
                        )}
                      >
                        {contact.isPlaceholder ? "Placeholder" : "Live Contact"}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeContact(contact.id)}
                      aria-label={`Remove contact ${contact.allianceName || contact.id}`}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius)] border border-destructive/40 px-3 text-[0.75rem] uppercase tracking-[0.05em] text-foreground transition-colors hover:bg-destructive/20"
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor={`c-code-${contact.id}`} className={LABEL_CLASS}>Alliance Code</label>
                      <input
                        id={`c-code-${contact.id}`}
                        type="text"
                        value={contact.allianceCode}
                        onChange={(e) => updateContact(contact.id, { allianceCode: e.target.value })}
                        className={FIELD_CLASS}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor={`c-name-${contact.id}`} className={LABEL_CLASS}>Alliance Name</label>
                      <input
                        id={`c-name-${contact.id}`}
                        type="text"
                        value={contact.allianceName}
                        onChange={(e) => updateContact(contact.id, { allianceName: e.target.value })}
                        className={FIELD_CLASS}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor={`c-status-${contact.id}`} className={LABEL_CLASS}>Status</label>
                      <select
                        id={`c-status-${contact.id}`}
                        value={contact.status}
                        onChange={(e) =>
                          updateContact(contact.id, { status: e.target.value as RecruitmentStatus })
                        }
                        className={FIELD_CLASS}
                      >
                        {STATUS_OPTIONS.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor={`c-focus-${contact.id}`} className={LABEL_CLASS}>Focus Label</label>
                      <input
                        id={`c-focus-${contact.id}`}
                        type="text"
                        value={contact.focusLabel}
                        onChange={(e) => updateContact(contact.id, { focusLabel: e.target.value })}
                        className={FIELD_CLASS}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor={`c-label-${contact.id}`} className={LABEL_CLASS}>Contact Label</label>
                      <input
                        id={`c-label-${contact.id}`}
                        type="text"
                        value={contact.contactLabel}
                        onChange={(e) => updateContact(contact.id, { contactLabel: e.target.value })}
                        className={FIELD_CLASS}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor={`c-handle-${contact.id}`} className={LABEL_CLASS}>Contact Handle</label>
                      <input
                        id={`c-handle-${contact.id}`}
                        type="text"
                        value={contact.contactHandle}
                        onChange={(e) => updateContact(contact.id, { contactHandle: e.target.value })}
                        className={FIELD_CLASS}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5 md:col-span-3">
                      <label htmlFor={`c-href-${contact.id}`} className={LABEL_CLASS}>
                        Optional Contact Link (https://... or #migration-application)
                      </label>
                      <input
                        id={`c-href-${contact.id}`}
                        type="text"
                        value={contact.contactHref ?? ""}
                        onChange={(e) =>
                          updateContact(contact.id, { contactHref: e.target.value || undefined })
                        }
                        placeholder="Leave empty to let visitors copy the contact handle"
                        className={FIELD_CLASS}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5 md:col-span-3">
                      <label htmlFor={`c-notes-${contact.id}`} className={LABEL_CLASS}>Notes</label>
                      <textarea
                        id={`c-notes-${contact.id}`}
                        value={contact.notes}
                        onChange={(e) => updateContact(contact.id, { notes: e.target.value })}
                        className={TEXTAREA_CLASS}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
