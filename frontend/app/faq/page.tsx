import Link from "next/link";
import { LandingHeader } from "@/components/LandingHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { publicPageMetadata } from "@/lib/publicSeo";
import { LandingThemeToggle } from "@/components/LandingThemeToggle";
import { FAQ_ITEMS } from "./faqContent";

export const metadata = publicPageMetadata(
  "/faq",
  "FAQ | OMLU",
  "Answers to common questions about OMLU restaurant software, QR ordering, kitchen display, staff operations and billing.",
);

export default function FaqPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <div className="flex min-h-screen flex-col bg-[var(--omlu-page-background)] font-sans text-[var(--omlu-text-primary)]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

      <LandingHeader themeToggle={<LandingThemeToggle />} />

      <main className="omlu-landing-container flex-1 py-9 sm:py-12">
        <div className="max-w-4xl">
          <section aria-labelledby="faq-title">
            <p className="omlu-landing-eyebrow">FAQ</p>
            <h1 id="faq-title" className="omlu-public-title mt-2 text-balance">
              Questions about OMLU?
            </h1>
            <p className="omlu-public-lead mt-4 max-w-[60ch] text-pretty">
              Everything you need to know about ordering, kitchen operations, staff workflows and billing with OMLU.
            </p>
            <p className="mt-3 text-[0.9375rem] font-medium leading-6">
              A simpler way to run your restaurant every day.
            </p>
          </section>

          <section aria-label="Frequently asked questions" className="mt-8 grid gap-3 sm:mt-9">
            {FAQ_ITEMS.map((item, index) => (
              <details
                key={item.question}
                open={index === 0 || "id" in item}
                className="group rounded-xl border border-[var(--omlu-border)] bg-[var(--omlu-primary-surface)]"
              >
                <summary id={"id" in item ? item.id : undefined} className="flex min-h-14 scroll-mt-22 cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-5 py-3.5 text-left text-base font-semibold leading-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--omlu-accent-text)] sm:px-6 [&::-webkit-details-marker]:hidden">
                  <span>{item.question}</span>
                  <span aria-hidden="true" className="shrink-0 text-xl text-[var(--omlu-accent-text)] group-open:rotate-45">+</span>
                </summary>
                <p className="omlu-public-copy max-w-[76ch] px-5 pb-5 sm:px-6 sm:pb-6">
                  {item.answer}
                </p>
              </details>
            ))}
          </section>

          <section className="mt-8 rounded-2xl border border-[var(--omlu-border)] bg-[var(--omlu-primary-surface)] p-6 sm:flex sm:items-center sm:justify-between sm:gap-7 sm:p-7" aria-labelledby="faq-start-title">
            <div>
              <h2 id="faq-start-title" className="text-xl font-semibold leading-tight tracking-tight">Ready to set up your restaurant?</h2>
              <p className="omlu-public-copy mt-3 text-pretty">Create your restaurant account and continue through OMLU’s guided setup.</p>
            </div>
            <Link href="/register" className="omlu-landing-button omlu-landing-button-primary mt-5 w-full shrink-0 sm:mt-0 sm:w-auto">
              Create Restaurant
            </Link>
          </section>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
