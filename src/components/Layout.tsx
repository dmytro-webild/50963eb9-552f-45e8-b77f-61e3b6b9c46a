import { Outlet } from "react-router-dom";
import NavbarMenuPill from "@/components/navbars/NavbarMenuPill";
import FooterWordmarkLanding from "@/components/sections/footer/FooterWordmarkLanding";

export default function Layout() {
  return (
    <div className="relative isolate min-h-svh flex flex-col bg-background text-foreground" data-button="default" data-card="filled" data-pattern="none">
      <header data-webild-section="Header">
        <NavbarMenuPill
          brand="Protocol 778"
          navItems={[
            {
              name: "State 778",
              href: "#about"
            },
            {
              name: "Alliances",
              href: "#services"
            },
            {
              name: "Migration",
              href: "#faq"
            },
            {
              name: "Tier Checker",
              href: "#metrics"
            },
            {
              name: "Find Alliance",
              href: "#process"
            }
          ]}
          contact={{
            text: "Apply Now",
            href: "#contact"
          }}
          logoSrc="https://storage.googleapis.com/webild/generated/logos/50963eb9-552f-45e8-b77f-61e3b6b9c46a-1798614581060.svg"
        />
      </header>
      <main className="flex-grow" data-button="default" data-card="filled" data-pattern="none">
        <Outlet />
      </main>
      <footer data-webild-section="Footer" id="footer" data-section="footer" className="relative z-[45]">
        <FooterWordmarkLanding
          brand="Protocol 778"
          links={[
            {
              text: "Discover",
              href: "#about"
            },
            {
              text: "Alliances",
              href: "#services"
            },
            {
              text: "Privacy policy",
              href: "#"
            },
            {
              text: "Terms of use",
              href: "#"
            }
          ]}
          tagline="Your next move starts here."
          copyright="© Protocol 778 2026. All rights reserved."
          logoSrc="https://storage.googleapis.com/webild/generated/logos/50963eb9-552f-45e8-b77f-61e3b6b9c46a-1798614581060.svg"
        />
      </footer>
    </div>
  );
}
