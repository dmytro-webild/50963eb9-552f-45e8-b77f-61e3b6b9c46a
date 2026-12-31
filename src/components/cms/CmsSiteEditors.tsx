import { useState } from "react";
import { Eye, EyeOff, Plus, Star, Trash2 } from "lucide-react";
import { useProtocolContent } from "@/context/useProtocolContent";
import type { SectionVisibility } from "@/data/protocolContent";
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

const VISIBILITY_META: {
  key: keyof SectionVisibility;
  label: string;
  description: string;
}[] = [
  { key: "hero", label: "Hero Section", description: "Opening video/photo hero with headline, CTAs, and stats." },
  { key: "statement", label: "Statement Quote", description: "Highlighted mission statement with dual background photos." },
  { key: "planSteps", label: "Plan Your Move Steps", description: "5-row editorial showcase guiding visitors into State 778." },
  { key: "conversionJourney", label: "Conversion Journey Strip", description: "Compact 5-step anchor navigation strip." },
  { key: "communityShowcase", label: "Community Showcase", description: "Panoramic visual and community pillars." },
  { key: "alliancesGallery", label: "Alliances Gallery", description: "Radial visual showcase of State 778 alliances." },
  { key: "tierReference", label: "Migration Tier Reference", description: "3-column tier summary and editable checklists." },
  { key: "migrationCenter", label: "Migration Intelligence Center", description: "S1–S2 tier estimator calculator and intake application form." },
  { key: "playerStories", label: "What Our Players Say", description: "Player testimonials with alliance badges and approval states." },
  { key: "metricsOverview", label: "Historical Snapshot Metrics", description: "Animated odometer figures for alliances and top power." },
  { key: "stateMigrationGuide", label: "State Migration Guide", description: "Phases, deadlines, checklist, post-arrival effects, FAQ, and S1–S2 historical tier table." },
  { key: "faqGuide", label: "FAQ & Migration Guide", description: "Categorized interactive migration FAQ accordion." },
  { key: "recruitmentDirectory", label: "Alliances & Global Power", description: "Filterable ranked list of State 778 alliances including global power." },
  { key: "contactCard", label: "Contact Inquiry Card", description: "Closing ghost-word contact form section." },
];

type NotifyFn = (kind: "ok" | "err", text: string) => void;

export function VisibilityEditor({ onNotify }: { onNotify: NotifyFn }) {
  const { content, updateSectionVisibility, resetSection } = useProtocolContent();
  const visibleCount = Object.values(content.sectionVisibility).filter(Boolean).length;

  const setAll = (val: boolean) => {
    const patch: Partial<SectionVisibility> = {};
    VISIBILITY_META.forEach((item) => {
      patch[item.key] = val;
    });
    updateSectionVisibility(patch);
    onNotify("ok", val ? "All sections set to visible." : "All sections hidden.");
  };

  return (
    <div className="flex flex-col gap-5">
      <CmsSectionHeader
        eyebrow="Page Layout"
        title="Section Visibility"
        description={`${visibleCount} of ${VISIBILITY_META.length} homepage sections are currently shown. Toggle any section on or off without losing its content.`}
        onReset={() => {
          resetSection("sectionVisibility");
          onNotify("ok", "Restored default section visibility.");
        }}
        actions={
          <>
            <button
              type="button"
              onClick={() => setAll(true)}
              className="btn-secondary min-h-[40px] px-3 text-[0.72rem]"
            >
              <Eye className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Show All</span>
            </button>
            <button
              type="button"
              onClick={() => setAll(false)}
              className="btn-secondary min-h-[40px] px-3 text-[0.72rem]"
            >
              <EyeOff className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Hide All</span>
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {VISIBILITY_META.map((item) => {
          const enabled = content.sectionVisibility[item.key];
          return (
            <div
              key={item.key}
              className={cn(
                "flex items-start justify-between gap-4 rounded-[var(--radius-card)] border p-4 transition-colors",
                enabled
                  ? "border-foreground/15 bg-muted/35"
                  : "border-dashed border-foreground/20 bg-background/40 opacity-75",
              )}
            >
              <div className="min-w-0">
                <h3 className="font-[family-name:var(--font-heading)] text-[1.08rem] uppercase leading-[1.15] text-foreground">
                  {item.label}
                </h3>
                <p className="mt-1 text-[0.76rem] leading-[1.45] text-muted-foreground">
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
                  "min-h-[38px] min-w-[74px] shrink-0 rounded-[var(--radius)] border px-3 text-[0.7rem] font-bold uppercase tracking-[0.05em] transition-colors",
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
    </div>
  );
}

export function SiteSettingsEditor({ onNotify }: { onNotify: NotifyFn }) {
  const { content, updateSection, resetSection } = useProtocolContent();
  const s = content.siteSettings;
  const patch = (next: Partial<typeof s>) => updateSection("siteSettings", { ...s, ...next });

  return (
    <div className="flex flex-col gap-5">
      <CmsSectionHeader
        eyebrow="Global Settings"
        title="Site, Branding & Navigation"
        description="Manage the shared brand name, logo, navbar call-to-action, social invite links, and footer attribution across all pages."
        onReset={() => {
          resetSection("siteSettings");
          onNotify("ok", "Restored default site settings.");
        }}
      />

      <div className="grid grid-cols-1 gap-4 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-5 md:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="site-brand" className={LABEL_CLASS}>Brand Name</label>
          <input
            id="site-brand"
            type="text"
            value={s.brand}
            onChange={(e) => patch({ brand: e.target.value })}
            className={FIELD_CLASS}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="site-logo" className={LABEL_CLASS}>Logo Image URL</label>
          <input
            id="site-logo"
            type="text"
            value={s.logoSrc}
            onChange={(e) => patch({ logoSrc: e.target.value })}
            className={FIELD_CLASS}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="site-cta-text" className={LABEL_CLASS}>Navbar CTA Text</label>
          <input
            id="site-cta-text"
            type="text"
            value={s.navCtaText}
            onChange={(e) => patch({ navCtaText: e.target.value })}
            className={FIELD_CLASS}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="site-cta-href" className={LABEL_CLASS}>Navbar CTA Link</label>
          <input
            id="site-cta-href"
            type="text"
            value={s.navCtaHref}
            onChange={(e) => patch({ navCtaHref: e.target.value })}
            placeholder="#gallery"
            className={FIELD_CLASS}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="site-discord" className={LABEL_CLASS}>Discord URL</label>
          <input
            id="site-discord"
            type="text"
            value={s.discordHref}
            onChange={(e) => patch({ discordHref: e.target.value })}
            placeholder="https://discord.gg/..."
            className={FIELD_CLASS}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="site-youtube" className={LABEL_CLASS}>YouTube URL</label>
          <input
            id="site-youtube"
            type="text"
            value={s.youtubeHref}
            onChange={(e) => patch({ youtubeHref: e.target.value })}
            placeholder="https://youtube.com/..."
            className={FIELD_CLASS}
          />
        </div>
        <div className="flex flex-col gap-1.5 md:col-span-2">
          <label htmlFor="site-credit" className={LABEL_CLASS}>Footer Credit / Disclaimer</label>
          <textarea
            id="site-credit"
            value={s.footerCredit}
            onChange={(e) => patch({ footerCredit: e.target.value })}
            className={TEXTAREA_CLASS}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="site-terms" className={LABEL_CLASS}>Terms and Conditions Link</label>
          <input
            id="site-terms"
            type="text"
            value={s.termsHref}
            onChange={(e) => patch({ termsHref: e.target.value })}
            placeholder="/terms"
            className={FIELD_CLASS}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="site-privacy" className={LABEL_CLASS}>Privacy Policy Link</label>
          <input
            id="site-privacy"
            type="text"
            value={s.privacyHref}
            onChange={(e) => patch({ privacyHref: e.target.value })}
            placeholder="/privacy"
            className={FIELD_CLASS}
          />
        </div>
      </div>
    </div>
  );
}

export function HeroEditor({ onNotify }: { onNotify: NotifyFn }) {
  const { content, updateSection, resetSection } = useProtocolContent();
  const h = content.hero;
  const patch = (next: Partial<typeof h>) => updateSection("hero", { ...h, ...next });

  return (
    <div className="flex flex-col gap-5">
      <CmsSectionHeader
        eyebrow="Homepage Section"
        title="Hero Section"
        description="Edit the opening headline, intro copy, background video/poster media, CTA buttons, and key headline stats."
        onReset={() => {
          resetSection("hero");
          onNotify("ok", "Restored default hero content.");
        }}
      />

      {/* Live mini preview */}
      <div className="relative overflow-hidden rounded-[var(--radius-card)] border border-accent/35 bg-background p-6">
        {h.imageSrc && (
          <img
            src={h.imageSrc}
            alt={h.imageAlt || h.title}
            className="pointer-events-none absolute inset-0 size-full object-cover opacity-25"
          />
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/40" />
        <div className="relative flex flex-col gap-3">
          <span className="text-[0.65rem] font-bold uppercase tracking-[0.1em] text-accent">
            Live Preview
          </span>
          <h3 className="font-[family-name:var(--font-heading)] text-[clamp(1.8rem,4vw,2.6rem)] uppercase leading-[0.98] text-foreground">
            {h.title || "Untitled Hero"}
          </h3>
          <p className="max-w-[52ch] text-[0.86rem] leading-[1.5] text-foreground/85">
            {h.description}
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <span className="rounded-[var(--radius)] bg-accent px-3.5 py-1.5 text-[0.72rem] font-bold uppercase tracking-[0.04em] text-accent-foreground">
              {h.primaryButtonText}
            </span>
            <span className="rounded-[var(--radius)] border border-foreground/25 px-3.5 py-1.5 text-[0.72rem] uppercase tracking-[0.04em] text-foreground">
              {h.secondaryButtonText}
            </span>
          </div>
          <div className="mt-2 flex flex-wrap gap-6 border-t border-foreground/15 pt-3">
            {h.stats.map((st) => (
              <div key={st.id}>
                <p className="font-[family-name:var(--font-heading)] text-[1.4rem] leading-none text-foreground">
                  {st.value}
                </p>
                <p className="mt-0.5 text-[0.68rem] uppercase tracking-[0.06em] text-muted-foreground">
                  {st.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-5 md:grid-cols-2">
        <div className="flex flex-col gap-1.5 md:col-span-2">
          <label htmlFor="hero-title" className={LABEL_CLASS}>Headline</label>
          <input
            id="hero-title"
            type="text"
            value={h.title}
            onChange={(e) => patch({ title: e.target.value })}
            className={FIELD_CLASS}
          />
        </div>
        <div className="flex flex-col gap-1.5 md:col-span-2">
          <label htmlFor="hero-desc" className={LABEL_CLASS}>Description</label>
          <textarea
            id="hero-desc"
            value={h.description}
            onChange={(e) => patch({ description: e.target.value })}
            className={TEXTAREA_CLASS}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="hero-p-text" className={LABEL_CLASS}>Primary Button Text</label>
          <input
            id="hero-p-text"
            type="text"
            value={h.primaryButtonText}
            onChange={(e) => patch({ primaryButtonText: e.target.value })}
            className={FIELD_CLASS}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="hero-p-href" className={LABEL_CLASS}>Primary Button Link</label>
          <input
            id="hero-p-href"
            type="text"
            value={h.primaryButtonHref}
            onChange={(e) => patch({ primaryButtonHref: e.target.value })}
            className={FIELD_CLASS}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="hero-s-text" className={LABEL_CLASS}>Secondary Button Text</label>
          <input
            id="hero-s-text"
            type="text"
            value={h.secondaryButtonText}
            onChange={(e) => patch({ secondaryButtonText: e.target.value })}
            className={FIELD_CLASS}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="hero-s-href" className={LABEL_CLASS}>Secondary Button Link</label>
          <input
            id="hero-s-href"
            type="text"
            value={h.secondaryButtonHref}
            onChange={(e) => patch({ secondaryButtonHref: e.target.value })}
            className={FIELD_CLASS}
          />
        </div>
        <div className="flex flex-col gap-1.5 md:col-span-2">
          <label htmlFor="hero-video" className={LABEL_CLASS}>Background Video URL (MP4)</label>
          <input
            id="hero-video"
            type="text"
            value={h.videoSrc}
            onChange={(e) => patch({ videoSrc: e.target.value })}
            className={FIELD_CLASS}
          />
        </div>
        <div className="md:col-span-2">
          <CmsImageField
            idPrefix="hero-img"
            label="Hero Poster / Fallback Image"
            src={h.imageSrc}
            alt={h.imageAlt}
            onChangeSrc={(imageSrc) => patch({ imageSrc })}
            onChangeAlt={(imageAlt) => patch({ imageAlt })}
            onNotify={onNotify}
          />
        </div>
      </div>

      {/* Stats */}
      <div className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className={LABEL_CLASS}>Hero Stats ({h.stats.length})</span>
          <button
            type="button"
            onClick={() =>
              patch({ stats: [...h.stats, { id: makeId("hstat"), value: "0", label: "New Stat" }] })
            }
            className="btn-secondary min-h-[36px] px-3 text-[0.7rem]"
          >
            <Plus className="size-3.5 shrink-0" aria-hidden="true" />
            <span>Add Stat</span>
          </button>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {h.stats.map((st, idx) => (
            <div key={st.id} className="flex flex-col gap-2 rounded-[var(--radius)] border border-foreground/12 bg-background/60 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[0.66rem] uppercase tracking-[0.06em] text-muted-foreground">
                  Stat #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => patch({ stats: h.stats.filter((item) => item.id !== st.id) })}
                  aria-label="Remove stat"
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                </button>
              </div>
              <input
                type="text"
                value={st.value}
                onChange={(e) =>
                  patch({
                    stats: h.stats.map((item) =>
                      item.id === st.id ? { ...item, value: e.target.value } : item,
                    ),
                  })
                }
                placeholder="Value"
                className={cn(FIELD_CLASS, "min-h-[38px]")}
              />
              <input
                type="text"
                value={st.label}
                onChange={(e) =>
                  patch({
                    stats: h.stats.map((item) =>
                      item.id === st.id ? { ...item, label: e.target.value } : item,
                    ),
                  })
                }
                placeholder="Label"
                className={cn(FIELD_CLASS, "min-h-[38px]")}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function StatementEditor({ onNotify }: { onNotify: NotifyFn }) {
  const { content, updateSection, resetSection } = useProtocolContent();
  const st = content.statement;
  const patch = (next: Partial<typeof st>) => updateSection("statement", { ...st, ...next });

  return (
    <div className="flex flex-col gap-5">
      <CmsSectionHeader
        eyebrow="Homepage Section"
        title="Statement Quote"
        description="Build the statement headline piece by piece with highlighted accent segments, author line, and supporting imagery."
        onReset={() => {
          resetSection("statement");
          onNotify("ok", "Restored default statement section.");
        }}
      />

      {/* Live Preview */}
      <div className="rounded-[var(--radius-card)] border border-accent/30 bg-muted/40 p-6">
        <p className="mb-2 text-[0.65rem] font-bold uppercase tracking-[0.1em] text-accent">
          Live Preview
        </p>
        <p className="font-[family-name:var(--font-heading)] text-[clamp(1.25rem,2.4vw,1.7rem)] uppercase leading-[1.2] text-foreground">
          {st.parts.map((part) => (
            <span
              key={part.id}
              className={cn(part.highlight ? "text-accent" : "text-foreground/90")}
            >
              {part.text}{" "}
            </span>
          ))}
        </p>
        <p className="mt-3 text-[0.76rem] uppercase tracking-[0.06em] text-muted-foreground">
          <span className="font-bold text-foreground">{st.authorName}</span> · {st.authorRole}
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-5">
        <div className="flex items-center justify-between gap-2">
          <span className={LABEL_CLASS}>Quote Segments</span>
          <button
            type="button"
            onClick={() =>
              patch({
                parts: [...st.parts, { id: makeId("stmt"), text: "new phrase", highlight: false }],
              })
            }
            className="btn-secondary min-h-[36px] px-3 text-[0.7rem]"
          >
            <Plus className="size-3.5 shrink-0" aria-hidden="true" />
            <span>Add Segment</span>
          </button>
        </div>

        {st.parts.map((part, idx) => (
          <div key={part.id} className="flex flex-col gap-2 rounded-[var(--radius)] border border-foreground/12 bg-background/60 p-3 sm:flex-row sm:items-center">
            <input
              type="text"
              value={part.text}
              onChange={(e) =>
                patch({
                  parts: st.parts.map((p) => (p.id === part.id ? { ...p, text: e.target.value } : p)),
                })
              }
              aria-label={`Statement segment ${idx + 1}`}
              className={cn(FIELD_CLASS, "flex-1")}
            />
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                aria-pressed={part.highlight}
                onClick={() =>
                  patch({
                    parts: st.parts.map((p) =>
                      p.id === part.id ? { ...p, highlight: !p.highlight } : p,
                    ),
                  })
                }
                className={cn(
                  "min-h-[40px] rounded-[var(--radius)] border px-3 text-[0.68rem] font-bold uppercase tracking-[0.06em]",
                  part.highlight
                    ? "border-accent bg-accent text-accent-foreground"
                    : "border-foreground/20 text-muted-foreground",
                )}
              >
                {part.highlight ? "Highlighted" : "Normal"}
              </button>
              <button
                type="button"
                disabled={st.parts.length <= 1}
                onClick={() => patch({ parts: st.parts.filter((p) => p.id !== part.id) })}
                aria-label="Remove segment"
                className="flex size-10 items-center justify-center rounded-[var(--radius)] border border-foreground/15 text-muted-foreground hover:text-destructive disabled:opacity-30"
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        ))}

        <div className="grid grid-cols-1 gap-3 pt-2 md:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="stmt-author" className={LABEL_CLASS}>Author Name</label>
            <input
              id="stmt-author"
              type="text"
              value={st.authorName}
              onChange={(e) => patch({ authorName: e.target.value })}
              className={FIELD_CLASS}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="stmt-role" className={LABEL_CLASS}>Author Role</label>
            <input
              id="stmt-role"
              type="text"
              value={st.authorRole}
              onChange={(e) => patch({ authorRole: e.target.value })}
              className={FIELD_CLASS}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-5">
        <span className={LABEL_CLASS}>Supporting Photos</span>
        {st.photos.map((photo, idx) => (
          <CmsImageField
            key={photo.id}
            idPrefix={`stmt-photo-${photo.id}`}
            label={`Photo #${idx + 1}`}
            src={photo.imageSrc}
            alt={photo.imageAlt}
            allowRemove={st.photos.length > 1}
            onChangeSrc={(imageSrc) =>
              patch({
                photos: st.photos.map((p) => (p.id === photo.id ? { ...p, imageSrc } : p)),
              })
            }
            onChangeAlt={(imageAlt) =>
              patch({
                photos: st.photos.map((p) => (p.id === photo.id ? { ...p, imageAlt } : p)),
              })
            }
            onNotify={onNotify}
          />
        ))}
      </div>
    </div>
  );
}

export function PlanStepsEditor({ onNotify }: { onNotify: NotifyFn }) {
  const { content, updateSection, resetSection } = useProtocolContent();
  const data = content.planSteps;
  const [openId, setOpenId] = useState<string | null>(data.items[0]?.id ?? null);
  const patch = (next: Partial<typeof data>) => updateSection("planSteps", { ...data, ...next });

  return (
    <div className="flex flex-col gap-5">
      <CmsSectionHeader
        eyebrow="Homepage Section"
        title="Plan Your Move Steps"
        description="Edit, reorder, add, or remove the ride-along steps guiding visitors from discovery to application."
        onReset={() => {
          resetSection("planSteps");
          onNotify("ok", "Restored default plan steps.");
        }}
        actions={
          <button
            type="button"
            onClick={() => {
              const id = makeId("plan");
              const nextNum = String(data.items.length + 1).padStart(2, "0");
              patch({
                items: [
                  ...data.items,
                  {
                    id,
                    title: "New Step",
                    description: "",
                    meta: `Step ${nextNum}`,
                    href: "#contact",
                    imageSrc: "",
                    imageAlt: "",
                  },
                ],
              });
              setOpenId(id);
            }}
            className="btn-primary min-h-[40px] px-4 text-[0.74rem]"
          >
            <Plus className="size-4 shrink-0" aria-hidden="true" />
            <span>Add Step</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-5 md:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="plan-title" className={LABEL_CLASS}>Section Title</label>
          <input
            id="plan-title"
            type="text"
            value={data.title}
            onChange={(e) => patch({ title: e.target.value })}
            className={FIELD_CLASS}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="plan-view" className={LABEL_CLASS}>Button Label</label>
          <input
            id="plan-view"
            type="text"
            value={data.viewText}
            onChange={(e) => patch({ viewText: e.target.value })}
            className={FIELD_CLASS}
          />
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {data.items.map((item, idx) => (
          <CmsCard
            key={item.id}
            title={`${item.meta} · ${item.title}`}
            subtitle={item.description}
            expanded={openId === item.id}
            onToggleExpand={() => setOpenId(openId === item.id ? null : item.id)}
            canMoveUp={idx > 0}
            canMoveDown={idx < data.items.length - 1}
            onMoveUp={() => patch({ items: moveItem(data.items, idx, idx - 1) })}
            onMoveDown={() => patch({ items: moveItem(data.items, idx, idx + 1) })}
            onDuplicate={() => {
              const copy = { ...item, id: makeId("plan"), title: `${item.title} (Copy)` };
              patch({ items: [...data.items.slice(0, idx + 1), copy, ...data.items.slice(idx + 1)] });
              setOpenId(copy.id);
            }}
            onDelete={
              data.items.length > 1
                ? () => patch({ items: data.items.filter((s) => s.id !== item.id) })
                : undefined
            }
          >
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor={`ps-meta-${item.id}`} className={LABEL_CLASS}>Step Label</label>
                <input
                  id={`ps-meta-${item.id}`}
                  type="text"
                  value={item.meta}
                  onChange={(e) =>
                    patch({ items: data.items.map((s) => (s.id === item.id ? { ...s, meta: e.target.value } : s)) })
                  }
                  className={FIELD_CLASS}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor={`ps-title-${item.id}`} className={LABEL_CLASS}>Title</label>
                <input
                  id={`ps-title-${item.id}`}
                  type="text"
                  value={item.title}
                  onChange={(e) =>
                    patch({ items: data.items.map((s) => (s.id === item.id ? { ...s, title: e.target.value } : s)) })
                  }
                  className={FIELD_CLASS}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor={`ps-href-${item.id}`} className={LABEL_CLASS}>Link Target</label>
                <input
                  id={`ps-href-${item.id}`}
                  type="text"
                  value={item.href}
                  onChange={(e) =>
                    patch({ items: data.items.map((s) => (s.id === item.id ? { ...s, href: e.target.value } : s)) })
                  }
                  className={FIELD_CLASS}
                />
              </div>
              <div className="flex flex-col gap-1.5 md:col-span-3">
                <label htmlFor={`ps-desc-${item.id}`} className={LABEL_CLASS}>Description</label>
                <textarea
                  id={`ps-desc-${item.id}`}
                  value={item.description}
                  onChange={(e) =>
                    patch({
                      items: data.items.map((s) =>
                        s.id === item.id ? { ...s, description: e.target.value } : s,
                      ),
                    })
                  }
                  className={TEXTAREA_CLASS}
                />
              </div>
            </div>
            <CmsImageField
              idPrefix={`ps-img-${item.id}`}
              label="Step Visual"
              src={item.imageSrc}
              alt={item.imageAlt}
              onChangeSrc={(imageSrc) =>
                patch({ items: data.items.map((s) => (s.id === item.id ? { ...s, imageSrc } : s)) })
              }
              onChangeAlt={(imageAlt) =>
                patch({ items: data.items.map((s) => (s.id === item.id ? { ...s, imageAlt } : s)) })
              }
              onNotify={onNotify}
            />
          </CmsCard>
        ))}
      </div>
    </div>
  );
}

export function JourneyStepsEditor({ onNotify }: { onNotify: NotifyFn }) {
  const { content, setJourneySteps, resetSection } = useProtocolContent();
  const steps = content.journeySteps;
  const [openId, setOpenId] = useState<string | null>(steps[0]?.id ?? null);

  return (
    <div className="flex flex-col gap-5">
      <CmsSectionHeader
        eyebrow="Homepage Section"
        title="Conversion Journey Strip"
        description="Customize the step-by-step anchor navigation strip guiding players across the page."
        onReset={() => {
          resetSection("journeySteps");
          onNotify("ok", "Restored default journey strip.");
        }}
        actions={
          <button
            type="button"
            onClick={() => {
              const id = makeId("jstep");
              setJourneySteps([
                ...steps,
                {
                  id,
                  stepNumber: String(steps.length + 1).padStart(2, "0"),
                  label: "NEXT",
                  ctaText: "Explore Section",
                  description: "",
                  href: "#contact",
                },
              ]);
              setOpenId(id);
            }}
            className="btn-primary min-h-[40px] px-4 text-[0.74rem]"
          >
            <Plus className="size-4 shrink-0" aria-hidden="true" />
            <span>Add Step</span>
          </button>
        }
      />

      <div className="flex flex-col gap-3">
        {steps.map((step, idx) => (
          <CmsCard
            key={step.id}
            title={`${step.stepNumber} · ${step.label}`}
            subtitle={`${step.ctaText} → ${step.href}`}
            expanded={openId === step.id}
            onToggleExpand={() => setOpenId(openId === step.id ? null : step.id)}
            canMoveUp={idx > 0}
            canMoveDown={idx < steps.length - 1}
            onMoveUp={() => setJourneySteps(moveItem(steps, idx, idx - 1))}
            onMoveDown={() => setJourneySteps(moveItem(steps, idx, idx + 1))}
            onDelete={
              steps.length > 1
                ? () => setJourneySteps(steps.filter((s) => s.id !== step.id))
                : undefined
            }
          >
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor={`j-num-${step.id}`} className={LABEL_CLASS}>Step Number</label>
                <input
                  id={`j-num-${step.id}`}
                  type="text"
                  value={step.stepNumber}
                  onChange={(e) =>
                    setJourneySteps(
                      steps.map((s) => (s.id === step.id ? { ...s, stepNumber: e.target.value } : s)),
                    )
                  }
                  className={FIELD_CLASS}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor={`j-lbl-${step.id}`} className={LABEL_CLASS}>Short Label</label>
                <input
                  id={`j-lbl-${step.id}`}
                  type="text"
                  value={step.label}
                  onChange={(e) =>
                    setJourneySteps(
                      steps.map((s) => (s.id === step.id ? { ...s, label: e.target.value } : s)),
                    )
                  }
                  className={FIELD_CLASS}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor={`j-href-${step.id}`} className={LABEL_CLASS}>Target Link</label>
                <input
                  id={`j-href-${step.id}`}
                  type="text"
                  value={step.href}
                  onChange={(e) =>
                    setJourneySteps(
                      steps.map((s) => (s.id === step.id ? { ...s, href: e.target.value } : s)),
                    )
                  }
                  className={FIELD_CLASS}
                />
              </div>
              <div className="flex flex-col gap-1.5 md:col-span-2">
                <label htmlFor={`j-cta-${step.id}`} className={LABEL_CLASS}>CTA Text</label>
                <input
                  id={`j-cta-${step.id}`}
                  type="text"
                  value={step.ctaText}
                  onChange={(e) =>
                    setJourneySteps(
                      steps.map((s) => (s.id === step.id ? { ...s, ctaText: e.target.value } : s)),
                    )
                  }
                  className={FIELD_CLASS}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor={`j-desc-${step.id}`} className={LABEL_CLASS}>Short Description</label>
                <input
                  id={`j-desc-${step.id}`}
                  type="text"
                  value={step.description}
                  onChange={(e) =>
                    setJourneySteps(
                      steps.map((s) => (s.id === step.id ? { ...s, description: e.target.value } : s)),
                    )
                  }
                  className={FIELD_CLASS}
                />
              </div>
            </div>
          </CmsCard>
        ))}
      </div>
    </div>
  );
}

export function GalleryEditor({ onNotify }: { onNotify: NotifyFn }) {
  const { content, updateSection, resetSection } = useProtocolContent();
  const data = content.alliancesGallery;
  const [openId, setOpenId] = useState<string | null>(data.items[0]?.id ?? null);
  const patch = (next: Partial<typeof data>) => updateSection("alliancesGallery", { ...data, ...next });

  return (
    <div className="flex flex-col gap-5">
      <CmsSectionHeader
        eyebrow="Homepage Section"
        title="Alliances Gallery"
        description={`${data.items.length} visual cards displayed in the radial alliances gallery. Upload custom alliance banners, reorder slides, or update alt descriptions.`}
        onReset={() => {
          resetSection("alliancesGallery");
          onNotify("ok", "Restored default gallery items.");
        }}
        actions={
          <button
            type="button"
            onClick={() => {
              const id = makeId("gal");
              patch({
                items: [
                  ...data.items,
                  {
                    id,
                    name: `Alliance ${String(data.items.length + 1).padStart(2, "0")}`,
                    imageSrc: "",
                    imageAlt: "",
                  },
                ],
              });
              setOpenId(id);
            }}
            className="btn-primary min-h-[40px] px-4 text-[0.74rem]"
          >
            <Plus className="size-4 shrink-0" aria-hidden="true" />
            <span>Add Slide</span>
          </button>
        }
      />

      <div className="rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-5">
        <label htmlFor="gal-title" className={LABEL_CLASS}>Gallery Section Title</label>
        <input
          id="gal-title"
          type="text"
          value={data.title}
          onChange={(e) => patch({ title: e.target.value })}
          className={cn(FIELD_CLASS, "mt-1.5 max-w-md")}
        />
      </div>

      {data.items.length === 0 ? (
        <CmsEmptyState title="No Gallery Slides" description="Click Add Slide to create an alliance visual." />
      ) : (
        <div className="flex flex-col gap-3">
          {data.items.map((item, idx) => (
            <CmsCard
              key={item.id}
              title={item.name?.trim() || `Slide ${idx + 1}`}
              subtitle={item.imageAlt || "No alt text yet"}
              leading={
                <div className="size-10 overflow-hidden rounded-[var(--radius)] border border-foreground/15 bg-background">
                  {item.imageSrc && (
                    <img src={item.imageSrc} alt={item.imageAlt || ""} className="size-full object-cover" />
                  )}
                </div>
              }
              expanded={openId === item.id}
              onToggleExpand={() => setOpenId(openId === item.id ? null : item.id)}
              canMoveUp={idx > 0}
              canMoveDown={idx < data.items.length - 1}
              onMoveUp={() => patch({ items: moveItem(data.items, idx, idx - 1) })}
              onMoveDown={() => patch({ items: moveItem(data.items, idx, idx + 1) })}
              onDuplicate={() => {
                const copy = { ...item, id: makeId("gal"), name: `${item.name ?? "Slide"} (Copy)` };
                patch({ items: [...data.items.slice(0, idx + 1), copy, ...data.items.slice(idx + 1)] });
                setOpenId(copy.id);
              }}
              onDelete={() => patch({ items: data.items.filter((g) => g.id !== item.id) })}
            >
              <div className="flex flex-col gap-1.5">
                <label htmlFor={`g-name-${item.id}`} className={LABEL_CLASS}>Internal Label / Alliance Name</label>
                <input
                  id={`g-name-${item.id}`}
                  type="text"
                  value={item.name ?? ""}
                  onChange={(e) =>
                    patch({ items: data.items.map((g) => (g.id === item.id ? { ...g, name: e.target.value } : g)) })
                  }
                  className={cn(FIELD_CLASS, "max-w-sm")}
                />
              </div>
              <CmsImageField
                idPrefix={`g-img-${item.id}`}
                label="Slide Image"
                src={item.imageSrc}
                alt={item.imageAlt}
                maxDimension={960}
                onChangeSrc={(imageSrc) =>
                  patch({ items: data.items.map((g) => (g.id === item.id ? { ...g, imageSrc } : g)) })
                }
                onChangeAlt={(imageAlt) =>
                  patch({ items: data.items.map((g) => (g.id === item.id ? { ...g, imageAlt } : g)) })
                }
                onNotify={onNotify}
              />
            </CmsCard>
          ))}
        </div>
      )}
    </div>
  );
}

export function TierReferenceEditor({ onNotify }: { onNotify: NotifyFn }) {
  const { content, updateSection, resetSection } = useProtocolContent();
  const data = content.tierReference;
  const [openId, setOpenId] = useState<string | null>(data.items[0]?.id ?? null);
  const patch = (next: Partial<typeof data>) => updateSection("tierReference", { ...data, ...next });

  return (
    <div className="flex flex-col gap-5">
      <CmsSectionHeader
        eyebrow="Homepage Section"
        title="Migration Tier Reference"
        description="Configure tier names, badges, checklist points, featured highlight, and action links."
        onReset={() => {
          resetSection("tierReference");
          onNotify("ok", "Restored default tier reference cards.");
        }}
        actions={
          <button
            type="button"
            onClick={() => {
              const id = makeId("tier");
              patch({
                items: [
                  ...data.items,
                  {
                    id,
                    name: "New Tier",
                    price: `Tier ${data.items.length + 1}`,
                    period: "Editable",
                    description: "",
                    features: ["Checklist item"],
                    ctaText: "View alliances",
                    ctaHref: "#gallery",
                    featured: false,
                  },
                ],
              });
              setOpenId(id);
            }}
            className="btn-primary min-h-[40px] px-4 text-[0.74rem]"
          >
            <Plus className="size-4 shrink-0" aria-hidden="true" />
            <span>Add Tier</span>
          </button>
        }
      />

      <div className="rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-5">
        <label htmlFor="tier-sec-title" className={LABEL_CLASS}>Section Heading</label>
        <input
          id="tier-sec-title"
          type="text"
          value={data.title}
          onChange={(e) => patch({ title: e.target.value })}
          className={cn(FIELD_CLASS, "mt-1.5 max-w-md")}
        />
      </div>

      <div className="flex flex-col gap-3">
        {data.items.map((tier, idx) => (
          <CmsCard
            key={tier.id}
            title={`${tier.price} · ${tier.name}`}
            subtitle={tier.description}
            tone={tier.featured ? "accent" : "default"}
            badges={
              tier.featured ? (
                <span className="rounded-full border border-accent/45 bg-accent/15 px-2 py-0.5 text-[0.62rem] font-bold uppercase tracking-[0.06em] text-accent">
                  Featured
                </span>
              ) : undefined
            }
            expanded={openId === tier.id}
            onToggleExpand={() => setOpenId(openId === tier.id ? null : tier.id)}
            canMoveUp={idx > 0}
            canMoveDown={idx < data.items.length - 1}
            onMoveUp={() => patch({ items: moveItem(data.items, idx, idx - 1) })}
            onMoveDown={() => patch({ items: moveItem(data.items, idx, idx + 1) })}
            onDuplicate={() => {
              const copy = { ...tier, id: makeId("tier"), name: `${tier.name} (Copy)` };
              patch({ items: [...data.items.slice(0, idx + 1), copy, ...data.items.slice(idx + 1)] });
              setOpenId(copy.id);
            }}
            onDelete={
              data.items.length > 1
                ? () => patch({ items: data.items.filter((t) => t.id !== tier.id) })
                : undefined
            }
          >
            <div className="flex justify-end">
              <button
                type="button"
                aria-pressed={tier.featured}
                onClick={() =>
                  patch({
                    items: data.items.map((t) =>
                      t.id === tier.id ? { ...t, featured: !t.featured } : t,
                    ),
                  })
                }
                className={cn(
                  "inline-flex min-h-[38px] items-center gap-1.5 rounded-[var(--radius)] border px-3 text-[0.72rem] font-bold uppercase tracking-[0.05em]",
                  tier.featured
                    ? "border-accent bg-accent text-accent-foreground"
                    : "border-foreground/20 text-muted-foreground",
                )}
              >
                <Star className="size-3.5" aria-hidden="true" />
                <span>{tier.featured ? "Featured Tier" : "Mark Featured"}</span>
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor={`t-name-${tier.id}`} className={LABEL_CLASS}>Tier Name</label>
                <input
                  id={`t-name-${tier.id}`}
                  type="text"
                  value={tier.name}
                  onChange={(e) =>
                    patch({ items: data.items.map((t) => (t.id === tier.id ? { ...t, name: e.target.value } : t)) })
                  }
                  className={FIELD_CLASS}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor={`t-price-${tier.id}`} className={LABEL_CLASS}>Display Code / Label</label>
                <input
                  id={`t-price-${tier.id}`}
                  type="text"
                  value={tier.price}
                  onChange={(e) =>
                    patch({ items: data.items.map((t) => (t.id === tier.id ? { ...t, price: e.target.value } : t)) })
                  }
                  className={FIELD_CLASS}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor={`t-period-${tier.id}`} className={LABEL_CLASS}>Status / Tag</label>
                <input
                  id={`t-period-${tier.id}`}
                  type="text"
                  value={tier.period}
                  onChange={(e) =>
                    patch({ items: data.items.map((t) => (t.id === tier.id ? { ...t, period: e.target.value } : t)) })
                  }
                  className={FIELD_CLASS}
                />
              </div>
              <div className="flex flex-col gap-1.5 md:col-span-3">
                <label htmlFor={`t-desc-${tier.id}`} className={LABEL_CLASS}>Description</label>
                <textarea
                  id={`t-desc-${tier.id}`}
                  value={tier.description}
                  onChange={(e) =>
                    patch({
                      items: data.items.map((t) =>
                        t.id === tier.id ? { ...t, description: e.target.value } : t,
                      ),
                    })
                  }
                  className={TEXTAREA_CLASS}
                />
              </div>
              <div className="flex flex-col gap-1.5 md:col-span-3">
                <label htmlFor={`t-feat-${tier.id}`} className={LABEL_CLASS}>
                  Checklist Items (one per line)
                </label>
                <textarea
                  id={`t-feat-${tier.id}`}
                  value={tier.features.join("\n")}
                  onChange={(e) =>
                    patch({
                      items: data.items.map((t) =>
                        t.id === tier.id
                          ? {
                              ...t,
                              features: e.target.value
                                .split(/\r?\n/)
                                .map((l) => l.trim())
                                .filter(Boolean),
                            }
                          : t,
                      ),
                    })
                  }
                  className={TEXTAREA_CLASS}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor={`t-cta-${tier.id}`} className={LABEL_CLASS}>CTA Label</label>
                <input
                  id={`t-cta-${tier.id}`}
                  type="text"
                  value={tier.ctaText}
                  onChange={(e) =>
                    patch({ items: data.items.map((t) => (t.id === tier.id ? { ...t, ctaText: e.target.value } : t)) })
                  }
                  className={FIELD_CLASS}
                />
              </div>
              <div className="flex flex-col gap-1.5 md:col-span-2">
                <label htmlFor={`t-href-${tier.id}`} className={LABEL_CLASS}>CTA Link</label>
                <input
                  id={`t-href-${tier.id}`}
                  type="text"
                  value={tier.ctaHref}
                  onChange={(e) =>
                    patch({ items: data.items.map((t) => (t.id === tier.id ? { ...t, ctaHref: e.target.value } : t)) })
                  }
                  className={FIELD_CLASS}
                />
              </div>
            </div>
          </CmsCard>
        ))}
      </div>
    </div>
  );
}

export function MigrationHeaderEditor({ onNotify }: { onNotify: NotifyFn }) {
  const { content, updateSection, resetSection } = useProtocolContent();
  const m = content.migrationCenter;

  return (
    <div className="flex flex-col gap-5">
      <CmsSectionHeader
        eyebrow="Homepage Section"
        title="Migration Intelligence Center"
        description="Customize the headline and introduction above the interactive S1–S2 migration calculator. The calculation formula itself remains protected in code."
        onReset={() => {
          resetSection("migrationCenter");
          onNotify("ok", "Restored default migration center header.");
        }}
      />

      <div className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-5">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="mig-title" className={LABEL_CLASS}>Title</label>
          <input
            id="mig-title"
            type="text"
            value={m.title}
            onChange={(e) => updateSection("migrationCenter", { ...m, title: e.target.value })}
            className={FIELD_CLASS}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="mig-sub" className={LABEL_CLASS}>Subtitle</label>
          <textarea
            id="mig-sub"
            value={m.subtitle}
            onChange={(e) => updateSection("migrationCenter", { ...m, subtitle: e.target.value })}
            className={TEXTAREA_CLASS}
          />
        </div>
      </div>
    </div>
  );
}

export function MetricsEditor({ onNotify }: { onNotify: NotifyFn }) {
  const { content, updateSection, resetSection } = useProtocolContent();
  const data = content.metricsOverview;
  const patch = (next: Partial<typeof data>) => updateSection("metricsOverview", { ...data, ...next });

  return (
    <div className="flex flex-col gap-5">
      <CmsSectionHeader
        eyebrow="Homepage Section"
        title="Historical Snapshot Metrics"
        description="Edit the animated odometer figures displayed in the snapshot overview section."
        onReset={() => {
          resetSection("metricsOverview");
          onNotify("ok", "Restored default metrics.");
        }}
        actions={
          <button
            type="button"
            onClick={() =>
              patch({
                items: [
                  ...data.items,
                  { id: makeId("metric"), value: 0, label: "New Metric" },
                ],
              })
            }
            className="btn-primary min-h-[40px] px-4 text-[0.74rem]"
          >
            <Plus className="size-4 shrink-0" aria-hidden="true" />
            <span>Add Metric</span>
          </button>
        }
      />

      <div className="rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-5">
        <label htmlFor="met-title" className={LABEL_CLASS}>Section Heading</label>
        <input
          id="met-title"
          type="text"
          value={data.title}
          onChange={(e) => patch({ title: e.target.value })}
          className={cn(FIELD_CLASS, "mt-1.5 max-w-md")}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {data.items.map((item, idx) => (
          <div key={item.id} className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-5">
            <div className="flex items-center justify-between gap-2">
              <span className={LABEL_CLASS}>Metric #{idx + 1}</span>
              <button
                type="button"
                disabled={data.items.length <= 1}
                onClick={() => patch({ items: data.items.filter((m) => m.id !== item.id) })}
                aria-label="Remove metric"
                className="text-muted-foreground hover:text-destructive disabled:opacity-30"
              >
                <Trash2 className="size-4" aria-hidden="true" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <div className="flex flex-col gap-1">
                <label htmlFor={`m-pre-${item.id}`} className={LABEL_CLASS}>Prefix</label>
                <input
                  id={`m-pre-${item.id}`}
                  type="text"
                  value={item.prefix ?? ""}
                  onChange={(e) =>
                    patch({
                      items: data.items.map((m) =>
                        m.id === item.id ? { ...m, prefix: e.target.value || undefined } : m,
                      ),
                    })
                  }
                  className={FIELD_CLASS}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor={`m-val-${item.id}`} className={LABEL_CLASS}>Value</label>
                <input
                  id={`m-val-${item.id}`}
                  type="text"
                  value={String(item.value)}
                  onChange={(e) => {
                    const raw = e.target.value;
                    const asNum = Number(raw);
                    patch({
                      items: data.items.map((m) =>
                        m.id === item.id
                          ? { ...m, value: raw !== "" && !Number.isNaN(asNum) ? asNum : raw }
                          : m,
                      ),
                    });
                  }}
                  className={FIELD_CLASS}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor={`m-suf-${item.id}`} className={LABEL_CLASS}>Suffix</label>
                <input
                  id={`m-suf-${item.id}`}
                  type="text"
                  value={item.suffix ?? ""}
                  onChange={(e) =>
                    patch({
                      items: data.items.map((m) =>
                        m.id === item.id ? { ...m, suffix: e.target.value || undefined } : m,
                      ),
                    })
                  }
                  className={FIELD_CLASS}
                />
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor={`m-lbl-${item.id}`} className={LABEL_CLASS}>Label</label>
              <input
                id={`m-lbl-${item.id}`}
                type="text"
                value={item.label}
                onChange={(e) =>
                  patch({
                    items: data.items.map((m) => (m.id === item.id ? { ...m, label: e.target.value } : m)),
                  })
                }
                className={FIELD_CLASS}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ContactCardEditor({ onNotify }: { onNotify: NotifyFn }) {
  const { content, updateSection, resetSection } = useProtocolContent();
  const c = content.contactCard;
  const patch = (next: Partial<typeof c>) => updateSection("contactCard", { ...c, ...next });

  return (
    <div className="flex flex-col gap-5">
      <CmsSectionHeader
        eyebrow="Homepage Section"
        title="Contact Inquiry Form"
        description="Customize the closing contact section copy, field labels, ghost background word, and form status messages."
        onReset={() => {
          resetSection("contactCard");
          onNotify("ok", "Restored default contact form copy.");
        }}
      />

      <div className="grid grid-cols-1 gap-4 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-5 md:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="cf-title" className={LABEL_CLASS}>Heading</label>
          <input
            id="cf-title"
            type="text"
            value={c.title}
            onChange={(e) => patch({ title: e.target.value })}
            className={FIELD_CLASS}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="cf-ghost" className={LABEL_CLASS}>Background Ghost Word</label>
          <input
            id="cf-ghost"
            type="text"
            value={c.ghostWord}
            onChange={(e) => patch({ ghostWord: e.target.value })}
            className={FIELD_CLASS}
          />
        </div>
        <div className="flex flex-col gap-1.5 md:col-span-2">
          <label htmlFor="cf-desc" className={LABEL_CLASS}>Description</label>
          <textarea
            id="cf-desc"
            value={c.description}
            onChange={(e) => patch({ description: e.target.value })}
            className={TEXTAREA_CLASS}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="cf-l1" className={LABEL_CLASS}>First Field Label</label>
          <input
            id="cf-l1"
            type="text"
            value={c.labels.firstName}
            onChange={(e) => patch({ labels: { ...c.labels, firstName: e.target.value } })}
            className={FIELD_CLASS}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="cf-l2" className={LABEL_CLASS}>Second Field Label</label>
          <input
            id="cf-l2"
            type="text"
            value={c.labels.lastName}
            onChange={(e) => patch({ labels: { ...c.labels, lastName: e.target.value } })}
            className={FIELD_CLASS}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="cf-l3" className={LABEL_CLASS}>Email Label</label>
          <input
            id="cf-l3"
            type="text"
            value={c.labels.email}
            onChange={(e) => patch({ labels: { ...c.labels, email: e.target.value } })}
            className={FIELD_CLASS}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="cf-l4" className={LABEL_CLASS}>Message Label</label>
          <input
            id="cf-l4"
            type="text"
            value={c.labels.message}
            onChange={(e) => patch({ labels: { ...c.labels, message: e.target.value } })}
            className={FIELD_CLASS}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="cf-sub" className={LABEL_CLASS}>Submit Button Text</label>
          <input
            id="cf-sub"
            type="text"
            value={c.submitText}
            onChange={(e) => patch({ submitText: e.target.value })}
            className={FIELD_CLASS}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="cf-send" className={LABEL_CLASS}>Sending Text</label>
          <input
            id="cf-send"
            type="text"
            value={c.sendingText}
            onChange={(e) => patch({ sendingText: e.target.value })}
            className={FIELD_CLASS}
          />
        </div>
        <div className="flex flex-col gap-1.5 md:col-span-2">
          <label htmlFor="cf-ok" className={LABEL_CLASS}>Success Message</label>
          <input
            id="cf-ok"
            type="text"
            value={c.successText}
            onChange={(e) => patch({ successText: e.target.value })}
            className={FIELD_CLASS}
          />
        </div>
        <div className="flex flex-col gap-1.5 md:col-span-2">
          <label htmlFor="cf-err" className={LABEL_CLASS}>Error Message</label>
          <input
            id="cf-err"
            type="text"
            value={c.errorText}
            onChange={(e) => patch({ errorText: e.target.value })}
            className={FIELD_CLASS}
          />
        </div>
      </div>
    </div>
  );
}
