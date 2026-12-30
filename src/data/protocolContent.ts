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

export type PlayerStory = {
  id: string;
  playerNickname: string;
  originState: string;
  destinationAlliance: string;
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
    imageSrc: "photo://futuristic sci fi orbital command center panoramic dark navy ice blue lighting",
    imageAlt: "Cinematic futuristic command center representing State 778 coordination",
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
      imageSrc: "photo://futuristic dark sci fi briefing room holographic table moody blue lighting",
      imageAlt: "Dark futuristic briefing room for alliance coordination",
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
      imageSrc: "photo://sci fi tactical strategy map dark room glowing ice blue lines",
      imageAlt: "Tactical strategy display illuminated in cool blue light",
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
      imageSrc: "photo://futuristic steel architecture corridor dark navy atmospheric light beams",
      imageAlt: "Futuristic steel corridor with atmospheric blue lighting",
      featured: false,
    },
  ] satisfies CommunityPillar[],
};

/**
 * Editable placeholders for real player testimonials.
 * Do not replace with fabricated quotes — populate only with verified player submissions.
 */
export const PLAYER_STORIES: PlayerStory[] = [
  {
    id: "story-slot-01",
    playerNickname: "Player Nickname Placeholder",
    originState: "Origin State — TBD",
    destinationAlliance: "Destination Alliance — TBD",
    testimonial:
      "Placeholder for a verified player migration story. Add the commander's real experience moving to State 778, how they chose their alliance, and what stood out during onboarding.",
    featured: true,
    isPlaceholder: true,
  },
  {
    id: "story-slot-02",
    playerNickname: "Player Nickname Placeholder",
    originState: "Origin State — TBD",
    destinationAlliance: "Destination Alliance — TBD",
    testimonial:
      "Placeholder for a real alliance member quote. Include optional portrait imagery, origin state, destination alliance, and authentic feedback once approved by the player.",
    featured: false,
    isPlaceholder: true,
  },
  {
    id: "story-slot-03",
    playerNickname: "Player Nickname Placeholder",
    originState: "Origin State — TBD",
    destinationAlliance: "Destination Alliance — TBD",
    testimonial:
      "Placeholder for a group or solo migration reflection. Keep entries concise, honest, and directly sourced from State 778 community members.",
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
