import type { ProtocolContentData } from "@/data/protocolContent";

export type CmsTabId =
  | "overview"
  | "verification"
  | "visibility"
  | "site"
  | "hero"
  | "statement"
  | "plan"
  | "journey"
  | "community"
  | "gallery"
  | "tiers"
  | "migration"
  | "stories"
  | "metrics"
  | "migration-guide"
  | "faq"
  | "recruitment"
  | "testimonials-alliances"
  | "contact"
  | "media"
  | "history";

export type AuditSeverity = "blocker" | "warning" | "info";

export type AuditIssue = {
  id: string;
  severity: AuditSeverity;
  tab: CmsTabId;
  sectionLabel: string;
  title: string;
  detail: string;
  itemId?: string;
};

export type AuditSummary = {
  score: number;
  visibleSections: number;
  totalSections: number;
  approvedStories: number;
  pendingStories: number;
  confirmedFaqs: number;
  placeholderFaqs: number;
  liveContacts: number;
  placeholderContacts: number;
  mediaCount: number;
  missingAltCount: number;
  issues: AuditIssue[];
};

export type GlobalSearchResult = {
  id: string;
  tab: CmsTabId;
  sectionLabel: string;
  title: string;
  snippet: string;
  itemId?: string;
};

export type MediaAssetKind = "image" | "video" | "logo";

export type MediaAsset = {
  id: string;
  kind: MediaAssetKind;
  source: "uploaded" | "external" | "generated";
  location: string;
  label: string;
  src: string;
  alt: string;
  hasAlt: boolean;
  tab: CmsTabId;
  estimatedBytes: number;
};

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function isStoryPending(story: ProtocolContentData["playerStories"][number]): boolean {
  if (story.approvalStatus === "approved") return false;
  if (story.approvalStatus === "pending") return true;
  return story.isPlaceholder;
}

function classifySource(src: string): "uploaded" | "external" | "generated" {
  if (src.startsWith("data:")) return "uploaded";
  if (src.includes("storage.googleapis.com/webild/")) return "generated";
  return "external";
}

function estimateSrcBytes(src: string): number {
  if (!src.startsWith("data:")) return 0;
  return Math.round((src.length * 3) / 4);
}

export function collectMediaAssets(content: ProtocolContentData): MediaAsset[] {
  const assets: MediaAsset[] = [];

  if (content.siteSettings.logoSrc) {
    assets.push({
      id: "media-site-logo",
      kind: "logo",
      source: classifySource(content.siteSettings.logoSrc),
      location: "Site & Nav",
      label: "Site Logo",
      src: content.siteSettings.logoSrc,
      alt: content.siteSettings.brand,
      hasAlt: content.siteSettings.brand.trim().length > 0,
      tab: "site",
      estimatedBytes: estimateSrcBytes(content.siteSettings.logoSrc),
    });
  }

  if (content.hero.videoSrc) {
    assets.push({
      id: "media-hero-video",
      kind: "video",
      source: classifySource(content.hero.videoSrc),
      location: "Hero",
      label: "Hero Background Video",
      src: content.hero.videoSrc,
      alt: content.hero.title,
      hasAlt: true,
      tab: "hero",
      estimatedBytes: estimateSrcBytes(content.hero.videoSrc),
    });
  }

  if (content.hero.imageSrc) {
    assets.push({
      id: "media-hero-poster",
      kind: "image",
      source: classifySource(content.hero.imageSrc),
      location: "Hero",
      label: "Hero Poster / Fallback Image",
      src: content.hero.imageSrc,
      alt: content.hero.imageAlt,
      hasAlt: content.hero.imageAlt.trim().length > 0,
      tab: "hero",
      estimatedBytes: estimateSrcBytes(content.hero.imageSrc),
    });
  }

  content.statement.photos.forEach((photo, idx) => {
    if (!photo.imageSrc) return;
    assets.push({
      id: `media-stmt-${photo.id}`,
      kind: "image",
      source: classifySource(photo.imageSrc),
      location: "Statement Quote",
      label: `Statement Photo ${idx + 1}`,
      src: photo.imageSrc,
      alt: photo.imageAlt,
      hasAlt: photo.imageAlt.trim().length > 0,
      tab: "statement",
      estimatedBytes: estimateSrcBytes(photo.imageSrc),
    });
  });

  content.planSteps.items.forEach((step) => {
    if (!step.imageSrc) return;
    assets.push({
      id: `media-plan-${step.id}`,
      kind: "image",
      source: classifySource(step.imageSrc),
      location: "Plan Steps",
      label: `${step.meta || "Step"} · ${step.title}`,
      src: step.imageSrc,
      alt: step.imageAlt,
      hasAlt: step.imageAlt.trim().length > 0,
      tab: "plan",
      estimatedBytes: estimateSrcBytes(step.imageSrc),
    });
  });

  if (content.communityShowcase.imageLead.imageSrc) {
    assets.push({
      id: "media-community-lead",
      kind: "image",
      source: classifySource(content.communityShowcase.imageLead.imageSrc),
      location: "Community",
      label: "Community Lead Visual",
      src: content.communityShowcase.imageLead.imageSrc,
      alt: content.communityShowcase.imageLead.imageAlt,
      hasAlt: content.communityShowcase.imageLead.imageAlt.trim().length > 0,
      tab: "community",
      estimatedBytes: estimateSrcBytes(content.communityShowcase.imageLead.imageSrc),
    });
  }

  content.communityShowcase.pillars.forEach((pillar) => {
    if (!pillar.imageSrc) return;
    assets.push({
      id: `media-pillar-${pillar.id}`,
      kind: "image",
      source: classifySource(pillar.imageSrc),
      location: "Community",
      label: `Pillar · ${pillar.title}`,
      src: pillar.imageSrc,
      alt: pillar.imageAlt,
      hasAlt: pillar.imageAlt.trim().length > 0,
      tab: "community",
      estimatedBytes: estimateSrcBytes(pillar.imageSrc),
    });
  });

  content.alliancesGallery.items.forEach((item, idx) => {
    if (!item.imageSrc) return;
    assets.push({
      id: `media-gallery-${item.id}`,
      kind: "image",
      source: classifySource(item.imageSrc),
      location: "Alliances Gallery",
      label: item.name?.trim() || `Gallery Slide ${idx + 1}`,
      src: item.imageSrc,
      alt: item.imageAlt,
      hasAlt: item.imageAlt.trim().length > 0,
      tab: "gallery",
      estimatedBytes: estimateSrcBytes(item.imageSrc),
    });
  });

  content.allianceContacts.forEach((alliance) => {
    const logoSrc = alliance.logoSrc?.trim();
    if (!logoSrc) return;
    const logoAlt = alliance.logoAlt?.trim() || "";
    assets.push({
      id: `media-alliance-logo-${alliance.id}`,
      kind: "logo",
      source: classifySource(logoSrc),
      location: "Alliances & Power",
      label: `${alliance.allianceCode} · Logo`,
      src: logoSrc,
      alt: logoAlt,
      hasAlt: logoAlt.length > 0,
      tab: "recruitment",
      estimatedBytes: estimateSrcBytes(logoSrc),
    });
  });

  content.playerStories.forEach((story) => {
    if (!story.imageSrc) return;
    assets.push({
      id: `media-story-${story.id}`,
      kind: "image",
      source: classifySource(story.imageSrc),
      location: "Testimonials",
      label: `Portrait · ${story.playerNickname || "Player"}`,
      src: story.imageSrc,
      alt: story.imageAlt ?? "",
      hasAlt: Boolean(story.imageAlt?.trim()),
      tab: "stories",
      estimatedBytes: estimateSrcBytes(story.imageSrc),
    });
  });

  return assets;
}

export function runContentAudit(content: ProtocolContentData): AuditSummary {
  const issues: AuditIssue[] = [];
  const visValues = Object.values(content.sectionVisibility);
  const visibleSections = visValues.filter(Boolean).length;
  const totalSections = visValues.length;

  const pendingStories = content.playerStories.filter(isStoryPending);
  const approvedStories = content.playerStories.length - pendingStories.length;

  const placeholderFaqs = content.faqItems.filter((f) => f.isPlaceholder);
  const confirmedFaqs = content.faqItems.length - placeholderFaqs.length;

  const placeholderContacts = content.allianceContacts.filter((c) => c.isPlaceholder);
  const liveContacts = content.allianceContacts.length - placeholderContacts.length;

  const media = collectMediaAssets(content);
  const missingAltMedia = media.filter((m) => m.kind === "image" && !m.hasAlt);

  // Critical empty field checks
  if (!content.hero.title.trim()) {
    issues.push({
      id: "hero-title-empty",
      severity: "blocker",
      tab: "hero",
      sectionLabel: "Hero",
      title: "Hero headline is empty",
      detail: "Add a clear headline so visitors immediately know what this hub is.",
    });
  }

  if (!content.siteSettings.brand.trim()) {
    issues.push({
      id: "brand-empty",
      severity: "blocker",
      tab: "site",
      sectionLabel: "Site & Nav",
      title: "Brand name is empty",
      detail: "Set a brand name for the navbar and footer.",
    });
  }

  // Missing alt text checks
  missingAltMedia.forEach((asset) => {
    issues.push({
      id: `alt-${asset.id}`,
      severity: "warning",
      tab: asset.tab,
      sectionLabel: asset.location,
      title: `Missing alt text: ${asset.label}`,
      detail: "Add descriptive alt text for accessibility and search visibility.",
    });
  });

  // Testimonial checks
  if (pendingStories.length > 0) {
    issues.push({
      id: "stories-pending",
      severity: "warning",
      tab: "stories",
      sectionLabel: "Testimonials",
      title: `${pendingStories.length} player testimonial${pendingStories.length === 1 ? "" : "s"} pending approval`,
      detail: "Replace draft text with real player quotes before switching entries to Approved.",
    });
  }

  content.playerStories.forEach((story) => {
    if (!story.playerNickname.trim() || !story.testimonial.trim()) {
      issues.push({
        id: `story-empty-${story.id}`,
        severity: "blocker",
        tab: "stories",
        sectionLabel: "Testimonials",
        title: `Incomplete testimonial: ${story.playerNickname || "Unnamed entry"}`,
        detail: "Both player nickname and quote text should be filled in.",
        itemId: story.id,
      });
    }
  });

  // FAQ checks
  if (placeholderFaqs.length > 0) {
    issues.push({
      id: "faq-placeholders",
      severity: "info",
      tab: "faq",
      sectionLabel: "FAQ Guide",
      title: `${placeholderFaqs.length} FAQ answer${placeholderFaqs.length === 1 ? "" : "s"} marked as editable placeholder`,
      detail: "Update these with confirmed migration dates, pass tips, and rules.",
    });
  }

  content.faqItems.forEach((item) => {
    if (!item.question.trim() || !item.answer.trim()) {
      issues.push({
        id: `faq-empty-${item.id}`,
        severity: "blocker",
        tab: "faq",
        sectionLabel: "FAQ Guide",
        title: `Incomplete FAQ: ${item.question || "Untitled question"}`,
        detail: "Add both a question and answer.",
        itemId: item.id,
      });
    }
  });

  // Recruitment contact checks
  if (placeholderContacts.length > 0) {
    issues.push({
      id: "contacts-placeholders",
      severity: "warning",
      tab: "recruitment",
      sectionLabel: "Recruitment",
      title: `${placeholderContacts.length} alliance contact slot${placeholderContacts.length === 1 ? "" : "s"} still placeholder`,
      detail: "Populate real alliance tags, Discord handles, and recruitment statuses.",
    });
  }

  // Tier placeholder checks
  const editableTiers = content.tierReference.items.filter((t) =>
    t.period.toLowerCase().includes("editable") || t.description.toLowerCase().includes("placeholder"),
  );
  if (editableTiers.length > 0) {
    issues.push({
      id: "tiers-editable",
      severity: "info",
      tab: "tiers",
      sectionLabel: "Tier Reference",
      title: `${editableTiers.length} migration tier card${editableTiers.length === 1 ? "" : "s"} still show placeholder notes`,
      detail: "Confirm power thresholds and checklists when ready.",
    });
  }

  // Placeholder social / legal links
  if (content.siteSettings.discordHref === "#" || !content.siteSettings.discordHref.trim()) {
    issues.push({
      id: "discord-link-unset",
      severity: "info",
      tab: "site",
      sectionLabel: "Site & Nav",
      title: "Discord navbar link is not set",
      detail: "Paste your Discord invite URL to activate the header social link.",
    });
  }
  if (content.siteSettings.youtubeHref === "#" || !content.siteSettings.youtubeHref.trim()) {
    issues.push({
      id: "youtube-link-unset",
      severity: "info",
      tab: "site",
      sectionLabel: "Site & Nav",
      title: "YouTube navbar link is not set",
      detail: "Add your channel URL or update the link in Site & Nav.",
    });
  }

  // Calculate honest content readiness score (0..100)
  const checks = [
    content.hero.title.trim().length > 0 ? 1 : 0,
    content.siteSettings.brand.trim().length > 0 ? 1 : 0,
    missingAltMedia.length === 0 ? 1 : Math.max(0, 1 - missingAltMedia.length / Math.max(1, media.length)),
    content.playerStories.length > 0 ? approvedStories / content.playerStories.length : 1,
    content.faqItems.length > 0 ? confirmedFaqs / content.faqItems.length : 1,
    content.allianceContacts.length > 0 ? liveContacts / content.allianceContacts.length : 1,
    content.siteSettings.discordHref !== "#" && content.siteSettings.discordHref.trim() ? 1 : 0,
    editableTiers.length === 0 ? 1 : 1 - editableTiers.length / Math.max(1, content.tierReference.items.length),
  ];
  const score = Math.round((checks.reduce((sum, v) => sum + v, 0) / checks.length) * 100);

  return {
    score,
    visibleSections,
    totalSections,
    approvedStories,
    pendingStories: pendingStories.length,
    confirmedFaqs,
    placeholderFaqs: placeholderFaqs.length,
    liveContacts,
    placeholderContacts: placeholderContacts.length,
    mediaCount: media.length,
    missingAltCount: missingAltMedia.length,
    issues,
  };
}

function makeSnippet(text: string, query: string): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= 105) return clean;
  const idx = clean.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return `${clean.slice(0, 102)}…`;
  const start = Math.max(0, idx - 32);
  const end = Math.min(clean.length, idx + query.length + 60);
  return `${start > 0 ? "…" : ""}${clean.slice(start, end)}${end < clean.length ? "…" : ""}`;
}

export function searchAllContent(content: ProtocolContentData, rawQuery: string): GlobalSearchResult[] {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return [];
  const results: GlobalSearchResult[] = [];

  const pushIfMatch = (
    tab: CmsTabId,
    sectionLabel: string,
    title: string,
    haystack: string,
    itemId?: string,
  ) => {
    if (haystack.toLowerCase().includes(query) || title.toLowerCase().includes(query)) {
      results.push({
        id: `${tab}-${itemId ?? title}-${results.length}`,
        tab,
        sectionLabel,
        title,
        snippet: makeSnippet(haystack, query),
        itemId,
      });
    }
  };

  pushIfMatch(
    "site",
    "Site & Nav",
    content.siteSettings.brand,
    `${content.siteSettings.navCtaText} ${content.siteSettings.footerCredit}`,
  );
  pushIfMatch("hero", "Hero", content.hero.title, content.hero.description);
  content.hero.stats.forEach((s) =>
    pushIfMatch("hero", "Hero Stat", `${s.value} — ${s.label}`, `${s.value} ${s.label}`, s.id),
  );
  pushIfMatch(
    "statement",
    "Statement Quote",
    content.statement.authorName,
    content.statement.parts.map((p) => p.text).join(" "),
  );
  pushIfMatch("plan", "Plan Steps", content.planSteps.title, content.planSteps.viewText);
  content.planSteps.items.forEach((s) =>
    pushIfMatch("plan", "Plan Steps", `${s.meta} · ${s.title}`, s.description, s.id),
  );
  content.journeySteps.forEach((j) =>
    pushIfMatch("journey", "Journey Strip", `${j.stepNumber} ${j.label}`, `${j.ctaText} ${j.description}`, j.id),
  );
  pushIfMatch(
    "community",
    "Community",
    content.communityShowcase.title,
    `${content.communityShowcase.eyebrow} ${content.communityShowcase.subtitle}`,
  );
  content.communityShowcase.pillars.forEach((p) =>
    pushIfMatch("community", "Community Pillar", p.title, `${p.description} ${p.highlights.join(" ")}`, p.id),
  );
  content.alliancesGallery.items.forEach((g, idx) =>
    pushIfMatch(
      "gallery",
      "Gallery",
      g.name || `Alliance Slide ${idx + 1}`,
      g.imageAlt,
      g.id,
    ),
  );
  content.tierReference.items.forEach((t) =>
    pushIfMatch("tiers", "Tier Reference", `${t.name} (${t.price})`, `${t.description} ${t.features.join(" ")}`, t.id),
  );
  pushIfMatch("migration", "Migration Center", content.migrationCenter.title, content.migrationCenter.subtitle);
  content.playerStories.forEach((s) =>
    pushIfMatch(
      "stories",
      "Testimonials",
      `${s.playerNickname} · ${s.destinationAlliance}`,
      `${s.theme ?? ""} ${s.testimonial}`,
      s.id,
    ),
  );
  content.metricsOverview.items.forEach((m) =>
    pushIfMatch("metrics", "Metrics", m.label, `${m.prefix ?? ""}${m.value}${m.suffix ?? ""} ${m.label}`, m.id),
  );
  pushIfMatch(
    "migration-guide",
    "Migration Guide",
    content.stateMigrationGuide.title,
    `${content.stateMigrationGuide.eyebrow} ${content.stateMigrationGuide.subtitle}`,
  );
  content.stateMigrationGuide.phases.forEach((p) =>
    pushIfMatch("migration-guide", "Guide Phase", `${p.phaseNumber} · ${p.title}`, `${p.subtitle} ${p.description}`, p.id),
  );
  content.stateMigrationGuide.deadlines.forEach((d) =>
    pushIfMatch("migration-guide", "Guide Deadline", `${d.value} ${d.unit} · ${d.title}`, d.description, d.id),
  );
  content.stateMigrationGuide.requirements.forEach((r) =>
    pushIfMatch("migration-guide", "Guide Requirement", r.title, r.detail, r.id),
  );
  content.stateMigrationGuide.arrivalCards.forEach((a) =>
    pushIfMatch("migration-guide", "After Arrival", a.title, `${a.category} ${a.description}`, a.id),
  );
  content.stateMigrationGuide.faqItems.forEach((f) =>
    pushIfMatch("migration-guide", "Guide FAQ", f.question, f.answer, f.id),
  );
  content.stateMigrationGuide.tierRows.forEach((t) =>
    pushIfMatch(
      "migration-guide",
      "Guide Tier Table",
      `${t.tier} (${t.passes} passes)`,
      `${t.scoreRange} ${t.note ?? ""}`,
      t.id,
    ),
  );
  content.faqCategories.forEach((c) =>
    pushIfMatch("faq", "FAQ Category", c.label, c.summary, c.id),
  );
  content.faqItems.forEach((f) =>
    pushIfMatch("faq", "FAQ Guide", f.question, f.answer, f.id),
  );
  content.allianceContacts.forEach((c) =>
    pushIfMatch(
      "recruitment",
      "Recruitment",
      `${c.allianceCode} · ${c.allianceName}`,
      `${c.focusLabel} ${c.contactHandle} ${c.notes}`,
      c.id,
    ),
  );
  pushIfMatch("contact", "Contact Form", content.contactCard.title, content.contactCard.description);

  return results.slice(0, 40);
}
