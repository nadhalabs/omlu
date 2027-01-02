"use client";

import Link from "next/link";
import { OmluBrandMark } from "@/components/OmluBrandMark";
import { publicPricingEnabled } from "@/lib/publicSeo";
import { useEffect, useState, type MouseEvent, type ReactNode } from "react";

type LandingHeaderProps = {
  themeToggle: ReactNode;
  isProductPage?: boolean;
};

export function LandingHeader({
  themeToggle,
  isProductPage = false,
}: LandingHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const primaryButton = "omlu-landing-button omlu-landing-button-primary omlu-landing-nav-button";
  const navLink = "omlu-landing-text-link inline-flex min-h-11 items-center px-3 text-[0.9375rem] font-medium text-[var(--omlu-public-copy)] transition-colors aria-[current=page]:font-semibold aria-[current=page]:text-[var(--omlu-text-primary)]";
  const mobileNavLink = "omlu-landing-text-link flex min-h-12 items-center rounded-lg px-3 text-[0.9375rem] font-medium text-[var(--omlu-public-copy)] hover:bg-[var(--omlu-hover-background)]";

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);
  const openDemoForm = (event: MouseEvent<HTMLAnchorElement>) => {
    closeMenu();
    if (window.location.pathname !== "/") return;
    const demoForm = document.getElementById("demo");
    if (!demoForm) return;
    event.preventDefault();
    window.history.replaceState(null, "", "/#demo");
    demoForm.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--omlu-border)] bg-[color-mix(in_srgb,var(--omlu-page-background)_94%,transparent)] font-sans backdrop-blur-md">
      <div className="omlu-landing-container flex min-h-15 items-center justify-between gap-2 md:min-h-16">
        <Link href="/" aria-label="OMLU home" className="omlu-landing-text-link inline-flex min-h-11 shrink-0 items-center gap-1.5 text-base font-extrabold tracking-tight text-[var(--omlu-text-primary)] transition-colors">
          <OmluBrandMark className="size-7" />
          OMLU
        </Link>

        <div className="hidden items-center gap-3 md:flex">
          <nav aria-label="Primary navigation" className="flex items-center">
            <Link href="/product" aria-current={isProductPage ? "page" : undefined} className={navLink}>Product</Link>
            <Link href="/faq" className={navLink}>FAQ</Link>
            {publicPricingEnabled && <Link href="/pricing" className={navLink}>Pricing</Link>}
            <Link href="/login" className={navLink}>Sign In</Link>
          </nav>
          <Link href="/register" className={primaryButton}>Get Started</Link>
          <Link href="/#demo" onClick={openDemoForm} className={primaryButton}>Book a Demo</Link>
          {themeToggle}
        </div>

        <div className="flex items-center gap-1 md:hidden">
          <Link href="/#demo" onClick={openDemoForm} className={primaryButton}>Book a Demo</Link>
          {themeToggle}
          <button
            type="button"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((open) => !open)}
            className="omlu-landing-button omlu-landing-button-secondary omlu-landing-icon-button size-11 shrink-0"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {menuOpen ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div id="mobile-navigation" className="absolute inset-x-0 top-full max-h-[calc(100dvh-3.75rem)] overflow-y-auto border-b border-[var(--omlu-border)] bg-[var(--omlu-page-background)] md:hidden">
          <nav aria-label="Mobile navigation" className="omlu-landing-container grid gap-1 pb-4 pt-2">
            <Link href="/product" onClick={closeMenu} aria-current={isProductPage ? "page" : undefined} className={mobileNavLink}>Product</Link>
            <Link href="/faq" onClick={closeMenu} className={mobileNavLink}>FAQ</Link>
            {publicPricingEnabled && <Link href="/pricing" onClick={closeMenu} className={mobileNavLink}>Pricing</Link>}
            <Link href="/login" onClick={closeMenu} className={mobileNavLink}>Sign In</Link>
            <Link href="/register" onClick={closeMenu} className={`${primaryButton} mt-1`}>Get Started</Link>
          </nav>
        </div>
      )}
    </header>
  );
}
