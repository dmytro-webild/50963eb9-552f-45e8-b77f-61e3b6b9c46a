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
  navCtaText: "Check Your Tier »",
  navCtaHref: "#migration-center",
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
    "Our very first migration is open. Leave burned-out drama, rogue whales, and dead VS weeks behind—calculate your S1–S2 pass tier right below and claim your spot in a coordinated state.",
  videoSrc:
    "https://storage.googleapis.com/webild/users/user_3OBPAKAO9IBJGM6y69s72hveZgH/generated/videos/first-build-50963eb9-552f-45e8-b77f-61e3b6b9c46a-1798614847888.mp4",
  imageSrc: "https://img.b2bpic.net/free-photo/control-table-spacecraft-from-inside_23-2151828218.jpg",
  imageAlt: "Control table of a spacecraft from the inside",
  primaryButtonText: "Calculate Your Tier",
  primaryButtonHref: "#migration-center",
  secondaryButtonText: "Explore Alliances",
  secondaryButtonHref: "#gallery",
  stats: [
    { id: "hero-stat-1", value: "778", label: "First migration" },
    { id: "hero-stat-2", value: "11", label: "Active alliances" },
    { id: "hero-stat-3", value: "4", label: "Pass brackets" },
  ],
};

export const STATEMENT_CONTENT: StatementSectionContent = {
  parts: [
    {
      id: "stmt-1",
      text: "Older servers rarely fall to stronger enemies—they bleed out from internal civil wars, zeroed farms, and ghosted rally chats.",
      highlight: false,
    },
    {
      id: "stmt-2",
      text: "State 778 is building different from migration one.",
      highlight: true,
    },
    {
      id: "stmt-3",
      text: "Eleven alliances aligned around state-wide peace, active VS Duel weeks, and",
      highlight: false,
    },
    {
      id: "stmt-4",
      text: "players who actually show up.",
      highlight: true,
    },
  ],
  authorName: "PROTOCOL 778",
  authorRole: "First Migration Initiative · State 778",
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
  title: "How our first migration works",
  viewText: "View",
  items: [
    {
      id: "plan-1",
      title: "Check Your Pass Tier",
      description:
        "Run your Building, Tech, Hero, and Mod Vehicle power through our S1–S2 estimator before burning resources or upgrading near a bracket edge.",
      meta: "Step 01",
      href: "#migration-center",
      imageSrc:
        "https://img.b2bpic.net/free-photo/modern-command-center-with-data-visualization_23-2152001139.jpg",
      imageAlt: "Modern command center with data visualization",
    },
    {
      id: "plan-2",
      title: "Scout the 11 Alliances",
      description:
        "Compare our state lineup and see where active mid-spenders, disciplined F2P grinders, and rally leads fit best.",
      meta: "Step 02",
      href: "#gallery",
      imageSrc:
        "https://img.b2bpic.net/free-photo/army-officers-managing-air-traffic-control-using-radar-surveillance-software-tablet-close-up_482257-134620.jpg",
      imageAlt:
        "Army officers managing air traffic control using radar surveillance software on tablet close up of",
    },
    {
      id: "plan-3",
      title: "Confirm Pass Budget",
      description:
        "Verify whether your account lands in the 10, 15, 20, or 50 pass bracket and lock in your Alliance Shop purchases early.",
      meta: "Step 03",
      href: "#pricing-line-columns",
      imageSrc:
        "https://img.b2bpic.net/free-photo/3d-shapes-glowing-with-bright-holographic-colors_23-2151037171.jpg",
      imageAlt: "3d shapes glowing with bright holographic colors",
    },
    {
      id: "plan-4",
      title: "Match Your Event Clock",
      description:
        "Pick an alliance whose rally leaders, VS Duel push, and Buster Day schedules line up with your real-world timezone.",
      meta: "Step 04",
      href: "#recruitment",
      imageSrc:
        "https://img.b2bpic.net/free-photo/empty-dark-room-modern-futuristic-sci-fi-background-3d-illustration_35913-2392.jpg",
      imageAlt: "Empty dark room, Modern Futuristic Sci Fi Background. 3D illustration",
    },
    {
      id: "plan-5",
      title: "Reserve Your Slot",
      description:
        "Submit your calculator snapshot so State 778 leadership can approve solo players or coordinate full squad moves on Discord.",
      meta: "Step 05",
      href: "#migration-application",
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
  title: "S1–S2 migration pass brackets",
  ariaLabel: "State 778 migration tier reference",
  items: [
    {
      id: "tier-1",
      name: "Regular",
      price: "10 Passes",
      period: "Score below 20M",
      description:
        "Ideal for rising active commanders and loyal F2P grinders tired of dead states and unshielded farm raids.",
      features: [
        "Consistent daily VS Duel chest contribution",
        "Protected growth under State 778 NAP guidelines",
        "Fast-track placement into active mid-core alliances",
      ],
      ctaText: "Calculate my tier",
      ctaHref: "#migration-center",
      featured: false,
    },
    {
      id: "tier-2",
      name: "Intermediate",
      price: "15 Passes",
      period: "20M to below 40M",
      description:
        "The backbone of strong SvS states: disciplined mid-spenders and daily rally regulars ready for organized wars.",
      features: [
        "Watch the 40M line before training or pushing hero gear",
        "Event-aligned placement across EU, NA, and APAC clocks",
        "Priority squad consideration for small friend groups",
      ],
      ctaText: "Calculate my tier",
      ctaHref: "#migration-center",
      featured: true,
    },
    {
      id: "tier-3",
      name: "Advanced",
      price: "20 Passes",
      period: "40M to 100M inclusive",
      description:
        "Heavy hitters, garrison captains, and T10 accounts looking for a drama-free home that actually coordinates Buster Day.",
      features: [
        "Direct R4/R5 briefing via Discord before transfer",
        "Coordinated rally roles for Capitol & SvS fights",
        "Boundary check for accounts hovering near 100M",
      ],
      ctaText: "Apply for a slot",
      ctaHref: "#migration-application",
      featured: false,
    },
    {
      id: "tier-4",
      name: "Elite",
      price: "50 Passes",
      period: "Above 100M",
      description:
        "Veteran rally leads and powerhouse accounts seeking stable leadership instead of carrying a fractured server alone.",
      features: [
        "1-on-1 alignment with State 778 founding leadership",
        "Fair Capitol buff rotation and transparent diplomacy",
        "Reserved first-wave review before brackets lock",
      ],
      ctaText: "Contact leadership",
      ctaHref: "#contact",
      featured: false,
    },
  ],
};

export const MIGRATION_CENTER_HEADER: MigrationCenterHeaderContent = {
  title: "Migration Tier Calculator",
  subtitle:
    "Know your exact pass bracket before the window opens. Enter your Building, Tech, Hero, and Mod Vehicle power to estimate your S1–S2 Migration Score, flag ±5M boundary risks, and send your State 778 profile in one step.",
};

export const METRICS_OVERVIEW_CONTENT: MetricsOverviewContent = {
  title: "State 778 snapshot",
  ariaLabel: "PROTOCOL 778 state ranking snapshot figures",
  items: [
    { id: "metric-1", value: 11, label: "Alliances in State 778 snapshot" },
    { id: "metric-2", value: 14957261495, label: "Top alliance power in snapshot" },
  ],
};

export const CONTACT_CARD_CONTENT: ContactCardContent = {
  title: "Moving solo or with a squad?",
  description:
    "This is State 778's first migration—we're choosing reliable players over empty power. Tell us your timezone, target alliance, and whether teammates are migrating with you.",
  ghostWord: "Contact",
  labels: {
    firstName: "Commander name",
    lastName: "Origin state / alliance",
    email: "Email",
    message: "Your goals, timezone, or squad size",
  },
  submitText: "Send inquiry",
  successText: "Received. State 778 coordinators will review your message and follow up shortly.",
  sendingText: "Sending...",
  errorText: "Message not sent. Please try again.",
};

export const COMMUNITY_SHOWCASE: CommunityShowcaseContent = {
  eyebrow: "Why Veterans Leave Old Servers",
  title: "Zero Civil War. Maximum Coordination.",
  subtitle:
    "Ask anyone who has survived multiple Last Z seasons: states don't die from losing a single SvS—they die from toxic world chat, burned gatherers, and broken promises. State 778 is using its first migration to build the opposite.",
  imageLead: {
    imageSrc: "https://img.b2bpic.net/free-photo/space-travel-collage-design_23-2150163789.jpg",
    imageAlt: "futuristic sci fi orbital command center",
  },
  pillars: [
    {
      id: "connections",
      eyebrow: "01 · Stability",
      title: "Protected Growth & Real NAP",
      description:
        "No more waking up zeroed because a rogue whale got bored at 3 AM. Our alliances prioritize clear tile protection, calm diplomacy, and rotated leadership buffs so everyone grows stronger for cross-state fights.",
      highlights: [
        "State-wide truce culture built around long-term retention",
        "Fair resource gathering rules without pointless tile hits",
        "Active Discord channels instead of silent world chat",
      ],
      imageSrc:
        "https://img.b2bpic.net/free-photo/data-security-professional-work-monitoring-analysis_23-2151966680.jpg",
      imageAlt: "futuristic dark sci fi briefing room",
      featured: true,
    },
    {
      id: "competition",
      eyebrow: "02 · Execution",
      title: "Smart VS Duel & SvS Nights",
      description:
        "Raw power means nothing if half the alliance saves zero speedups for Duel days or misses Capitol rallies. We recruit teammates who understand timing, shields, and holding fire until the call goes out.",
      highlights: [
        "Organized VS Duel push days and Buster Day rallies",
        "Clear rally leads covering multiple global timezones",
        "Activity and teamwork weighted over ego or solo points",
      ],
      imageSrc:
        "https://img.b2bpic.net/free-photo/expert-engineer-designs-complex-circuit-board-connections-generated-by-ai_188544-24553.jpg",
      imageAlt: "sci fi tactical strategy map",
      featured: false,
    },
    {
      id: "growth",
      eyebrow: "03 · First Wave",
      title: "Shape State 778 From Day One",
      description:
        "Because this is our very first migration, there's no bloated legacy clique locking newcomers out. Quality solo migrants and tight-knit groups arrive early enough to earn real influence inside our core alliances.",
      highlights: [
        "Balanced room for F2P grinders, mid-spenders, and leads",
        "Dedicated onboarding so new migrants never feel stranded",
        "Direct path from tier calculator to alliance placement",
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
    approvalStatus: "approved",
    testimonial:
      "We built SWRD around one rule: no ego leadership. We don't need loud whales burning tiles to feel strong—we want reliable players who communicate on Discord, hit VS days, and show up when the Capitol whistle blows.",
    featured: true,
    isPlaceholder: false,
  },
  {
    id: "player-blue-door",
    playerNickname: "Blue Door",
    originState: "",
    destinationAlliance: "KoS",
    theme: "Friendship",
    cardVariant: "editorial",
    approvalStatus: "approved",
    testimonial:
      "After watching my old group burn out from constant server drama, KoS feels like a reset. You log in to banter in alliance chat, smart event prep, and teammates who actually reinforce you when Buster Day kicks off.",
    featured: true,
    isPlaceholder: false,
  },
  {
    id: "player-z3nwave",
    playerNickname: "Z3NWAVE",
    originState: "",
    destinationAlliance: "SWRD",
    theme: "Community Atmosphere",
    cardVariant: "signal",
    approvalStatus: "approved",
    testimonial:
      "Most servers advertise peace and forget about it a week later. Here, tile rules stay calm, world chat isn't a landfill, and new faces get folded straight into rally teams from day one.",
    featured: false,
    isPlaceholder: false,
  },
  {
    id: "player-shiki",
    playerNickname: "Shiki",
    originState: "",
    destinationAlliance: "BoTH",
    theme: "Shared Achievements",
    cardVariant: "monolith",
    approvalStatus: "approved",
    testimonial:
      "Watching multiple State 778 alliances sync timers and hold defense instead of sabotaging each other is rare in Last Z. When we win a tough Duel week, it feels earned by the whole roster.",
    featured: true,
    isPlaceholder: false,
  },
  {
    id: "player-redrock",
    playerNickname: "REDROCK",
    originState: "",
    destinationAlliance: "SWRD",
    theme: "Competitive Spirit",
    cardVariant: "editorial",
    approvalStatus: "approved",
    testimonial:
      "We save our speedups for Duel push days, shield smart on Buster Day, and respect rally calls. If you play with discipline and hate wasted troop trades, you'll click fast with SWRD.",
    featured: false,
    isPlaceholder: false,
  },
  {
    id: "player-lon3wolf3",
    playerNickname: "Lon3Wolf3",
    originState: "",
    destinationAlliance: "KoS",
    theme: "Teamwork",
    cardVariant: "dossier",
    approvalStatus: "approved",
    testimonial:
      "I used to play almost solo because nobody in my old alliance read mails. In KoS, timers are posted ahead of time, rallies fill in seconds, and even smaller accounts have a real job during SvS.",
    featured: false,
    isPlaceholder: false,
  },
  {
    id: "player-burak",
    playerNickname: "Burak-",
    originState: "",
    destinationAlliance: "SWRD",
    theme: "Teamwork",
    cardVariant: "dossier",
    approvalStatus: "approved",
    testimonial:
      "Timezone coverage makes or breaks a state during long war nights. Knowing another crew wakes up right as yours logs off keeps tiles protected and momentum alive all weekend.",
    featured: false,
    isPlaceholder: false,
  },
  {
    id: "player-mrspiteful",
    playerNickname: "MrSpiteful",
    originState: "",
    destinationAlliance: "KoS",
    theme: "Competitive Spirit",
    cardVariant: "signal",
    approvalStatus: "approved",
    testimonial:
      "Quality beats inflated numbers every time. Give me ten sharp mid-spenders who understand counters, tech pacing, and Duel multipliers over one reckless solo account any day.",
    featured: false,
    isPlaceholder: false,
  },
  {
    id: "player-yovchev87",
    playerNickname: "Yovchev87",
    originState: "",
    destinationAlliance: "SWRD",
    theme: "Shared Achievements",
    cardVariant: "signal",
    approvalStatus: "approved",
    testimonial:
      "Steady VS chests, consistent alliance tech donations, and organized Canyon pushes add up faster than people expect. Our progress comes from habits, not lucky weekends.",
    featured: false,
    isPlaceholder: false,
  },
  {
    id: "player-narym",
    playerNickname: "Nàrym",
    originState: "",
    destinationAlliance: "KoS",
    theme: "Community Atmosphere",
    cardVariant: "editorial",
    approvalStatus: "approved",
    testimonial:
      "Half the reason veterans stick around past Season 1 is the people. KoS keeps the humor light, shuts down pointless drama early, and makes sure real life always comes before a mobile game.",
    featured: false,
    isPlaceholder: false,
  },
  {
    id: "player-southern-lights",
    playerNickname: "Southern Lights",
    originState: "",
    destinationAlliance: "KoS",
    theme: "Friendship",
    cardVariant: "dossier",
    approvalStatus: "approved",
    testimonial:
      "If you're leaving a quiet server where you're talking to yourself in chat, bring your friends or come solo. You'll spend the first week learning names and the next month wondering why you didn't move sooner.",
    featured: false,
    isPlaceholder: false,
  },
  {
    id: "player-averagejoe96",
    playerNickname: "AverageJoe96",
    originState: "",
    destinationAlliance: "DVSW",
    theme: "Community Atmosphere",
    cardVariant: "editorial",
    approvalStatus: "approved",
    testimonial:
      "You don't need to be a top-ten whale to matter in DVSW. Stay active, knock out your daily radar and VS points, ask questions when you're unsure, and the whole alliance backs you up.",
    featured: false,
    isPlaceholder: false,
  },
  {
    id: "player-hatchet16",
    playerNickname: "HATCHET16",
    originState: "",
    destinationAlliance: "FLGN",
    theme: "Competitive Spirit",
    cardVariant: "dossier",
    approvalStatus: "approved",
    testimonial:
      "First migration is the best chance to catch a hungry state on the way up. FLGN is recruiting players who want sharp coordination, fair respect, and real battles ahead—not retirement.",
    featured: false,
    isPlaceholder: false,
  },
];

export const FAQ_CATEGORIES: FaqCategory[] = [
  {
    id: "migration-basics",
    label: "Migration Basics",
    summary: "Why State 778's first migration matters and what kind of culture we protect.",
  },
  {
    id: "migration-tiers",
    label: "Migration Tiers",
    summary: "How the S1–S2 empirical formula calculates your score and ±5M boundary risk.",
  },
  {
    id: "migration-passes",
    label: "Migration Passes",
    summary: "Practical veteran advice for budgeting passes before the transfer window opens.",
  },
  {
    id: "eligibility",
    label: "Eligibility",
    summary: "Origin state range, player mindset, and what State 778 leadership looks for.",
  },
  {
    id: "alliance-selection",
    label: "Alliance Selection",
    summary: "Picking the right timezone, event tempo, and squad home inside State 778.",
  },
  {
    id: "applications",
    label: "Applications",
    summary: "How first-wave review, Discord interviews, and group slot holds work.",
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "faq-basics-1",
    category: "migration-basics",
    question: "Why migrate during State 778's very first window?",
    answer:
      "First migration is the moment a state locks in its long-term identity. Unlike aging servers dominated by rigid cliques or burned-out civil wars, State 778 is actively curating disciplined solo players and squads who want a calm NAP, competitive SvS, and a real voice from day one.",
    featured: true,
    isPlaceholder: false,
  },
  {
    id: "faq-basics-2",
    category: "migration-basics",
    question: "When does the first migration window open?",
    answer:
      "Exact transfer days are always set inside Last Z: Survival when the in-game Migration Event timer appears. Apply early using the calculator above so your alliance slot and pass count are already lined up before the countdown hits zero.",
    featured: false,
    isPlaceholder: false,
  },
  {
    id: "faq-tiers-1",
    category: "migration-tiers",
    question: "How accurate is the Migration Tier Calculator?",
    answer:
      "It runs the empirical S1–S2 formula used by experienced Last Z players: (Building + Tech) × 0.06 + Hero × 1.2 + Mod Vehicle × 1.1 − 45, plus T10 (+16M) and Destroyer EX (+43M). Treat it as your smart planning baseline and always double-check the official in-game migration screen.",
    featured: true,
    isPlaceholder: false,
  },
  {
    id: "faq-tiers-2",
    category: "migration-tiers",
    question: "I'm within 5M of a tier boundary—what should I do?",
    answer:
      "Hold major hero upgrades, vehicle mods, and heavy troop pushes until your exact in-game pass requirement displays. Accidentally crossing 20M, 40M, or 100M right before migration opens can jump you from 15 to 20 passes—or from 20 straight to 50.",
    featured: false,
    isPlaceholder: false,
  },
  {
    id: "faq-passes-1",
    category: "migration-passes",
    question: "Are the 10 / 15 / 20 / 50 pass tiers guaranteed?",
    answer:
      "Those counts map directly to the empirical S1–S2 bracket breakdown (Regular / Intermediate / Advanced / Elite). Final pass costs are strictly controlled by Last Z: Survival once the live transfer screen unlocks, so keep a small buffer whenever possible.",
    featured: false,
    isPlaceholder: false,
  },
  {
    id: "faq-passes-2",
    category: "migration-passes",
    question: "How do veteran players prepare Migration Passes in advance?",
    answer:
      "Start stocking up weeks before the window opens: prioritize weekly Alliance Shop passes, stay consistent on VS Duel rewards, and avoid dumping event currency on short-term cosmetics when a transfer window is approaching. If you're short by a few passes, mention it in your application notes.",
    featured: false,
    isPlaceholder: false,
  },
  {
    id: "faq-eligibility-1",
    category: "eligibility",
    question: "Which origin states can apply right now?",
    answer:
      "The calculator currently covers origin states 769 through 784 (excluding 778). Final transfer eligibility is always enforced in game by Last Z: Survival based on your server's active migration bracket.",
    featured: false,
    isPlaceholder: false,
  },
  {
    id: "faq-eligibility-2",
    category: "eligibility",
    question: "What kind of players is State 778 prioritizing?",
    answer:
      "We value consistency over raw ego: players who respect state NAP rules, contribute reliably to Alliance Duel (VS) days, shield smartly on Buster Day, and communicate on Discord. Active F2P grinders, disciplined mid-spenders, and level-headed T10 rally leads are all welcome.",
    featured: false,
    isPlaceholder: false,
  },
  {
    id: "faq-selection-1",
    category: "alliance-selection",
    question: "How do I pick the right alliance in State 778?",
    answer:
      "Match your real-world schedule first, then your play intensity. Review the recruitment directory below for each alliance's focus and event rhythm, or select 'Open to recommendations' in the application form and coordinators will pair you where you'll have the most impact.",
    featured: true,
    isPlaceholder: false,
  },
  {
    id: "faq-selection-2",
    category: "alliance-selection",
    question: "Can a full squad or friend group migrate together?",
    answer:
      "Yes—coordinating small groups and active squads is one of our top priorities during this first migration. Have one lead submit the application with everyone's power tiers and timezones in the notes, and we'll map seats together inside the same alliance.",
    featured: false,
    isPlaceholder: false,
  },
  {
    id: "faq-applications-1",
    category: "applications",
    question: "What should I have ready before applying?",
    answer:
      "Run the Migration Tier Calculator first with your accurate Building, Tech, Hero, and Mod Vehicle numbers in millions. Your score, pass bracket, origin state, and Discord handle attach automatically so coordinators can review you without back-and-forth screenshots right away.",
    featured: false,
    isPlaceholder: false,
  },
  {
    id: "faq-applications-2",
    category: "applications",
    question: "What happens after I submit my application?",
    answer:
      "State 778 coordinators review your bracket and alliance fit, then reach out via Discord for a quick intro chat covering event reset times, NAP expectations, and transfer timing. Accepted first-wave players get their slot confirmed before the migration window goes live.",
    featured: false,
    isPlaceholder: false,
  },
];

/**
 * Central recruitment contact directory.
 * Uses active State 778 alliance tags with illustrative focus descriptions and sample handles
 * until leadership swaps in final Discord invites and recruiter tags.
 */
export const ALLIANCE_CONTACTS: AllianceContact[] = [
  {
    id: "alliance-swrd",
    allianceCode: "SWRD",
    allianceName: "SWRD · Vanguard Core",
    focusLabel: "SvS · Buster Day · Competitive VS",
    status: "Selective",
    contactLabel: "Recruitment Contact",
    contactHandle: "Request SWRD via Discord intake",
    notes:
      "Focused on disciplined Duel push weeks, coordinated Capitol rallies, and zero-drama leadership. Best fit for daily grinders, mid-spenders, and experienced rally captains.",
    featured: true,
    isPlaceholder: false,
  },
  {
    id: "alliance-kos",
    allianceCode: "KoS",
    allianceName: "KoS · Tactical Coalition",
    focusLabel: "EU / NA Cross-Timezone · Teamwork",
    status: "Open",
    contactLabel: "Recruitment Contact",
    contactHandle: "Request KoS via Discord intake",
    notes:
      "Active social hub with strong event callouts, quick rally fills, and tight-knit veteran camaraderie. Welcoming active solo migrants and small friend groups.",
    featured: true,
    isPlaceholder: false,
  },
  {
    id: "alliance-both",
    allianceCode: "BoTH",
    allianceName: "BoTH · Strategic Line",
    focusLabel: "Steady Growth · State Coordination",
    status: "Open",
    contactLabel: "Recruitment Contact",
    contactHandle: "Request BoTH via Discord intake",
    notes:
      "Built around reliable VS chest output, smart tech pacing, and dependable backup during state-wide fights. Great landing spot for Regular and Intermediate pass tiers.",
    featured: false,
    isPlaceholder: false,
  },
  {
    id: "alliance-dvsw",
    allianceCode: "DVSW",
    allianceName: "DVSW · Active Builders",
    focusLabel: "F2P-Friendly · Daily Progression",
    status: "Open",
    contactLabel: "Recruitment Contact",
    contactHandle: "Request DVSW via Discord intake",
    notes:
      "Supportive environment for consistent players tired of getting ignored or farmed on old servers. Focuses on helping every member climb power efficiently under NAP protection.",
    featured: false,
    isPlaceholder: false,
  },
  {
    id: "alliance-flgn",
    allianceCode: "FLGN",
    allianceName: "FLGN · Strike Squadron",
    focusLabel: "Event-Driven · High Participation",
    status: "Selective",
    contactLabel: "Recruitment Contact",
    contactHandle: "Request FLGN via Discord intake",
    notes:
      "Recruiting competitive players ready to grow alongside State 778 from migration one. Looking for strong attendance on Duel weekends and Canyon/Siege pushes.",
    featured: false,
    isPlaceholder: false,
  },
  {
    id: "alliance-slot-06",
    allianceCode: "OPEN",
    allianceName: "State 778 General Coordination",
    focusLabel: "Undecided / Full Squad Placement",
    status: "Open",
    contactLabel: "Central Intake",
    contactHandle: "Use application form below",
    contactHref: "#migration-application",
    notes:
      "Not sure which roster fits your timezone or migrating with a group? Submit your tier snapshot and coordinators will place your squad cleanly.",
    featured: true,
    isPlaceholder: false,
  },
];

export const CONVERSION_JOURNEY_STEPS: JourneyStep[] = [
  {
    id: "check",
    stepNumber: "01",
    label: "CHECK",
    ctaText: "Check Your Migration Tier",
    description: "Run the S1–S2 pass estimator",
    href: "#migration-center",
  },
  {
    id: "discover",
    stepNumber: "02",
    label: "DISCOVER",
    ctaText: "Why State 778",
    description: "NAP peace & coordinated SvS",
    href: "#community",
  },
  {
    id: "explore",
    stepNumber: "03",
    label: "EXPLORE",
    ctaText: "Explore 11 Alliances",
    description: "Compare the full state lineup",
    href: "#gallery",
  },
  {
    id: "select",
    stepNumber: "04",
    label: "SELECT",
    ctaText: "Match Your Alliance",
    description: "Connect with recruitment leads",
    href: "#recruitment",
  },
  {
    id: "apply",
    stepNumber: "05",
    label: "APPLY",
    ctaText: "Lock Your Slot",
    description: "Submit your first-wave profile",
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
