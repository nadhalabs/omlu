import Link from "next/link";
import { OmluBrandMark } from "@/components/OmluBrandMark";

const nadhaLabsUrl = "https://nadhalabs.com";
const footerLink = "omlu-landing-text-link inline-flex min-h-9 items-center rounded-sm transition-colors hover:underline hover:underline-offset-4";
const footerHeading = "mb-3 text-[0.9375rem] font-semibold leading-6";
const footerList = "space-y-1 text-[var(--omlu-footer-text)]";

export function PublicFooter() {
  return (
    <footer className="border-t border-[var(--omlu-border-strong)] bg-[color-mix(in_srgb,var(--omlu-primary-surface)_91%,var(--omlu-text-primary))] font-sans text-[var(--omlu-text-primary)] [--omlu-footer-text:color-mix(in_srgb,var(--omlu-text-secondary)_78%,var(--omlu-text-primary))]">
      <div className="omlu-landing-container">
        <div className="grid gap-x-12 gap-y-8 py-9 sm:py-11 lg:grid-cols-[minmax(14rem,1fr)_minmax(0,2.7fr)] lg:gap-x-14 lg:py-13 print:hidden">
          <div>
            <Link href="/" aria-label="OMLU home" className="omlu-landing-text-link inline-flex min-h-9 items-center gap-2 rounded-sm text-[1.375rem] font-bold leading-none tracking-[-0.045em]">
              <OmluBrandMark className="size-8" /> OMLU
            </Link>
            <p className="mt-3 max-w-[28ch] text-[0.9375rem] leading-6 text-[var(--omlu-footer-text)]">Restaurant operations, connected.</p>
          </div>

          <nav aria-label="Footer navigation" className="grid grid-cols-2 gap-x-6 gap-y-7 text-[0.9375rem] leading-6 sm:grid-cols-4 lg:gap-x-8">
            <div>
              <h2 className={footerHeading}>Product</h2>
              <ul className={footerList}>
                <li><Link href="/product" className={footerLink}>Overview</Link></li>
                <li><Link href="/#demo" className={footerLink}>Book a Demo</Link></li>
                <li><Link href="/register" className={footerLink}>Get Started</Link></li>
              </ul>
            </div>
            <div>
              <h2 className={footerHeading}>Company</h2>
              <ul className={footerList}>
                <li><Link href="/faq#about-omlu" className={footerLink}>About</Link></li>
                <li><a href={nadhaLabsUrl} className={footerLink}>Nadha Labs</a></li>
              </ul>
            </div>
            <div>
              <h2 className={footerHeading}>Support</h2>
              <ul className={footerList}>
                <li><Link href="/service-policy#s12" className={footerLink}>Contact</Link></li>
                <li><Link href="/login" className={footerLink}>Sign In</Link></li>
              </ul>
            </div>
            <div>
              <h2 className={footerHeading}>Legal</h2>
              <ul className={footerList}>
                <li><Link href="/privacy" className={footerLink}>Privacy Policy</Link></li>
                <li><Link href="/terms" className={footerLink}>Terms of Service</Link></li>
              </ul>
            </div>
          </nav>
        </div>

        <div className="flex flex-col gap-2 border-t border-[var(--omlu-border-strong)] py-5 text-sm leading-6 text-[var(--omlu-footer-text)] sm:flex-row sm:justify-between sm:gap-5 sm:py-6">
          <p>© 2027 Nadha Labs. All rights reserved.</p>
          <p>A product by <a href={nadhaLabsUrl} className="omlu-landing-text-link rounded-sm font-semibold underline underline-offset-2">Nadha Labs</a>.</p>
        </div>
      </div>
    </footer>
  );
}
