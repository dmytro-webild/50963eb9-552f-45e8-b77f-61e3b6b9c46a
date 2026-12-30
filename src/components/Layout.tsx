import { Outlet } from "react-router-dom";
import NavbarYellowTileMedia from "@/components/navbars/NavbarYellowTileMedia";
import FooterColumnLines from "@/components/sections/footer/FooterColumnLines";

export default function Layout() {
  return (
    <div className="relative isolate min-h-svh flex flex-col bg-background text-foreground" data-button="outline" data-card="rule" data-pattern="rails">
      <header data-webild-section="Header">
        <NavbarYellowTileMedia
          brand="PROTOCOL 778"
          navItems={[
            {
              name: "Home",
              href: "#home"
            },
            {
              name: "State 778",
              href: "#statement-highlight-quote-1"
            },
            {
              name: "Migration",
              href: "#services"
            },
            {
              name: "Alliances",
              href: "#gallery"
            },
            {
              name: "Tiers",
              href: "#pricing-line-columns"
            },
            {
              name: "Calculator",
              href: "#migration-center"
            },
            {
              name: "Contact",
              href: "#contact"
            }
          ]}
          cta={{
            text: "Find Your Alliance »",
            href: "#gallery"
          }}
          socials={[
            {
              text: "Discord",
              href: "#"
            },
            {
              text: "YouTube",
              href: "#"
            }
          ]}
          logoSrc="https://storage.googleapis.com/webild/generated/logos/50963eb9-552f-45e8-b77f-61e3b6b9c46a-1798614836892.svg"
        />
      </header>
      <main className="flex-grow" data-button="outline" data-card="rule" data-pattern="rails">
        <Outlet />
      </main>
      <footer data-webild-section="Footer" data-section="footer">
        <FooterColumnLines
          brand="PROTOCOL 778"
          columns={[
            {
              title: "Explore",
              links: [
                {
                  text: "Home",
                  href: "#home"
                },
                {
                  text: "Discover State 778",
                  href: "#statement-highlight-quote-1"
                },
                {
                  text: "Alliances",
                  href: "#gallery"
                },
                {
                  text: "Migration Center",
                  href: "#migration-center"
                }
              ]
            },
            {
              title: "Socials",
              links: [
                {
                  text: "GitHub",
                  href: "#"
                },
                {
                  text: "Twitter",
                  href: "#"
                },
                {
                  text: "Community",
                  href: "#"
                }
              ]
            },
            {
              title: "Recruitment",
              links: [
                {
                  text: "Tier Reference",
                  href: "#pricing-line-columns"
                },
                {
                  text: "Snapshot Overview",
                  href: "#metrics-odometer-columns"
                },
                {
                  text: "Contact",
                  href: "#contact"
                }
              ]
            }
          ]}
          credit={{
            text: "© 2026 PROTOCOL 778. State 778 community hub for Last Z: Survival. Not affiliated with the game developer.",
            href: "#home"
          }}
          legalLinks={[
            {
              text: "Privacy policy",
              href: "#"
            }
          ]}
          logoSrc="https://storage.googleapis.com/webild/generated/logos/50963eb9-552f-45e8-b77f-61e3b6b9c46a-1798614836892.svg"
        />
      </footer>
    </div>
  );
}
