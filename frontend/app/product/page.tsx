import Link from "next/link";
import { LandingHeader } from "@/components/LandingHeader";
import { LandingThemeToggle } from "@/components/LandingThemeToggle";
import { PublicFooter } from "@/components/PublicFooter";
import { publicPageMetadata } from "@/lib/publicSeo";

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
    description: "Review sales and business performance. The pricing page lists reporting and GST tools by plan.",
  },
];

export default function ProductPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--omlu-page-background)] text-[var(--omlu-text-primary)]">
      <LandingHeader isProductPage themeToggle={<LandingThemeToggle />} />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-12 px-5 pb-14 pt-12 sm:gap-16 sm:px-8 sm:pt-20">
        <section aria-labelledby="product-title" className="max-w-3xl">
          <p className="text-sm font-bold text-[var(--omlu-text-secondary)]">OMLU Product</p>
          <h1 id="product-title" className="mt-4 text-balance text-4xl font-black tracking-tight sm:text-6xl">
            One platform for restaurant operations
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-[var(--omlu-text-secondary)]">
            Follow the service from the first order to the final bill. OMLU connects tables, kitchen staff and the billing counter in a shared workspace.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link href="/register" className="inline-flex min-h-12 items-center justify-center rounded-lg bg-[var(--omlu-primary-action)] px-5 text-sm font-bold text-[var(--omlu-primary-action-text)] hover:brightness-95">
              Get Started
            </Link>
            <Link href="/pricing" className="inline-flex min-h-12 items-center justify-center rounded-lg border border-[var(--omlu-border-strong)] px-5 text-sm font-bold hover:bg-[var(--omlu-hover-background)]">
              View Pricing
            </Link>
          </div>
        </section>

        <section aria-labelledby="restaurant-operations">
          <h2 id="restaurant-operations" className="text-2xl font-black tracking-tight sm:text-3xl">Restaurant operations</h2>
          <ul className="mt-5 grid gap-4 md:grid-cols-3">
            {serviceSteps.map(({ title, description }) => (
              <li key={title} className="rounded-2xl border border-[var(--omlu-border)] bg-[var(--omlu-primary-surface)] p-6">
                <h3 className="text-lg font-bold">{title}</h3>
                <p className="mt-3 leading-7 text-[var(--omlu-text-secondary)]">{description}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="restaurant-management" className="border-t border-[var(--omlu-border)] pt-8">
          <h2 id="restaurant-management" className="text-2xl font-black tracking-tight sm:text-3xl">Manage your restaurant</h2>
          <div className="mt-5 grid gap-6 sm:grid-cols-2 sm:gap-10">
            {managementFeatures.map(({ title, description }) => (
              <div key={title}>
                <h3 className="text-lg font-bold">{title}</h3>
                <p className="mt-2 leading-7 text-[var(--omlu-text-secondary)]">{description}</p>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="cinema-operations" className="rounded-2xl border border-[var(--omlu-border)] px-6 py-7 sm:px-8">
          <h2 id="cinema-operations" className="text-xl font-bold">Cinema operations</h2>
          <p className="mt-2 leading-7 text-[var(--omlu-text-secondary)]">Cinema operations are in development, including screen and seat setup, QR concession ordering during shows, and delivery to seats. Public registration is available for restaurants.</p>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
