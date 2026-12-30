export type SectionVisibility = {
  communityShowcase: boolean;
  playerStories: boolean;
  faqGuide: boolean;
  conversionJourney: boolean;
  recruitmentDirectory: boolean;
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

export type FaqCategoryId =
  | "migration-basics"
  | "migration-tiers"
  | "migration-passes"
  | "eligibility"
  | "alliance-selection"
  | "applications";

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
  communityShowcase: CommunityShowcaseContent;
  playerStories: PlayerStory[];
  faqCategories: FaqCategory[];
  faqItems: FaqItem[];
  allianceContacts: AllianceContact[];
  journeySteps: JourneyStep[];
};

/**
 * Editable Phase 4 configuration for PROTOCOL 778.
 * Toggle section visibility, featured flags, and update real community content,
 * player stories, FAQ entries, and alliance contacts here or via /admin.
 */
export const SECTION_VISIBILITY: SectionVisibility = {
  communityShowcase: true,
  playerStories: true,
  faqGuide: true,
  conversionJourney: true,
  recruitmentDirectory: true,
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
      imageSrc: "https://img.b2bpic.net/free-photo/data-security-professional-work-monitoring-analysis_23-2151966680.jpg",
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
      imageSrc: "https://img.b2bpic.net/free-photo/expert-engineer-designs-complex-circuit-board-connections-generated-by-ai_188544-24553.jpg",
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
      imageSrc: "https://img.b2bpic.net/free-photo/escalator-floating-garden-observatory-building_1203-2262.jpg",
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
  communityShowcase: COMMUNITY_SHOWCASE,
  playerStories: PLAYER_STORIES,
  faqCategories: FAQ_CATEGORIES,
  faqItems: FAQ_ITEMS,
  allianceContacts: ALLIANCE_CONTACTS,
  journeySteps: CONVERSION_JOURNEY_STEPS,
};
