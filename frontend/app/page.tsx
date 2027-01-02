import Image from "next/image";
import Link from "next/link";
import { AndroidDownloadCard } from "@/components/AndroidDownloadCard";
import { LandingHeader } from "@/components/LandingHeader";
import { LandingThemeToggle } from "@/components/LandingThemeToggle";
import { LandingDemoForm } from "@/components/LandingDemoForm";
import { PublicFooter } from "@/components/PublicFooter";
import { mediaAssetUrl, omluLogo } from "@/lib/publicMedia";
import { legalConfig } from "@/lib/legalConfig";
import { PRICING_PLANS } from "@/lib/pricing";
import { publicPageMetadata, publicPricingEnabled, publicSiteOrigin } from "@/lib/publicSeo";

const description = "A unified operations platform for restaurants, connecting QR ordering, kitchen workflows, billing, payment records and everyday operations.";

export const metadata = publicPageMetadata("/", "OMLU — Business Operations Platform", description);

const homeUrl = `${publicSiteOrigin}/`;
const publisherId = `${homeUrl}#organization`;
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${homeUrl}#website`,
      name: "OMLU",
      url: homeUrl,
      description,
      publisher: { "@id": publisherId },
    },
    {
      "@type": "Organization",
      "@id": publisherId,
      name: legalConfig.legalEntityName,
      url: homeUrl,
      logo: mediaAssetUrl(omluLogo),
    },
  ],
};

export default function Home() {
  const primaryButton = "omlu-landing-button omlu-landing-button-primary";
  const secondaryButton = "omlu-landing-button omlu-landing-button-secondary";

  return (
    <div className="min-h-screen bg-[var(--omlu-page-background)] font-sans text-[var(--omlu-text-primary)]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <LandingHeader themeToggle={<LandingThemeToggle />} />
      <main className="omlu-landing-container flex flex-col gap-9 pb-12 pt-8 md:gap-10 md:pb-16">
        <section className="grid items-center gap-7 sm:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] sm:gap-[clamp(1.5rem,4vw,4rem)]" aria-labelledby="home-title">
          <div className="min-w-0">
            <p className="omlu-landing-eyebrow">
              Restaurant operations
            </p>
            <h1 id="home-title" className="mt-2.5 text-[clamp(3.375rem,5.3vw,4.75rem)] font-bold leading-none tracking-[-0.055em]">
              OMLU
            </h1>
            <p className="mt-4 max-w-[34ch] text-pretty text-[clamp(1.1875rem,1rem+0.6vw,1.5rem)] leading-[1.5] text-[var(--omlu-public-copy)]">
              Restaurant ordering, table service, kitchen, billing, and staff
              management in one system.
            </p>

            <div className="mt-6 flex flex-wrap gap-3 md:mt-7">
              <Link href="/register" className={primaryButton}>Get Started</Link>
              <Link href="/login" className={secondaryButton}>Sign In</Link>
            </div>

            <p className="omlu-public-copy mt-5 max-w-[44ch] text-pretty md:mt-6">
              Customers should scan the QR code placed on their table to view the
              menu and order.
            </p>
          </div>

          <Image
            src="/images/omlu-landing.png"
            alt="OMLU restaurant ordering and operations"
            width={1536}
            height={1024}
            preload
            sizes="(min-width: 1320px) 640px, (min-width: 640px) 48vw, (min-width: 480px) 28rem, calc(100vw - 2rem)"
            className="h-auto w-full max-w-md justify-self-center object-contain sm:max-w-none"
          />
        </section>

        <section id="product" className="grid scroll-mt-22 gap-x-8 gap-y-5 border-t border-[var(--omlu-border)] pt-6 md:grid-cols-[minmax(0,1fr)_auto]" aria-labelledby="features-title">
          <div>
            <p className="omlu-landing-eyebrow">One connected workspace</p>
            <h2 id="features-title" className="omlu-public-section-title mt-2 text-balance md:text-pretty">Built for every part of restaurant service</h2>
          </div>
          <ul className="grid auto-rows-fr gap-3 min-[360px]:grid-cols-2 md:col-span-2 md:gap-4 lg:grid-cols-4">
            {["Tables and QR ordering", "Kitchen activity", "Staff operations", "Billing and status"].map((feature) => (
              <li key={feature} className="flex min-h-15 items-center rounded-xl border border-[var(--omlu-border)] bg-[var(--omlu-primary-surface)] px-4 py-3 text-[0.9375rem] font-semibold leading-6 md:px-5">
                {feature}
              </li>
            ))}
          </ul>
          <Link href="/product" className="omlu-landing-text-link inline-flex min-h-11 items-center justify-self-start text-[0.9375rem] font-semibold underline decoration-[var(--omlu-border-strong)] underline-offset-4 transition-colors md:col-start-2 md:row-start-1 md:self-end md:justify-self-end">Explore the Product</Link>
        </section>

        {publicPricingEnabled && <section id="pricing" className="scroll-mt-20 rounded-xl border border-[var(--omlu-border)] bg-[var(--omlu-primary-surface)] px-5 py-6 text-center sm:px-8 sm:py-8" aria-labelledby="landing-pricing-title">
          <p className="omlu-landing-eyebrow">Pricing</p>
          <h2 id="landing-pricing-title" className="mx-auto mt-1 max-w-2xl text-2xl font-semibold leading-tight tracking-tight sm:text-[2rem]">Plans that fit the way you operate.</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-pretty text-[var(--omlu-text-secondary)] sm:text-base">Compare plans for cafés and restaurants that want to keep ordering, kitchen, staff and billing connected.</p>
          <Link href="/pricing" className={`${primaryButton} mt-4`}>View Pricing</Link>
          <p className="mt-3 text-xs font-medium text-[var(--omlu-text-muted)]">Assisted setup and onboarding available.</p>
        </section>}

        <LandingDemoForm planNames={publicPricingEnabled ? PRICING_PLANS.map(({ name }) => name) : undefined} />

        <AndroidDownloadCard variant="landing" />

        <section className="rounded-2xl border border-[var(--omlu-border)] bg-[var(--omlu-primary-surface)] px-6 py-9 text-center sm:py-11" aria-labelledby="final-cta-title">
          <h2 id="final-cta-title" className="omlu-public-section-title text-balance">Ready to run service with OMLU?</h2>
          <div className="mt-5 flex flex-wrap justify-center gap-3 sm:mt-6">
            <Link href="/register" className={primaryButton}>Get Started</Link>
            <Link href="/login" className={secondaryButton}>Sign In</Link>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
