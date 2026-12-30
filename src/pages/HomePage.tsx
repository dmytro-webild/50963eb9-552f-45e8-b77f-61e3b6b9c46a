import HeroShapeSplit from "@/components/sections/hero/HeroShapeSplit";
import AboutStatementBand from "@/components/sections/about/AboutStatementBand";
import ServicesGhostList from "@/components/sections/features/ServicesGhostList";
import GalleryWordPanels from "@/components/sections/gallery/GalleryWordPanels";
import FaqHairlineIndex from "@/components/sections/faq/FaqHairlineIndex";
import MetricsPhotoGrow from "@/components/sections/metrics/MetricsPhotoGrow";
import ProcessBentoPanels from "@/components/sections/features/ProcessBentoPanels";
import ContactUnderlineForm from "@/components/sections/contact/ContactUnderlineForm";
import ModelStage from "@/components/kit/ModelStage";
import LoaderWordmarkHandoff from "@/components/loaders/LoaderWordmarkHandoff";

export default function HomePage() {
  return (
    <>
      <ModelStage
        shape="chevrons"
        fixed={{
          sm: {
            y: 0.8,
            scale: 0.7
          },
          scroll: {
            rotate: 540,
            tilt: 14,
            scale: 0.08,
            x: 0.05
          }
        }}
        dpr={{
          lg: 1.5,
          sm: 1.25
        }}
      />

      <LoaderWordmarkHandoff
        brand="Protocol 778"
      />

      <div id="hero" data-webild-section="HeroShapeSplit" data-webild-section-id="HeroShapeSplit-1" data-section="hero" className="relative z-[45]">
        <HeroShapeSplit
          tag="00 / Command"
          title="PROTOCOL 778"
          description="Your next move starts here. One state. Multiple alliances. One destination."
          primaryButton={{
            text: "Discover State 778",
            href: "#about"
          }}
          secondaryButton={{
            text: "Find your alliance",
            href: "#process"
          }}
          scrollLabel="Scroll to discover"
          introDelay={1.7}
        />
      </div>

      <div id="about" data-webild-section="AboutStatementBand" data-webild-section-id="AboutStatementBand-1" data-section="about" className="relative z-[45]">
        <AboutStatementBand
          tag="01 / Destination"
          title="One state, multiple alliances, one destination"
          description="Protocol 778 brings State 778 together as a shared hub for Last Z: Survival players. Compare alliance profiles, review migration steps, and decide where you belong."
          button={{
            text: "Explore alliances",
            href: "#services"
          }}
          visionTag="02 / Journey"
          items={[
            {
              title: "DISCOVER"
            },
            {
              title: "EXPLORE"
            },
            {
              title: "ASSESS"
            },
            {
              title: "CHOOSE"
            },
            {
              title: "APPLY"
            }
          ]}
          line="✦ Welcome to State 778."
        />
      </div>

      <div id="services" data-webild-section="ServicesGhostList" data-webild-section-id="ServicesGhostList-1" data-section="services" className="relative z-[45]">
        <ServicesGhostList
          tag="Elite Alliances"
          items={[
            {
              title: "1. SWRD",
              description: "Historical snapshot power: 14,957,261,495",
              button: {
                text: "View profile",
                href: "#process"
              }
            },
            {
              title: "2. BoTH",
              description: "Historical snapshot power: 13,296,993,584",
              button: {
                text: "View profile",
                href: "#process"
              }
            },
            {
              title: "3. KoS",
              description: "Historical snapshot power: 12,906,025,659",
              button: {
                text: "View profile",
                href: "#process"
              }
            },
            {
              title: "4. DVSW",
              description: "Historical snapshot power: 11,808,938,992",
              button: {
                text: "View profile",
                href: "#process"
              }
            },
            {
              title: "5. CAVE",
              description: "Historical snapshot power: 11,627,722,583",
              button: {
                text: "View profile",
                href: "#process"
              }
            },
            {
              title: "6. FLGN",
              description: "Historical snapshot power: 10,730,983,042",
              button: {
                text: "View profile",
                href: "#process"
              }
            },
            {
              title: "7. BoRN",
              description: "Historical snapshot power: 9,721,261,705",
              button: {
                text: "View profile",
                href: "#process"
              }
            },
            {
              title: "8. RZY",
              description: "Historical snapshot power: 6,370,328,922",
              button: {
                text: "View profile",
                href: "#process"
              }
            },
            {
              title: "9. RUST",
              description: "Historical snapshot power: 5,605,473,324",
              button: {
                text: "View profile",
                href: "#process"
              }
            },
            {
              title: "10. IRBD",
              description: "Historical snapshot power: 4,989,116,762",
              button: {
                text: "View profile",
                href: "#process"
              }
            },
            {
              title: "11. NMY1",
              description: "Historical snapshot power: 4,707,830,444",
              button: {
                text: "View profile",
                href: "#process"
              }
            }
          ]}
          description="Historical ranking snapshot of all 11 State 778 alliances, not live statistics."
        />
      </div>

      <div id="gallery" data-webild-section="GalleryWordPanels" data-webild-section-id="GalleryWordPanels-1" data-section="gallery" className="relative z-[45]" data-scene>
        <GalleryWordPanels
          label="04 / Snapshot"
          title="Historical alliance ranking snapshot."
          items={[
            {
              title: "SWRD",
              category: "Rank #1 snapshot",
              description: "Historical snapshot power: 14,957,261,495. Not live statistics. Ready for future recruitment profile details in State 778.",
              imageSrc: "https://img.b2bpic.net/free-photo/control-table-spacecraft-from-inside_23-2151828182.jpg",
              imageAlt: "Control table of a spacecraft from the inside"
            },
            {
              title: "BoTH",
              category: "Rank #2 snapshot",
              description: "Historical snapshot power: 13,296,993,584. Not live statistics. Profile reserved for future State 778 recruitment updates.",
              imageSrc: "https://img.b2bpic.net/free-photo/still-life-soldier-helmet_23-2151633326.jpg",
              imageAlt: "Still life of soldier helmet"
            },
            {
              title: "KoS",
              category: "Rank #3 snapshot",
              description: "Historical snapshot power: 12,906,025,659. Not live statistics. Prepared for upcoming recruitment information inside State 778.",
              imageSrc: "https://img.b2bpic.net/free-photo/control-table-spacecraft-from-inside_23-2151828216.jpg",
              imageAlt: "Control table of a spacecraft from the inside"
            },
            {
              title: "DVSW",
              category: "Rank #4 snapshot",
              description: "Historical snapshot power: 11,808,938,992. Not live statistics. Structured for future alliance profile details in State 778.",
              imageSrc: "https://img.b2bpic.net/free-photo/high-tech-ar-headset-surrounded-by-bright-blue-neon-colors_23-2151255146.jpg",
              imageAlt: "High-tech ar headset surrounded by bright blue neon colors"
            },
            {
              title: "CAVE",
              category: "Rank #5 snapshot",
              description: "Historical snapshot power: 11,627,722,583. Not live statistics. Alliance slot prepared for future State 778 recruitment details.",
              imageSrc: "https://img.b2bpic.net/free-photo/aerial-view-headphones-smart-watch-wooden-table_53876-31267.jpg",
              imageAlt: "Aerial view of headphones and smart watch on wooden table"
            },
            {
              title: "FLGN",
              category: "Rank #6 snapshot",
              description: "Historical snapshot power: 10,730,983,042. Not live statistics. Reserved for future recruitment profile details in State 778.",
              imageSrc: "https://img.b2bpic.net/free-photo/empty-dark-room-modern-futuristic-sci-fi-background-3d-illustration_35913-2290.jpg",
              imageAlt: "Empty dark room, Modern Futuristic Sci Fi Background. 3D illustration"
            }
          ]}
        />
      </div>

      <div id="faq" data-webild-section="FaqHairlineIndex" data-webild-section-id="FaqHairlineIndex-1" data-section="faq" className="relative z-[45]">
        <FaqHairlineIndex
          tag="05 / Migration"
          title="Before you migrate"
          items={[
            {
              title: "How does migration start?",
              description: "Start by discovering State 778 and reviewing the alliances listed on this page."
            },
            {
              title: "How do I assess my fit?",
              description: "Use the Migration Tier Checker section once assessment criteria are finalized."
            },
            {
              title: "How do I apply?",
              description: "Reach out through the apply section to coordinate your next move."
            },
            {
              title: "What are the migration steps?",
              description: "Move through five stages: discover State 778, explore the alliances, assess your fit, choose your destination, and apply to coordinate your move."
            },
            {
              title: "Are the alliance power figures live?",
              description: "No. Power figures displayed across Protocol 778 come from a historical ranking snapshot and do not represent live statistics or recruitment availability."
            }
          ]}
        />
      </div>

      <div id="metrics" data-webild-section="MetricsPhotoGrow" data-webild-section-id="MetricsPhotoGrow-1" data-section="metrics" className="relative z-[45]">
        <MetricsPhotoGrow
          tag="06 / Assessment"
          title="Migration tier checker"
          imageSrc="https://img.b2bpic.net/free-photo/control-table-spacecraft_23-2151828247.jpg"
          imageAlt="Control table of a spacecraft"
          items={[
            {
              value: 1,
              prefix: "0",
              label: "Tier assessment"
            },
            {
              value: 2,
              prefix: "0",
              label: "Alliance fit"
            },
            {
              value: 3,
              prefix: "0",
              label: "Landing coordination"
            }
          ]}
        />
      </div>

      <div id="process" data-webild-section="ProcessBentoPanels" data-webild-section-id="ProcessBentoPanels-1" data-section="process" className="relative z-[45]">
        <ProcessBentoPanels
          tag="05 / Explore"
          title="Find your alliance"
          description="Explore State 778 alliances by name. Rankings reflect a historical snapshot."
          items={[
            {
              title: "SWRD, BoTH, KoS",
              description: "Historical snapshot ranks 1 to 3, prepared for future recruitment details."
            },
            {
              title: "DVSW, CAVE, FLGN",
              description: "Historical snapshot ranks 4 to 6, ready for upcoming alliance profiles."
            },
            {
              title: "BoRN, RZY, RUST",
              description: "Historical snapshot ranks 7 to 9, selectable by name inside State 778."
            },
            {
              title: "IRBD and NMY1",
              description: "Historical snapshot ranks 10 and 11, part of the Protocol 778 ecosystem."
            }
          ]}
        />
      </div>

      <div id="contact" data-webild-section="ContactUnderlineForm" data-webild-section-id="ContactUnderlineForm-1" data-section="contact" className="relative z-[45]">
        <ContactUnderlineForm
          title="Make your next move in State 778."
          fields={[
            {
              name: "name",
              label: "In-game name",
              placeholder: "Your commander name in Last Z",
              required: true
            },
            {
              name: "email",
              label: "Your email",
              type: "email",
              placeholder: "commander@example.com",
              required: true
            },
            {
              name: "current_state",
              label: "Current state",
              placeholder: "State number and alliance (optional)"
            },
            {
              name: "message",
              label: "Migration notes",
              type: "textarea",
              placeholder: "Share your goals and preferred alliance",
              required: true
            }
          ]}
          servicesLabel="Inquiry type"
          services={[
            "Join alliance",
            "Solo migration",
            "Group migration",
            "Tier inquiry",
            "Command info"
          ]}
          button={{
            text: "Apply now"
          }}
          successText="Application received, thank you"
          sendingText="Sending..."
          errorText="Not sent, please try again"
        />
      </div>
    </>
  );
}
