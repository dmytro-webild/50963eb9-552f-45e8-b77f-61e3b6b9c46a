export type SectionVisibility = {
  hero: boolean;
  statement: boolean;
  planSteps: boolean;
  conversionJourney: boolean;
  communityShowcase: boolean;
  alliancesGallery: boolean;
  tierReference: boolean;
  migrationCenter: boolean;
  playerStories: boolean;
  metricsOverview: boolean;
  faqGuide: boolean;
  recruitmentDirectory: boolean;
  contactCard: boolean;
};

export type SiteSettingsContent = {
  brand: string;
  logoSrc: string;
  navCtaText: string;
  navCtaHref: string;
  discordHref: string;
  youtubeHref: string;
  footerCredit: string;
  termsHref: string;
  privacyHref: string;
};

export type HeroStat = {
  id: string;
  value: string;
  label: string;
};

export type HeroSectionContent = {
  title: string;
  description: string;
  videoSrc: string;
  imageSrc: string;
  imageAlt: string;
  primaryButtonText: string;
  primaryButtonHref: string;
  secondaryButtonText: string;
  secondaryButtonHref: string;
  stats: HeroStat[];
};

export type StatementPart = {
  id: string;
  text: string;
  highlight: boolean;
};

export type StatementPhoto = {
  id: string;
  imageSrc: string;
  imageAlt: string;
};

export type StatementSectionContent = {
  parts: StatementPart[];
  authorName: string;
  authorRole: string;
  photos: StatementPhoto[];
};

export type PlanStepItem = {
  id: string;
  title: string;
  description: string;
  meta: string;
  href: string;
  imageSrc: string;
  imageAlt: string;
};

export type PlanStepsSectionContent = {
  title: string;
  viewText: string;
  items: PlanStepItem[];
};

export type GalleryItem = {
  id: string;
  name?: string;
  imageSrc: string;
  imageAlt: string;
};

export type AlliancesGalleryContent = {
  title: string;
  items: GalleryItem[];
};

export type MigrationTierPlan = {
  id: string;
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  ctaText: string;
  ctaHref: string;
  featured: boolean;
};

export type TierReferenceContent = {
  title: string;
  ariaLabel: string;
  items: MigrationTierPlan[];
};

export type MigrationCenterHeaderContent = {
  title: string;
  subtitle: string;
};

export type MetricItem = {
  id: string;
  value: number | string;
  prefix?: string;
  suffix?: string;
  label: string;
};

export type MetricsOverviewContent = {
  title: string;
  ariaLabel: string;
  items: MetricItem[];
};

export type ContactCardContent = {
  title: string;
  description: string;
  ghostWord: string;
  labels: {
    firstName: string;
    lastName: string;
    email: string;
    message: string;
  };
  submitText: string;
  successText: string;
  sendingText: string;
  errorText: string;
};

export type CommunityPillar = {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  highlights: string[];
  imageSrc: string;
  imageAlt: string;
  featured: boolean;
};

export type PlayerCardVariant = "monolith" | "editorial" | "signal" | "dossier";

export type PlayerApprovalStatus = "pending" | "approved";

export type PlayerStory = {
  id: string;
  playerNickname: string;
  originState: string;
  destinationAlliance: string;
  allianceName?: string;
  theme?: string;
  cardVariant?: PlayerCardVariant;
  approvalStatus?: PlayerApprovalStatus;
  testimonial: string;
  imageSrc?: string;
  imageAlt?: string;
  featured: boolean;
  isPlaceholder: boolean;
};

export type FaqCategoryId = string;

export type FaqCategory = {
  id: FaqCategoryId;
  label: string;
  summary: string;
};

export type FaqItem = {
  id: string;
  category: FaqCategoryId;
  question: string;
  answer: string;
  featured: boolean;
  isPlaceholder: boolean;
};

export type RecruitmentStatus = "Open" | "Selective" | "Pending";

export type AllianceContact = {
  id: string;
  allianceCode: string;
  allianceName: string;
  focusLabel: string;
  status: RecruitmentStatus;
  contactLabel: string;
  contactHandle: string;
  contactHref?: string;
  notes: string;
  featured: boolean;
  isPlaceholder: boolean;
};

export type JourneyStep = {
  id: string;
  stepNumber: string;
  label: string;
  ctaText: string;
  description: string;
  href: string;
};

export type CommunityShowcaseContent = {
  eyebrow: string;
  title: string;
  subtitle: string;
  imageLead: {
    imageSrc: string;
    imageAlt: string;
  };
  pillars: CommunityPillar[];
};

export type ProtocolContentData = {
  sectionVisibility: SectionVisibility;
  siteSettings: SiteSettingsContent;
  hero: HeroSectionContent;
  statement: StatementSectionContent;
  planSteps: PlanStepsSectionContent;
  journeySteps: JourneyStep[];
  communityShowcase: CommunityShowcaseContent;
  alliancesGallery: AlliancesGalleryContent;
  tierReference: TierReferenceContent;
  migrationCenter: MigrationCenterHeaderContent;
  playerStories: PlayerStory[];
  metricsOverview: MetricsOverviewContent;
  faqCategories: FaqCategory[];
  faqItems: FaqItem[];
  allianceContacts: AllianceContact[];
  contactCard: ContactCardContent;
};

/**
 * Editable full-site CMS configuration for PROTOCOL 778.
 * Manage every section via /admin or update defaults here.
 */
export const SECTION_VISIBILITY: SectionVisibility = {
  hero: true,
  statement: true,
  planSteps: true,
  conversionJourney: true,
  communityShowcase: true,
  alliancesGallery: true,
  tierReference: true,
  migrationCenter: true,
  playerStories: true,
  metricsOverview: true,
  faqGuide: true,
  recruitmentDirectory: true,
  contactCard: true,
};

export const SITE_SETTINGS: SiteSettingsContent = {
  brand: "PROTOCOL 778",
  logoSrc:
    "https://storage.googleapis.com/webild/generated/logos/50963eb9-552f-45e8-b77f-61e3b6b9c46a-1798614836892.svg",
  navCtaText: "Find Your Alliance »",
  navCtaHref: "#gallery",
  discordHref: "#",
  youtubeHref: "#",
  footerCredit:
    "© 2026 PROTOCOL 778. State 778 community hub for Last Z: Survival. Not affiliated with the game developer.",
  termsHref: "/terms",
  privacyHref: "/privacy",
};

export const HERO_CONTENT: HeroSectionContent = {
  title: "PROTOCOL 778",
  description:
    "Your next move starts here. Discover your next destination. Explore eleven unique alliances. Find your place in State 778.",
  videoSrc:
    "https://storage.googleapis.com/webild/users/user_3OBPAKAO9IBJGM6y69s72hveZgH/generated/videos/first-build-50963eb9-552f-45e8-b77f-61e3b6b9c46a-1798614847888.mp4",
  imageSrc: "https://img.b2bpic.net/free-photo/control-table-spacecraft-from-inside_23-2151828218.jpg",
  imageAlt: "Control table of a spacecraft from the inside",
  primaryButtonText: "Discover State 778",
  primaryButtonHref: "#statement-highlight-quote-1",
  secondaryButtonText: "Find your alliance",
  secondaryButtonHref: "#gallery",
  stats: [
    { id: "hero-stat-1", value: "778", label: "Target state" },
    { id: "hero-stat-2", value: "11", label: "Alliances" },
    { id: "hero-stat-3", value: "3", label: "Tier references" },
  ],
};

export const STATEMENT_CONTENT: StatementSectionContent = {
  parts: [
    {
      id: "stmt-1",
      text: "One state, eleven alliances, one destination. State 778 brings eleven distinct groups together in Last Z: Survival,",
      highlight: false,
    },
    {
      id: "stmt-2",
      text: "presented side by side.",
      highlight: true,
    },
    {
      id: "stmt-3",
      text: "Review the supplied historical snapshot, compare your options, and follow a direct path from",
      highlight: false,
    },
    {
      id: "stmt-4",
      text: "discovery to migration.",
      highlight: true,
    },
  ],
  authorName: "PROTOCOL 778",
  authorRole: "State 778 hub",
  photos: [
    {
      id: "stmt-photo-1",
      imageSrc: "https://img.b2bpic.net/free-photo/control-table-spacecraft_23-2151828247.jpg",
      imageAlt: "Control table of a spacecraft",
    },
    {
      id: "stmt-photo-2",
      imageSrc:
        "https://img.b2bpic.net/free-photo/world-map-installed-wall-with-purple-neon-lights-dark-room_140725-8481.jpg",
      imageAlt: "World map installed on the wall with purple neon lights in the dark room",
    },
  ],
};

export const PLAN_STEPS_CONTENT: PlanStepsSectionContent = {
  title: "Plan your move to State 778",
  viewText: "View",
  items: [
    {
      id: "plan-1",
      title: "Discover",
      description: "Get oriented with State 778 as one coordinated destination.",
      meta: "Step 01",
      href: "#statement-highlight-quote-1",
      imageSrc:
        "https://img.b2bpic.net/free-photo/modern-command-center-with-data-visualization_23-2152001139.jpg",
      imageAlt: "Modern command center with data visualization",
    },
    {
      id: "plan-2",
      title: "Explore",
      description: "Browse all eleven alliances and compare their historical ranking snapshots.",
      meta: "Step 02",
      href: "#gallery",
      imageSrc:
        "https://img.b2bpic.net/free-photo/army-officers-managing-air-traffic-control-using-radar-surveillance-software-tablet-close-up_482257-134620.jpg",
      imageAlt:
        "Army officers managing air traffic control using radar surveillance software on tablet close up of",
    },
    {
      id: "plan-3",
      title: "Assess",
      description: "Review migration requirements and alliance profiles.",
      meta: "Step 03",
      href: "#pricing-line-columns",
      imageSrc:
        "https://img.b2bpic.net/free-photo/3d-shapes-glowing-with-bright-holographic-colors_23-2151037171.jpg",
      imageAlt: "3d shapes glowing with bright holographic colors",
    },
    {
      id: "plan-4",
      title: "Choose",
      description: "Select the alliance that fits your goals.",
      meta: "Step 04",
      href: "#gallery",
      imageSrc:
        "https://img.b2bpic.net/free-photo/empty-dark-room-modern-futuristic-sci-fi-background-3d-illustration_35913-2392.jpg",
      imageAlt: "Empty dark room, Modern Futuristic Sci Fi Background. 3D illustration",
    },
    {
      id: "plan-5",
      title: "Apply",
      description: "Coordinate your move with State 778 contacts.",
      meta: "Step 05",
      href: "#contact",
      imageSrc:
        "https://img.b2bpic.net/free-photo/high-tech-ar-headset-surrounded-by-bright-blue-neon-colors_23-2151255147.jpg",
      imageAlt: "High-tech ar headset surrounded by bright blue neon colors",
    },
  ],
};

export const ALLIANCES_GALLERY_CONTENT: AlliancesGalleryContent = {
  title: "Alliances",
  items: [
    {
      id: "gal-1",
      name: "Alliance 01",
      imageSrc: "https://img.b2bpic.net/free-photo/cybersecurity-concept-illustration_23-2151883546.jpg",
      imageAlt: "Cybersecurity concept illustration",
    },
    {
      id: "gal-2",
      name: "Alliance 02",
      imageSrc: "https://img.b2bpic.net/free-photo/intricate-3d-cross-with-bright-lights_23-2151004868.jpg",
      imageAlt: "Intricate 3d cross with bright lights",
    },
    {
      id: "gal-3",
      name: "Alliance 03",
      imageSrc:
        "https://img.b2bpic.net/free-photo/abstract-metallic-textures-perforated-metal-background_1048-6358.jpg",
      imageAlt: "Abstract metallic textures on a perforated metal background",
    },
    {
      id: "gal-4",
      name: "Alliance 04",
      imageSrc:
        "https://img.b2bpic.net/free-photo/3d-cracked-grunge-metal-background-with-cogs-gears_1048-11667.jpg",
      imageAlt: "3D cracked grunge metal background with cogs and gears",
    },
    {
      id: "gal-5",
      name: "Alliance 05",
      imageSrc:
        "https://img.b2bpic.net/free-photo/inside-view-pipe-tube-pipeline-construction_342744-362.jpg",
      imageAlt: "Inside view of pipe tube on a pipeline construction",
    },
    {
      id: "gal-6",
      name: "Alliance 06",
      imageSrc: "https://img.b2bpic.net/free-photo/rounded-metallic-shape-background_1048-1913.jpg",
      imageAlt: "Rounded metallic shape background",
    },
    {
      id: "gal-7",
      name: "Alliance 07",
      imageSrc: "https://img.b2bpic.net/free-photo/metallic-background-with-squared-shapes_1048-1931.jpg",
      imageAlt: "Metallic background with squared shapes",
    },
    {
      id: "gal-8",
      name: "Alliance 08",
      imageSrc:
        "https://img.b2bpic.net/free-photo/roundel-parking-garage-hamburg-germany_181624-42134.jpg",
      imageAlt: "roundel in a parking garage in Hamburg, Germany",
    },
    {
      id: "gal-9",
      name: "Alliance 09",
      imageSrc: "https://img.b2bpic.net/free-photo/photo-ground-texture-pattern_58702-15806.jpg",
      imageAlt: "Photo of ground texture pattern",
    },
    {
      id: "gal-10",
      name: "Alliance 10",
      imageSrc:
        "https://img.b2bpic.net/free-photo/shadows-made-by-daylight-city-with-architecture_23-2149451203.jpg",
      imageAlt: "Shadows made by daylight in the city with architecture",
    },
    {
      id: "gal-11",
      name: "Alliance 11",
      imageSrc:
        "https://img.b2bpic.net/free-photo/dark-grunge-with-cutout-showing-perforated-metal_1048-10847.jpg",
      imageAlt: "Dark grunge with cutout showing perforated metal",
    },
  ],
};

export const TIER_REFERENCE_CONTENT: TierReferenceContent = {
  title: "Migration tier reference",
  ariaLabel: "State 778 migration tier reference",
  items: [
    {
      id: "tier-1",
      name: "Standard Entry",
      price: "Tier 1",
      period: "Editable",
      description: "Placeholder tier for standard migration requirements.",
      features: [
        "Requirements to be added",
        "Editable review checklist",
        "Availability pending confirmation",
      ],
      ctaText: "View alliances",
      ctaHref: "#gallery",
      featured: false,
    },
    {
      id: "tier-2",
      name: "Advanced Entry",
      price: "Tier 2",
      period: "Editable",
      description: "Placeholder tier for advanced migration requirements.",
      features: [
        "Requirements to be added",
        "Editable coordination step",
        "Power threshold to be confirmed",
      ],
      ctaText: "Get in touch",
      ctaHref: "#contact",
      featured: true,
    },
    {
      id: "tier-3",
      name: "Top-Level Entry",
      price: "Tier 3",
      period: "Editable",
      description: "Placeholder tier for top-level migration requirements.",
      features: [
        "Requirements to be added",
        "Editable alliance review",
        "Migration slot status editable",
      ],
      ctaText: "Ask State 778",
      ctaHref: "#contact",
      featured: false,
    },
  ],
};

export const MIGRATION_CENTER_HEADER: MigrationCenterHeaderContent = {
  title: "Migration Intelligence Center",
  subtitle:
    "Estimate your S1–S2 migration tier using the exact power formula, check boundary proximity, and send your State 778 application.",
};

export const METRICS_OVERVIEW_CONTENT: MetricsOverviewContent = {
  title: "Historical snapshot overview",
  ariaLabel: "PROTOCOL 778 historical ranking snapshot figures",
  items: [
    { id: "metric-1", value: 11, label: "Alliances listed" },
    { id: "metric-2", value: 14957261495, label: "Top alliance power" },
  ],
};

export const CONTACT_CARD_CONTENT: ContactCardContent = {
  title: "Start your next move",
  description:
    "Ready to explore State 778? Start your move with PROTOCOL 778. Share your target alliance and migration questions.",
  ghostWord: "Contact",
  labels: {
    firstName: "Commander name",
    lastName: "Target alliance",
    email: "Email",
    message: "Message",
  },
  submitText: "Send inquiry",
  successText: "Thank you. Your inquiry for PROTOCOL 778 has been received.",
  sendingText: "Sending...",
  errorText: "Message not sent. Please try again.",
};

export const COMMUNITY_SHOWCASE: CommunityShowcaseContent = {
  eyebrow: "State 778 Community",
  title: "Built for Players Who Move Together",
  subtitle:
    "More than a state number. State 778 is organized around shared coordination, open communication, and alliances working toward long-term progress in Last Z: Survival.",
  imageLead: {
    imageSrc: "https://img.b2bpic.net/free-photo/space-travel-collage-design_23-2150163789.jpg",
    imageAlt: "futuristic sci fi orbital command center",
  },
  pillars: [
    {
      id: "connections",
      eyebrow: "01 · Connection",
      title: "Build Lasting Connections",
      description:
        "Find an active home where migration starts with a conversation. Coordinate with leadership before moving so you arrive knowing your squad and expectations.",
      highlights: [
        "Direct pre-migration contact channels",
        "Multiple alliance cultures in one state",
        "Editable community highlights ready to publish",
      ],
      imageSrc:
        "https://img.b2bpic.net/free-photo/data-security-professional-work-monitoring-analysis_23-2151966680.jpg",
      imageAlt: "futuristic dark sci fi briefing room",
      featured: true,
    },
    {
      id: "competition",
      eyebrow: "02 · Competition",
      title: "Compete With Direction",
      description:
        "Compare alliance profiles side by side and choose an environment that matches your schedule, combat interests, and event participation goals.",
      highlights: [
        "Side-by-side historical ranking snapshot",
        "Clear alliance selection path",
        "No inflated claims or unverified records",
      ],
      imageSrc:
        "https://img.b2bpic.net/free-photo/expert-engineer-designs-complex-circuit-board-connections-generated-by-ai_188544-24553.jpg",
      imageAlt: "sci fi tactical strategy map",
      featured: false,
    },
    {
      id: "growth",
      eyebrow: "03 · Growth",
      title: "Grow as One State",
      description:
        "Whether you are planning an individual move or coordinating with friends, State 778 gives prospective players one clear place to review tiers, ask questions, and apply.",
      highlights: [
        "Centralized migration tier estimator",
        "Structured recruitment intake flow",
        "Updated as real State 778 milestones arrive",
      ],
      imageSrc:
        "https://img.b2bpic.net/free-photo/escalator-floating-garden-observatory-building_1203-2262.jpg",
      imageAlt: "futuristic steel architecture corridor",
      featured: false,
    },
  ] satisfies CommunityPillar[],
};

/**
 * Player testimonials for WHAT OUR PLAYERS SAY ABOUT STATE 778.
 * IMPORTANT: All 13 entries below use verified player nicknames and alliance tags,
 * paired with illustrative DRAFT copy clearly marked as pending approval.
 * Replace each draft with the player's genuine approved submission before switching
 * approvalStatus to "approved" and isPlaceholder to false.
 */
export const PLAYER_STORIES: PlayerStory[] = [
  {
    id: "player-ghost778",
    playerNickname: "Ghost778",
    originState: "",
    destinationAlliance: "SWRD",
    theme: "Alliance Leadership",
    cardVariant: "monolith",
    approvalStatus: "pending",
    testimonial:
      "Draft — pending player approval: Replace with Ghost778's own reflection on leading within SWRD, setting a clear tone for teamwork, and helping shape State 778's everyday culture.",
    featured: true,
    isPlaceholder: true,
  },
  {
    id: "player-blue-door",
    playerNickname: "Blue Door",
    originState: "",
    destinationAlliance: "KoS",
    theme: "Friendship",
    cardVariant: "editorial",
    approvalStatus: "pending",
    testimonial:
      "Draft — pending player approval: Replace with Blue Door's real words on the friendships built inside KoS, late-night squad chats, and what makes logging in feel like home.",
    featured: true,
    isPlaceholder: true,
  },
  {
    id: "player-z3nwave",
    playerNickname: "Z3NWAVE",
    originState: "",
    destinationAlliance: "SWRD",
    theme: "Community Atmosphere",
    cardVariant: "signal",
    approvalStatus: "pending",
    testimonial:
      "Draft — pending player approval: Replace with Z3NWAVE's own perspective on the day-to-day atmosphere in SWRD and how members welcome newcomers into the group.",
    featured: false,
    isPlaceholder: true,
  },
  {
    id: "player-shiki",
    playerNickname: "Shiki",
    originState: "",
    destinationAlliance: "BoTH",
    theme: "Shared Achievements",
    cardVariant: "monolith",
    approvalStatus: "pending",
    testimonial:
      "Draft — pending player approval: Replace with Shiki's genuine story about a milestone or coordinated push achieved alongside BoTH and fellow State 778 alliances.",
    featured: true,
    isPlaceholder: true,
  },
  {
    id: "player-redrock",
    playerNickname: "REDROCK",
    originState: "",
    destinationAlliance: "SWRD",
    theme: "Competitive Spirit",
    cardVariant: "editorial",
    approvalStatus: "pending",
    testimonial:
      "Draft — pending player approval: Replace with REDROCK's genuine thoughts on competitive events, staying sharp under pressure, and pushing SWRD forward together.",
    featured: false,
    isPlaceholder: true,
  },
  {
    id: "player-lon3wolf3",
    playerNickname: "Lon3Wolf3",
    originState: "",
    destinationAlliance: "KoS",
    theme: "Teamwork",
    cardVariant: "dossier",
    approvalStatus: "pending",
    testimonial:
      "Draft — pending player approval: Replace with Lon3Wolf3's real take on coordination inside KoS, stepping up when teammates need backup, and playing as one unit.",
    featured: false,
    isPlaceholder: true,
  },
  {
    id: "player-burak",
    playerNickname: "Burak-",
    originState: "",
    destinationAlliance: "SWRD",
    theme: "Teamwork",
    cardVariant: "dossier",
    approvalStatus: "pending",
    testimonial:
      "Draft — pending player approval: Replace with Burak-'s own statement on rally planning, covering allies across time zones, and building steady trust inside SWRD.",
    featured: false,
    isPlaceholder: true,
  },
  {
    id: "player-mrspiteful",
    playerNickname: "MrSpiteful",
    originState: "",
    destinationAlliance: "KoS",
    theme: "Competitive Spirit",
    cardVariant: "signal",
    approvalStatus: "pending",
    testimonial:
      "Draft — pending player approval: Replace with MrSpiteful's authentic voice on rivalry nights, smart strategy, and the energy that keeps KoS competitive.",
    featured: false,
    isPlaceholder: true,
  },
  {
    id: "player-yovchev87",
    playerNickname: "Yovchev87",
    originState: "",
    destinationAlliance: "SWRD",
    theme: "Shared Achievements",
    cardVariant: "signal",
    approvalStatus: "pending",
    testimonial:
      "Draft — pending player approval: Replace with Yovchev87's real account of a memorable alliance goal reached together and the pride of contributing to SWRD's progress.",
    featured: false,
    isPlaceholder: true,
  },
  {
    id: "player-narym",
    playerNickname: "Nàrym",
    originState: "",
    destinationAlliance: "KoS",
    theme: "Community Atmosphere",
    cardVariant: "editorial",
    approvalStatus: "pending",
    testimonial:
      "Draft — pending player approval: Replace with Nàrym's genuine reflection on respect, humor, and the community spirit that keeps State 778 players connected.",
    featured: false,
    isPlaceholder: true,
  },
  {
    id: "player-southern-lights",
    playerNickname: "Southern Lights",
    originState: "",
    destinationAlliance: "KoS",
    theme: "Friendship",
    cardVariant: "dossier",
    approvalStatus: "pending",
    testimonial:
      "Draft — pending player approval: Replace with Southern Lights' own story about finding reliable friends in KoS and enjoying the game beyond the scoreboard.",
    featured: false,
    isPlaceholder: true,
  },
  {
    id: "player-averagejoe96",
    playerNickname: "AverageJoe96",
    originState: "",
    destinationAlliance: "DVSW",
    theme: "Community Atmosphere",
    cardVariant: "editorial",
    approvalStatus: "pending",
    testimonial:
      "Draft — pending player approval: Replace with AverageJoe96's real experience inside DVSW—from everyday teamwork to what makes State 778 stand out for players.",
    featured: false,
    isPlaceholder: true,
  },
  {
    id: "player-hatchet16",
    playerNickname: "HATCHET16",
    originState: "",
    destinationAlliance: "FLGN",
    theme: "Competitive Spirit",
    cardVariant: "dossier",
    approvalStatus: "pending",
    testimonial:
      "Draft — pending player approval: Replace with HATCHET16's authentic words on stepping up for FLGN, matching competitive drive with camaraderie, and fighting alongside State 778.",
    featured: false,
    isPlaceholder: true,
  },
];

export const FAQ_CATEGORIES: FaqCategory[] = [
  {
    id: "migration-basics",
    label: "Migration Basics",
    summary: "Overview of moving to State 778 and how this hub supports your planning.",
  },
  {
    id: "migration-tiers",
    label: "Migration Tiers",
    summary: "How the S1–S2 empirical tier calculator estimates your bracket.",
  },
  {
    id: "migration-passes",
    label: "Migration Passes",
    summary: "Editable reference notes on migration pass estimates and in-game confirmation.",
  },
  {
    id: "eligibility",
    label: "Eligibility",
    summary: "Placeholder guidance for state eligibility requirements once officially confirmed.",
  },
  {
    id: "alliance-selection",
    label: "Alliance Selection",
    summary: "How to compare alliances and reach the right recruitment contact.",
  },
  {
    id: "applications",
    label: "Applications",
    summary: "What happens after you calculate your tier and submit an application.",
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "faq-basics-1",
    category: "migration-basics",
    question: "What is PROTOCOL 778?",
    answer:
      "PROTOCOL 778 is the community recruitment hub for State 778 in Last Z: Survival. It helps prospective players orient themselves, estimate their S1–S2 migration tier, explore alliances, and submit a coordinated inquiry.",
    featured: true,
    isPlaceholder: false,
  },
  {
    id: "faq-basics-2",
    category: "migration-basics",
    question: "When is the next migration window?",
    answer:
      "Editable placeholder: migration dates are not published here until officially confirmed in game. Add the verified migration schedule once announced.",
    featured: false,
    isPlaceholder: true,
  },
  {
    id: "faq-tiers-1",
    category: "migration-tiers",
    question: "How accurate is the Migration Tier Calculator?",
    answer:
      "The calculator uses the empirical S1–S2 formula configured on this site to give you a planning estimate. It is not an official game formula—always treat the in-game migration screen as authoritative.",
    featured: true,
    isPlaceholder: false,
  },
  {
    id: "faq-tiers-2",
    category: "migration-tiers",
    question: "What if my score is close to a tier boundary?",
    answer:
      "When your estimate lands within 5M of a boundary (20M, 40M, or 100M), the calculator displays a proximity warning without altering your result. Verify your final tier directly in game before committing resources.",
    featured: false,
    isPlaceholder: false,
  },
  {
    id: "faq-passes-1",
    category: "migration-passes",
    question: "Are migration pass counts guaranteed?",
    answer:
      "The pass reference shown by the calculator (10 / 15 / 20 / 50) reflects the empirical S1–S2 tier mapping provided for this hub. Always confirm exact pass requirements inside Last Z: Survival during the live migration window.",
    featured: false,
    isPlaceholder: false,
  },
  {
    id: "faq-passes-2",
    category: "migration-passes",
    question: "Where should I add pass acquisition tips for players?",
    answer:
      "Editable placeholder: replace this answer with your state's approved guidance on how players should prepare migration passes ahead of an upcoming window.",
    featured: false,
    isPlaceholder: true,
  },
  {
    id: "faq-eligibility-1",
    category: "eligibility",
    question: "Which origin states are currently listed in the calculator?",
    answer:
      "The calculator currently includes origin states 769 through 784, excluding 778. Official migration brackets and eligibility rules are determined exclusively in game.",
    featured: false,
    isPlaceholder: false,
  },
  {
    id: "faq-eligibility-2",
    category: "eligibility",
    question: "What are State 778's alliance entry requirements?",
    answer:
      "Editable placeholder: insert your confirmed power expectations, activity guidelines, or state-level review criteria here once finalized by State 778 leadership.",
    featured: false,
    isPlaceholder: true,
  },
  {
    id: "faq-selection-1",
    category: "alliance-selection",
    question: "How do I choose the right alliance in State 778?",
    answer:
      "Explore the alliances gallery, review the historical snapshot overview, and use the recruitment contact directory below to speak with alliance contacts directly. If you are undecided, select 'Open to recommendations' in your application.",
    featured: true,
    isPlaceholder: false,
  },
  {
    id: "faq-selection-2",
    category: "alliance-selection",
    question: "Can a group of players apply together?",
    answer:
      "Editable placeholder: confirm how State 778 handles group migrations, squad sizes, and multi-player slot coordination, then update this answer for prospective teams.",
    featured: false,
    isPlaceholder: true,
  },
  {
    id: "faq-applications-1",
    category: "applications",
    question: "What information should I prepare before submitting?",
    answer:
      "Run the Migration Tier Calculator first so your origin state, in-game username, Discord handle, power breakdown, and estimated tier automatically attach to your application.",
    featured: false,
    isPlaceholder: false,
  },
  {
    id: "faq-applications-2",
    category: "applications",
    question: "How will coordinators follow up on my application?",
    answer:
      "Editable placeholder: add your confirmed review timeline and preferred follow-up channel (such as Discord DM or recruitment server ticket) so applicants know what to expect.",
    featured: false,
    isPlaceholder: true,
  },
];

/**
 * Editable central recruitment contact directory.
 * Populate real alliance tags, leader handles, Discord invites, and recruitment statuses.
 */
export const ALLIANCE_CONTACTS: AllianceContact[] = [
  {
    id: "alliance-slot-01",
    allianceCode: "A01",
    allianceName: "Alliance Slot 01 (Editable)",
    focusLabel: "Primary Focus — TBD",
    status: "Pending",
    contactLabel: "Recruitment Lead",
    contactHandle: "Discord handle pending",
    notes: "Update with real alliance tag, language/timezone focus, and verified recruitment contact details.",
    featured: true,
    isPlaceholder: true,
  },
  {
    id: "alliance-slot-02",
    allianceCode: "A02",
    allianceName: "Alliance Slot 02 (Editable)",
    focusLabel: "Primary Focus — TBD",
    status: "Pending",
    contactLabel: "Recruitment Lead",
    contactHandle: "Discord handle pending",
    notes: "Configure open/selective status and direct contact channel for interested candidates.",
    featured: false,
    isPlaceholder: true,
  },
  {
    id: "alliance-slot-03",
    allianceCode: "A03",
    allianceName: "Alliance Slot 03 (Editable)",
    focusLabel: "Primary Focus — TBD",
    status: "Pending",
    contactLabel: "Recruitment Lead",
    contactHandle: "Discord handle pending",
    notes: "Ready for alliance profile notes, event schedule highlights, and Discord invite link.",
    featured: false,
    isPlaceholder: true,
  },
  {
    id: "alliance-slot-04",
    allianceCode: "A04",
    allianceName: "Alliance Slot 04 (Editable)",
    focusLabel: "Primary Focus — TBD",
    status: "Pending",
    contactLabel: "Recruitment Lead",
    contactHandle: "Discord handle pending",
    notes: "Add confirmed contact info and preferred candidate tier notes once ready.",
    featured: false,
    isPlaceholder: true,
  },
  {
    id: "alliance-slot-05",
    allianceCode: "A05",
    allianceName: "Alliance Slot 05 (Editable)",
    focusLabel: "Primary Focus — TBD",
    status: "Pending",
    contactLabel: "Recruitment Lead",
    contactHandle: "Discord handle pending",
    notes: "Placeholder slot—additional alliances can be added or toggled via this configuration.",
    featured: false,
    isPlaceholder: true,
  },
  {
    id: "alliance-slot-06",
    allianceCode: "OPEN",
    allianceName: "State 778 General Coordination",
    focusLabel: "Undecided / Open Recommendations",
    status: "Open",
    contactLabel: "Central Intake",
    contactHandle: "Use application form below",
    contactHref: "#migration-application",
    notes: "Not sure which alliance fits best? Submit your profile and let coordinators help match you.",
    featured: true,
    isPlaceholder: false,
  },
];

export const CONVERSION_JOURNEY_STEPS: JourneyStep[] = [
  {
    id: "discover",
    stepNumber: "01",
    label: "DISCOVER",
    ctaText: "Discover State 778",
    description: "Meet the destination and community",
    href: "#community",
  },
  {
    id: "check",
    stepNumber: "02",
    label: "CHECK",
    ctaText: "Check Your Migration Tier",
    description: "Run the S1–S2 estimator",
    href: "#migration-center",
  },
  {
    id: "explore",
    stepNumber: "03",
    label: "EXPLORE",
    ctaText: "Explore Alliances",
    description: "Browse the State 778 lineup",
    href: "#gallery",
  },
  {
    id: "select",
    stepNumber: "04",
    label: "SELECT",
    ctaText: "Find Your Alliance",
    description: "Reach alliance contacts",
    href: "#recruitment",
  },
  {
    id: "apply",
    stepNumber: "05",
    label: "APPLY",
    ctaText: "Submit Your Application",
    description: "Send your recruitment profile",
    href: "#migration-application",
  },
];

export const DEFAULT_PROTOCOL_CONTENT: ProtocolContentData = {
  sectionVisibility: SECTION_VISIBILITY,
  siteSettings: SITE_SETTINGS,
  hero: HERO_CONTENT,
  statement: STATEMENT_CONTENT,
  planSteps: PLAN_STEPS_CONTENT,
  journeySteps: CONVERSION_JOURNEY_STEPS,
  communityShowcase: COMMUNITY_SHOWCASE,
  alliancesGallery: ALLIANCES_GALLERY_CONTENT,
  tierReference: TIER_REFERENCE_CONTENT,
  migrationCenter: MIGRATION_CENTER_HEADER,
  playerStories: PLAYER_STORIES,
  metricsOverview: METRICS_OVERVIEW_CONTENT,
  faqCategories: FAQ_CATEGORIES,
  faqItems: FAQ_ITEMS,
  allianceContacts: ALLIANCE_CONTACTS,
  contactCard: CONTACT_CARD_CONTENT,
};
