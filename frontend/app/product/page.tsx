import Link from "next/link";
import { LandingHeader } from "@/components/LandingHeader";
import { LandingThemeToggle } from "@/components/LandingThemeToggle";
import { PublicFooter } from "@/components/PublicFooter";
import { publicPageMetadata, publicPricingEnabled } from "@/lib/publicSeo";

export const metadata = publicPageMetadata(
  "/product",
  "Product | OMLU",
  "Explore OMLU’s restaurant operations platform for table QR ordering, kitchen displays, staff workflows, billing and reporting.",
);

const serviceSteps = [
  {
    title: "QR ordering",
    description: "Guests scan the table’s QR code to browse the menu and place an order in their browser.",
  },
  {
    title: "Kitchen management",
    description: "Kitchen staff see incoming orders, update preparation status and mark items ready for service.",
  },
  {
    title: "Billing and payments",
    description: "Issue bills and receipts, collect payment at the restaurant and record cash or UPI payments in OMLU.",
  },
];

const managementFeatures = [
  {
    title: "Staff management",
    description: "Create individual staff accounts and assign access based on each person’s role in service.",
  },
  {
    title: "Reporting and analytics",
    description: "Review sales and business performance with reporting and GST tools.",
  },
];

export default function ProductPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--omlu-page-background)] font-sans text-[var(--omlu-text-primary)]">
      <LandingHeader isProductPage themeToggle={<LandingThemeToggle />} />
      <main className="omlu-landing-container flex flex-1 flex-col gap-9 py-9 sm:gap-12 sm:py-12">
        <section aria-labelledby="product-title" className="max-w-3xl">
          <p className="omlu-landing-eyebrow">OMLU Product</p>
          <h1 id="product-title" className="omlu-public-title mt-2 text-balance">
            One platform for restaurant operations
          </h1>
          <p className="omlu-public-lead mt-4 max-w-[62ch] text-pretty">
            Follow the service from the first order to the final bill. OMLU connects tables, kitchen staff and the billing counter in a shared workspace.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link href="/register" className="omlu-landing-button omlu-landing-button-primary">
              Get Started
            </Link>
            {publicPricingEnabled && <Link href="/pricing" className="omlu-landing-button omlu-landing-button-secondary">
              View Pricing
            </Link>}
          </div>
        </section>

        <section aria-labelledby="restaurant-operations">
          <h2 id="restaurant-operations" className="omlu-public-section-title">Restaurant operations</h2>
          <ul className="mt-5 grid gap-4 md:grid-cols-3 lg:gap-5">
            {serviceSteps.map(({ title, description }) => (
              <li key={title} className="rounded-2xl border border-[var(--omlu-border)] bg-[var(--omlu-primary-surface)] p-5 lg:p-6">
                <h3 className="text-lg font-semibold leading-6 tracking-tight">{title}</h3>
                <p className="omlu-public-copy mt-3 text-pretty">{description}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="restaurant-management" className="border-t border-[var(--omlu-border)] pt-7 sm:pt-9">
          <h2 id="restaurant-management" className="omlu-public-section-title">Manage your restaurant</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 sm:gap-8">
            {managementFeatures.map(({ title, description }) => (
              <div key={title}>
                <h3 className="text-lg font-semibold leading-6 tracking-tight">{title}</h3>
                <p className="omlu-public-copy mt-2 max-w-[52ch] text-pretty">{description}</p>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="cinema-operations" className="rounded-2xl border border-[var(--omlu-border)] p-6 sm:p-7">
          <h2 id="cinema-operations" className="text-xl font-semibold tracking-tight">Cinema operations</h2>
          <p className="omlu-public-copy mt-3 max-w-[70ch] text-pretty">Cinema operations are in development, including screen and seat setup, QR concession ordering during shows, and delivery to seats. Public registration is available for restaurants.</p>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
