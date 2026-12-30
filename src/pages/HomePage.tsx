import HeroStatsTakeoverMedia from "@/components/sections/hero/HeroStatsTakeoverMedia";
import StatementHighlightQuote from "@/components/sections/statement/StatementHighlightQuote";
import FeaturesRideAlongRows from "@/components/sections/features/FeaturesRideAlongRows";
import ConversionJourneyStrip from "@/components/sections/cta/ConversionJourneyStrip";
import CommunityShowcase from "@/components/sections/community/CommunityShowcase";
import GalleryRadialArc from "@/components/sections/gallery/GalleryRadialArc";
import PricingLineColumns from "@/components/sections/pricing/PricingLineColumns";
import MigrationIntelligenceCenter from "@/components/sections/migration/MigrationIntelligenceCenter";
import PlayerStories from "@/components/sections/testimonials/PlayerStories";
import MetricsOdometerColumns from "@/components/sections/metrics/MetricsOdometerColumns";
import FaqMigrationGuide from "@/components/sections/faq/FaqMigrationGuide";
import AllianceRecruitmentContact from "@/components/sections/contact/AllianceRecruitmentContact";
import ContactGhostWordCard from "@/components/sections/contact/ContactGhostWordCard";
import { useProtocolContent } from "@/context/useProtocolContent";

export default function HomePage() {
  const { content } = useProtocolContent();
  const {
    sectionVisibility,
    communityShowcase,
    journeySteps,
    playerStories,
    faqCategories,
    faqItems,
    allianceContacts,
  } = content;

  return (
    <>
      <div id="home" data-webild-section="HeroStatsTakeoverMedia" data-webild-section-id="HeroStatsTakeoverMedia-1" data-section="home">
        <HeroStatsTakeoverMedia videoSrc="https://storage.googleapis.com/webild/users/user_3OBPAKAO9IBJGM6y69s72hveZgH/generated/videos/first-build-50963eb9-552f-45e8-b77f-61e3b6b9c46a-1798614847888.mp4"
          title="PROTOCOL 778"
          description="Your next move starts here. Discover your next destination. Explore eleven unique alliances. Find your place in State 778."
          stats={[
            {
              value: "778",
              label: "Target state"
            },
            {
              value: "11",
              label: "Alliances"
            },
            {
              value: "3",
              label: "Tier references"
            }
          ]}
          imageSrc="https://img.b2bpic.net/free-photo/control-table-spacecraft-from-inside_23-2151828218.jpg"
          imageAlt="Control table of a spacecraft from the inside"
          primaryButton={{
            text: "Discover State 778",
            href: "#statement-highlight-quote-1"
          }}
          secondaryButton={{
            text: "Find your alliance",
            href: "#gallery"
          }}
        />
      </div>

      <div id="statement-highlight-quote-1" data-webild-section="StatementHighlightQuote" data-webild-section-id="StatementHighlightQuote-1" data-section="statement-highlight-quote-1">
        <StatementHighlightQuote
          parts={[
            {
              text: "One state, eleven alliances, one destination. State 778 brings eleven distinct groups together in Last Z: Survival,"
            },
            {
              text: "presented side by side.",
              highlight: true
            },
            {
              text: "Review the supplied historical snapshot, compare your options, and follow a direct path from"
            },
            {
              text: "discovery to migration.",
              highlight: true
            }
          ]}
          author={{
            name: "PROTOCOL 778",
            role: "State 778 hub"
          }}
          photos={[
            {
              imageSrc: "https://img.b2bpic.net/free-photo/control-table-spacecraft_23-2151828247.jpg",
              imageAlt: "Control table of a spacecraft"
            },
            {
              imageSrc: "https://img.b2bpic.net/free-photo/world-map-installed-wall-with-purple-neon-lights-dark-room_140725-8481.jpg",
              imageAlt: "World map installed on the wall with purple neon lights in the dark room"
            }
          ]}
        />
      </div>

      <div id="services" data-webild-section="FeaturesRideAlongRows" data-webild-section-id="FeaturesRideAlongRows-1" data-section="services" data-scene>
        <FeaturesRideAlongRows
          title="Plan your move to State 778"
          items={[
            {
              title: "Discover",
              description: "Get oriented with State 778 as one coordinated destination.",
              meta: "Step 01",
              href: "#statement-highlight-quote-1",
              imageSrc: "https://img.b2bpic.net/free-photo/modern-command-center-with-data-visualization_23-2152001139.jpg",
              imageAlt: "Modern command center with data visualization"
            },
            {
              title: "Explore",
              description: "Browse all eleven alliances and compare their historical ranking snapshots.",
              meta: "Step 02",
              href: "#gallery",
              imageSrc: "https://img.b2bpic.net/free-photo/army-officers-managing-air-traffic-control-using-radar-surveillance-software-tablet-close-up_482257-134620.jpg",
              imageAlt: "Army officers managing air traffic control using radar surveillance software on tablet close up of"
            },
            {
              title: "Assess",
              description: "Review migration requirements and alliance profiles.",
              meta: "Step 03",
              href: "#pricing-line-columns",
              imageSrc: "https://img.b2bpic.net/free-photo/3d-shapes-glowing-with-bright-holographic-colors_23-2151037171.jpg",
              imageAlt: "3d shapes glowing with bright holographic colors"
            },
            {
              title: "Choose",
              description: "Select the alliance that fits your goals.",
              meta: "Step 04",
              href: "#gallery",
              imageSrc: "https://img.b2bpic.net/free-photo/empty-dark-room-modern-futuristic-sci-fi-background-3d-illustration_35913-2392.jpg",
              imageAlt: "Empty dark room, Modern Futuristic Sci Fi Background. 3D illustration"
            },
            {
              title: "Apply",
              description: "Coordinate your move with State 778 contacts.",
              meta: "Step 05",
              href: "#contact",
              imageSrc: "https://img.b2bpic.net/free-photo/high-tech-ar-headset-surrounded-by-bright-blue-neon-colors_23-2151255147.jpg",
              imageAlt: "High-tech ar headset surrounded by bright blue neon colors"
            }
          ]}
          viewText="View"
        />
      </div>

      {sectionVisibility.conversionJourney && (
        <div id="journey" data-webild-section="ConversionJourneyStrip" data-webild-section-id="ConversionJourneyStrip-1" data-section="journey">
          <ConversionJourneyStrip steps={journeySteps} />
        </div>
      )}

      {sectionVisibility.communityShowcase && (
        <div id="community" data-webild-section="CommunityShowcase" data-webild-section-id="CommunityShowcase-1" data-section="community">
          <CommunityShowcase
            eyebrow={communityShowcase.eyebrow}
            title={communityShowcase.title}
            subtitle={communityShowcase.subtitle}
            leadMedia={communityShowcase.imageLead}
            pillars={communityShowcase.pillars}
          />
        </div>
      )}

      <div id="gallery" data-webild-section="GalleryRadialArc" data-webild-section-id="GalleryRadialArc-1" data-section="gallery" data-gallery>
        <GalleryRadialArc
          title="Alliances"
          items={[
            {
              imageSrc: "https://img.b2bpic.net/free-photo/cybersecurity-concept-illustration_23-2151883546.jpg",
              imageAlt: "Cybersecurity concept illustration"
            },
            {
              imageSrc: "https://img.b2bpic.net/free-photo/intricate-3d-cross-with-bright-lights_23-2151004868.jpg",
              imageAlt: "Intricate 3d cross with bright lights"
            },
            {
              imageSrc: "https://img.b2bpic.net/free-photo/abstract-metallic-textures-perforated-metal-background_1048-6358.jpg",
              imageAlt: "Abstract metallic textures on a perforated metal background"
            },
            {
              imageSrc: "https://img.b2bpic.net/free-photo/3d-cracked-grunge-metal-background-with-cogs-gears_1048-11667.jpg",
              imageAlt: "3D cracked grunge metal background with cogs and gears"
            },
            {
              imageSrc: "https://img.b2bpic.net/free-photo/inside-view-pipe-tube-pipeline-construction_342744-362.jpg",
              imageAlt: "Inside view of pipe tube on a pipeline construction"
            },
            {
              imageSrc: "https://img.b2bpic.net/free-photo/rounded-metallic-shape-background_1048-1913.jpg",
              imageAlt: "Rounded metallic shape background"
            },
            {
              imageSrc: "https://img.b2bpic.net/free-photo/metallic-background-with-squared-shapes_1048-1931.jpg",
              imageAlt: "Metallic background with squared shapes"
            },
            {
              imageSrc: "https://img.b2bpic.net/free-photo/roundel-parking-garage-hamburg-germany_181624-42134.jpg",
              imageAlt: "roundel in a parking garage in Hamburg, Germany"
            },
            {
              imageSrc: "https://img.b2bpic.net/free-photo/photo-ground-texture-pattern_58702-15806.jpg",
              imageAlt: "Photo of ground texture pattern"
            },
            {
              imageSrc: "https://img.b2bpic.net/free-photo/shadows-made-by-daylight-city-with-architecture_23-2149451203.jpg",
              imageAlt: "Shadows made by daylight in the city with architecture"
            },
            {
              imageSrc: "https://img.b2bpic.net/free-photo/dark-grunge-with-cutout-showing-perforated-metal_1048-10847.jpg",
              imageAlt: "Dark grunge with cutout showing perforated metal"
            }
          ]}
        />
      </div>

      <div id="pricing-line-columns" data-webild-section="PricingLineColumns" data-webild-section-id="PricingLineColumns-1" data-section="pricing-line-columns">
        <PricingLineColumns
          title="Migration tier reference"
          ariaLabel="State 778 migration tier reference"
          items={[
            {
              name: "Standard Entry",
              price: "Tier 1",
              period: "Editable",
              description: "Placeholder tier for standard migration requirements.",
              features: [
                "Requirements to be added",
                "Editable review checklist",
                "Availability pending confirmation"
              ],
              cta: {
                text: "View alliances",
                href: "#gallery"
              },
              featured: false
            },
            {
              name: "Advanced Entry",
              price: "Tier 2",
              period: "Editable",
              description: "Placeholder tier for advanced migration requirements.",
              features: [
                "Requirements to be added",
                "Editable coordination step",
                "Power threshold to be confirmed"
              ],
              cta: {
                text: "Get in touch",
                href: "#contact"
              },
              featured: true
            },
            {
              name: "Top-Level Entry",
              price: "Tier 3",
              period: "Editable",
              description: "Placeholder tier for top-level migration requirements.",
              features: [
                "Requirements to be added",
                "Editable alliance review",
                "Migration slot status editable"
              ],
              cta: {
                text: "Ask State 778",
                href: "#contact"
              },
              featured: false
            }
          ]}
        />
      </div>

      <div id="migration-center" data-webild-section="MigrationIntelligenceCenter" data-webild-section-id="MigrationIntelligenceCenter-1" data-section="migration-center">
        <MigrationIntelligenceCenter />
      </div>

      {sectionVisibility.playerStories && (
        <div id="stories" data-webild-section="PlayerStories" data-webild-section-id="PlayerStories-1" data-section="stories">
          <PlayerStories stories={playerStories} />
        </div>
      )}

      <div id="metrics-odometer-columns" data-webild-section="MetricsOdometerColumns" data-webild-section-id="MetricsOdometerColumns-1" data-section="metrics-odometer-columns">
        <MetricsOdometerColumns
          title="Historical snapshot overview"
          items={[
            {
              value: 11,
              label: "Alliances listed"
            },
            {
              value: 14957261495,
              label: "Top alliance power"
            }
          ]}
          ariaLabel="PROTOCOL 778 historical ranking snapshot figures"
        />
      </div>

      {sectionVisibility.faqGuide && (
        <div id="faq" data-webild-section="FaqMigrationGuide" data-webild-section-id="FaqMigrationGuide-1" data-section="faq">
          <FaqMigrationGuide categories={faqCategories} items={faqItems} />
        </div>
      )}

      {sectionVisibility.recruitmentDirectory && (
        <div id="recruitment" data-webild-section="AllianceRecruitmentContact" data-webild-section-id="AllianceRecruitmentContact-1" data-section="recruitment">
          <AllianceRecruitmentContact contacts={allianceContacts} />
        </div>
      )}

      <div id="contact" data-webild-section="ContactGhostWordCard" data-webild-section-id="ContactGhostWordCard-1" data-section="contact">
        <ContactGhostWordCard
          title="Start your next move"
          description="Ready to explore State 778? Start your move with PROTOCOL 778. Share your target alliance and migration questions."
          ghostWord="Contact"
          labels={{
            firstName: "Commander name",
            lastName: "Target alliance",
            email: "Email",
            message: "Message"
          }}
          submitText="Send inquiry"
          successText="Thank you. Your inquiry for PROTOCOL 778 has been received."
          sendingText="Sending..."
          errorText="Message not sent. Please try again."
        />
      </div>
    </>
  );
}
