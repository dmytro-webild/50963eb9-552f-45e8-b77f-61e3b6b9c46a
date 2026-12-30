import { Outlet, useLocation } from "react-router-dom";
import NavbarYellowTileMedia from "@/components/navbars/NavbarYellowTileMedia";
import FooterColumnLines from "@/components/sections/footer/FooterColumnLines";

export default function Layout() {
  const { pathname } = useLocation();
  const anchor = (hash: string) => (pathname === "/" ? hash : `/${hash}`);

  return (
    <div className="relative isolate min-h-svh flex flex-col bg-background text-foreground" data-button="outline" data-card="rule" data-pattern="rails">
      <header data-webild-section="Header">
        <NavbarYellowTileMedia
          brand="PROTOCOL 778"
          navItems={[
            {
              name: "Home",
              href: anchor("#home")
            },
            {
              name: "Community",
              href: anchor("#community")
            },
            {
              name: "Alliances",
              href: anchor("#gallery")
            },
            {
              name: "Calculator",
              href: anchor("#migration-center")
            },
            {
              name: "Stories",
              href: anchor("#stories")
            },
            {
              name: "FAQ",
              href: anchor("#faq")
            },
            {
              name: "Recruitment",
              href: anchor("#recruitment")
            }
          ]}
          cta={{
            text: "Find Your Alliance »",
            href: anchor("#gallery")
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
                  href: anchor("#home")
                },
                {
                  text: "Community",
                  href: anchor("#community")
                },
                {
                  text: "Alliances",
                  href: anchor("#gallery")
                },
                {
                  text: "Migration Center",
                  href: anchor("#migration-center")
                }
              ]
            },
            {
              title: "Guides",
              links: [
                {
                  text: "Tier Reference",
                  href: anchor("#pricing-line-columns")
                },
                {
                  text: "Player Testimonials",
                  href: anchor("#stories")
                },
                {
                  text: "FAQ & Guide",
                  href: anchor("#faq")
                }
              ]
            },
            {
              title: "Recruitment",
              links: [
                {
                  text: "Alliance Contacts",
                  href: anchor("#recruitment")
                },
                {
                  text: "Apply Now",
                  href: anchor("#migration-application")
                },
                {
                  text: "Contact",
                  href: anchor("#contact")
                },
                {
                  text: "Content Manager",
                  href: "/admin"
                }
              ]
            }
          ]}
          credit={{
            text: "© 2026 PROTOCOL 778. State 778 community hub for Last Z: Survival. Not affiliated with the game developer.",
            href: anchor("#home")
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
