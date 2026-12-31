import { Outlet, useLocation } from "react-router-dom";
import NavbarYellowTileMedia from "@/components/navbars/NavbarYellowTileMedia";
import FooterColumnLines from "@/components/sections/footer/FooterColumnLines";
import { useProtocolContent } from "@/context/useProtocolContent";

export default function Layout() {
  const { pathname } = useLocation();
  const { content } = useProtocolContent();
  const { siteSettings, sectionVisibility } = content;
  const anchor = (hash: string) => (pathname === "/" ? hash : `/${hash}`);

  const navItems = [
    ...(sectionVisibility.hero ? [{ name: "Home", href: anchor("#home") }] : []),
    ...(sectionVisibility.migrationCenter ? [{ name: "Calculator", href: anchor("#migration-center") }] : []),
    ...(sectionVisibility.communityShowcase ? [{ name: "Community", href: anchor("#community") }] : []),
    ...(sectionVisibility.alliancesGallery ? [{ name: "Alliances", href: anchor("#gallery") }] : []),
    ...(sectionVisibility.playerStories ? [{ name: "Stories", href: anchor("#stories") }] : []),
    ...(sectionVisibility.stateMigrationGuide ? [{ name: "Guide", href: anchor("#state-migration-guide") }] : []),
    ...(sectionVisibility.faqGuide ? [{ name: "FAQ", href: anchor("#faq") }] : []),
    ...(sectionVisibility.recruitmentDirectory ? [{ name: "Alliance Power", href: anchor("#recruitment") }] : []),
    { name: "Alliance Manager", href: "/alliances" },
  ];

  const footerColumns = [
    {
      title: "Explore",
      links: [
        ...(sectionVisibility.hero ? [{ text: "Home", href: anchor("#home") }] : []),
        ...(sectionVisibility.communityShowcase ? [{ text: "Community", href: anchor("#community") }] : []),
        ...(sectionVisibility.alliancesGallery ? [{ text: "Alliances", href: anchor("#gallery") }] : []),
        ...(sectionVisibility.migrationCenter ? [{ text: "Migration Center", href: anchor("#migration-center") }] : []),
      ],
    },
    {
      title: "Guides",
      links: [
        ...(sectionVisibility.tierReference ? [{ text: "Tier Reference", href: anchor("#pricing-line-columns") }] : []),
        ...(sectionVisibility.stateMigrationGuide ? [{ text: "State Migration Guide", href: anchor("#state-migration-guide") }] : []),
        ...(sectionVisibility.playerStories ? [{ text: "Player Testimonials", href: anchor("#stories") }] : []),
        ...(sectionVisibility.faqGuide ? [{ text: "FAQ & Guide", href: anchor("#faq") }] : []),
      ],
    },
    {
      title: "Recruitment",
      links: [
        ...(sectionVisibility.recruitmentDirectory ? [{ text: "Alliances & Power", href: anchor("#recruitment") }] : []),
        { text: "Alliance Management", href: "/alliances" },
        ...(sectionVisibility.migrationCenter ? [{ text: "Apply Now", href: anchor("#migration-application") }] : []),
        ...(sectionVisibility.contactCard ? [{ text: "Contact", href: anchor("#contact") }] : []),
      ],
    },
  ].filter((col) => col.links.length > 0);

  const socials = [
    ...(siteSettings.discordHref && siteSettings.discordHref !== "#"
      ? [{ text: "Discord", href: siteSettings.discordHref }]
      : []),
    ...(siteSettings.youtubeHref && siteSettings.youtubeHref !== "#"
      ? [{ text: "YouTube", href: siteSettings.youtubeHref }]
      : []),
  ];

  return (
    <div className="relative isolate min-h-svh flex flex-col bg-background text-foreground" data-button="outline" data-card="rule" data-pattern="rails">
      <header data-webild-section="Header">
        <NavbarYellowTileMedia
          brand={siteSettings.brand}
          navItems={navItems}
          cta={{
            text: siteSettings.navCtaText,
            href: siteSettings.navCtaHref.startsWith("#")
              ? anchor(siteSettings.navCtaHref)
              : siteSettings.navCtaHref,
          }}
          socials={socials}
          logoSrc={siteSettings.logoSrc}
        />
      </header>
      <main className="flex-grow" data-button="outline" data-card="rule" data-pattern="rails">
        <Outlet />
      </main>
      <footer data-webild-section="Footer" data-section="footer">
        <FooterColumnLines
          brand={siteSettings.brand}
          columns={footerColumns}
          credit={{
            text: siteSettings.footerCredit,
            href: anchor("#home"),
          }}
          legalLinks={[
            {
              text: "Terms and Conditions",
              href:
                siteSettings.termsHref && siteSettings.termsHref !== "#"
                  ? siteSettings.termsHref
                  : "/terms",
            },
            {
              text: "Privacy policy",
              href:
                siteSettings.privacyHref && siteSettings.privacyHref !== "#"
                  ? siteSettings.privacyHref
                  : "/privacy",
            },
          ]}
          logoSrc={siteSettings.logoSrc}
        />
      </footer>
    </div>
  );
}
