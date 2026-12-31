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
import StateMigrationGuide from "@/components/sections/guide/StateMigrationGuide";
import FaqMigrationGuide from "@/components/sections/faq/FaqMigrationGuide";
import AllianceRecruitmentContact from "@/components/sections/contact/AllianceRecruitmentContact";
import TestimonialsAlliancesEditorSection from "@/components/sections/community/TestimonialsAlliancesEditorSection";
import ContactGhostWordCard from "@/components/sections/contact/ContactGhostWordCard";
import { useProtocolContent } from "@/context/useProtocolContent";

export default function HomePage() {
  const { content } = useProtocolContent();
  const {
    sectionVisibility,
    hero,
    statement,
    planSteps,
    journeySteps,
    communityShowcase,
    alliancesGallery,
    tierReference,
    migrationCenter,
    playerStories,
    metricsOverview,
    stateMigrationGuide,
    faqCategories,
    faqItems,
    allianceContacts,
    contactCard,
  } = content;

  const statementPhotos = statement.photos
    .filter(({ imageSrc }) => imageSrc.trim().length > 0)
    .map(({ imageSrc, imageAlt }) => ({ imageSrc: imageSrc.trim(), imageAlt }));

  const planStepItems = planSteps.items.map(({ title, description, meta, href, imageSrc, imageAlt }) => {
    const cleanSrc = imageSrc?.trim();
    return {
      title,
      description,
      meta,
      href,
      ...(cleanSrc ? { imageSrc: cleanSrc, imageAlt } : {}),
    };
  });

  const galleryItems = alliancesGallery.items
    .filter(({ imageSrc }) => imageSrc.trim().length > 0)
    .map(({ imageSrc, imageAlt }) => ({ imageSrc: imageSrc.trim(), imageAlt }));

  const communityLeadMedia = {
    ...communityShowcase.imageLead,
    imageSrc: communityShowcase.imageLead.imageSrc.trim(),
  };

  const communityPillars = communityShowcase.pillars.map((pillar) => ({
    ...pillar,
    imageSrc: pillar.imageSrc.trim(),
  }));

  return (
    <>
      {sectionVisibility.hero && (
        <div
          id="home"
          data-webild-section="HeroStatsTakeoverMedia"
          data-webild-section-id="HeroStatsTakeoverMedia-1"
          data-section="home"
        >
          <HeroStatsTakeoverMedia
            videoSrc={hero.videoSrc}
            title={hero.title}
            description={hero.description}
            stats={hero.stats.map(({ value, label }) => ({ value, label }))}
            imageSrc={hero.imageSrc}
            imageAlt={hero.imageAlt}
            primaryButton={{
              text: hero.primaryButtonText,
              href: hero.primaryButtonHref,
            }}
            secondaryButton={{
              text: hero.secondaryButtonText,
              href: hero.secondaryButtonHref,
            }}
          />
        </div>
      )}

      {sectionVisibility.migrationCenter && (
        <div
          id="migration-center"
          data-webild-section="MigrationIntelligenceCenter"
          data-webild-section-id="MigrationIntelligenceCenter-1"
          data-section="migration-center"
        >
          <MigrationIntelligenceCenter
            title={migrationCenter.title}
            subtitle={migrationCenter.subtitle}
          />
        </div>
      )}

      {sectionVisibility.conversionJourney && (
        <div
          id="journey"
          data-webild-section="ConversionJourneyStrip"
          data-webild-section-id="ConversionJourneyStrip-1"
          data-section="journey"
        >
          <ConversionJourneyStrip steps={journeySteps} />
        </div>
      )}

      {sectionVisibility.statement && (
        <div
          id="statement-highlight-quote-1"
          data-webild-section="StatementHighlightQuote"
          data-webild-section-id="StatementHighlightQuote-1"
          data-section="statement-highlight-quote-1"
        >
          <StatementHighlightQuote
            parts={statement.parts.map(({ text, highlight }) => ({
              text,
              ...(highlight ? { highlight: true } : {}),
            }))}
            author={{
              name: statement.authorName,
              role: statement.authorRole,
            }}
            photos={statementPhotos}
          />
        </div>
      )}

      {sectionVisibility.planSteps && (
        <div
          id="services"
          data-webild-section="FeaturesRideAlongRows"
          data-webild-section-id="FeaturesRideAlongRows-1"
          data-section="services"
          data-scene
        >
          <FeaturesRideAlongRows
            title={planSteps.title}
            items={planStepItems}
            viewText={planSteps.viewText}
          />
        </div>
      )}

      {sectionVisibility.communityShowcase && (
        <div
          id="community"
          data-webild-section="CommunityShowcase"
          data-webild-section-id="CommunityShowcase-1"
          data-section="community"
        >
          <CommunityShowcase
            eyebrow={communityShowcase.eyebrow}
            title={communityShowcase.title}
            subtitle={communityShowcase.subtitle}
            leadMedia={communityLeadMedia}
            pillars={communityPillars}
          />
        </div>
      )}

      {sectionVisibility.alliancesGallery && galleryItems.length > 0 && (
        <div
          id="gallery"
          data-webild-section="GalleryRadialArc"
          data-webild-section-id="GalleryRadialArc-1"
          data-section="gallery"
          data-gallery
        >
          <GalleryRadialArc
            title={alliancesGallery.title}
            items={galleryItems}
          />
        </div>
      )}

      {sectionVisibility.tierReference && (
        <div
          id="pricing-line-columns"
          data-webild-section="PricingLineColumns"
          data-webild-section-id="PricingLineColumns-1"
          data-section="pricing-line-columns"
        >
          <PricingLineColumns
            title={tierReference.title}
            ariaLabel={tierReference.ariaLabel}
            items={tierReference.items.map((item) => ({
              name: item.name,
              price: item.price,
              period: item.period,
              description: item.description,
              features: item.features,
              cta: {
                text: item.ctaText,
                href: item.ctaHref,
              },
              featured: item.featured,
            }))}
          />
        </div>
      )}

      {sectionVisibility.playerStories && (
        <div
          id="stories"
          data-webild-section="PlayerStories"
          data-webild-section-id="PlayerStories-1"
          data-section="stories"
        >
          <PlayerStories stories={playerStories} />
        </div>
      )}

      {sectionVisibility.metricsOverview && (
        <div
          id="metrics-odometer-columns"
          data-webild-section="MetricsOdometerColumns"
          data-webild-section-id="MetricsOdometerColumns-1"
          data-section="metrics-odometer-columns"
        >
          <MetricsOdometerColumns
            title={metricsOverview.title}
            items={metricsOverview.items.map(({ value, prefix, suffix, label }) => ({
              value: typeof value === "number" ? value : Number(value) || 0,
              ...(prefix ? { prefix } : {}),
              ...(suffix ? { suffix } : {}),
              label,
            }))}
            ariaLabel={metricsOverview.ariaLabel}
          />
        </div>
      )}

      {sectionVisibility.stateMigrationGuide && (
        <div
          id="state-migration-guide"
          data-webild-section="StateMigrationGuide"
          data-webild-section-id="StateMigrationGuide-1"
          data-section="state-migration-guide"
        >
          <StateMigrationGuide guide={stateMigrationGuide} />
        </div>
      )}

      {sectionVisibility.faqGuide && (
        <div
          id="faq"
          data-webild-section="FaqMigrationGuide"
          data-webild-section-id="FaqMigrationGuide-1"
          data-section="faq"
        >
          <FaqMigrationGuide categories={faqCategories} items={faqItems} />
        </div>
      )}

      {sectionVisibility.recruitmentDirectory && (
        <div
          id="recruitment"
          data-webild-section="AllianceRecruitmentContact"
          data-webild-section-id="AllianceRecruitmentContact-1"
          data-section="recruitment"
        >
          <AllianceRecruitmentContact contacts={allianceContacts} />
        </div>
      )}

      {(sectionVisibility.playerStories || sectionVisibility.recruitmentDirectory) && (
        <div
          id="testimonials-alliances"
          data-webild-section="TestimonialsAlliancesEditorSection"
          data-webild-section-id="TestimonialsAlliancesEditorSection-1"
          data-section="testimonials-alliances"
        >
          <TestimonialsAlliancesEditorSection />
        </div>
      )}

      {sectionVisibility.contactCard && (
        <div
          id="contact"
          data-webild-section="ContactGhostWordCard"
          data-webild-section-id="ContactGhostWordCard-1"
          data-section="contact"
        >
          <ContactGhostWordCard
            title={contactCard.title}
            description={contactCard.description}
            ghostWord={contactCard.ghostWord}
            labels={contactCard.labels}
            submitText={contactCard.submitText}
            successText={contactCard.successText}
            sendingText={contactCard.sendingText}
            errorText={contactCard.errorText}
          />
        </div>
      )}
    </>
  );
}
