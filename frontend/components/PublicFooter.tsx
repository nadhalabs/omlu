import Link from "next/link";

export function PublicFooter() {
  return (
    <footer className="border-t border-[var(--omlu-border)] px-6 py-7 text-center text-xs font-semibold text-[var(--omlu-text-secondary)]">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
        <span>OMLU · Restaurant ordering and operations</span>
        <nav aria-label="Site information" className="flex flex-wrap items-center justify-center gap-4">
          <Link href="/faq" className="underline hover:text-orange-600">FAQ</Link>
          <Link href="/terms" className="underline hover:text-orange-600">Terms of Service</Link>
          <Link href="/privacy" className="underline hover:text-orange-600">Privacy Policy</Link>
          <Link href="/refunds" className="underline hover:text-orange-600">Refund Policy</Link>
          <Link href="/acceptable-use" className="underline hover:text-orange-600">Acceptable Use</Link>
          <Link href="/service-policy" className="underline hover:text-orange-600">Service Policy</Link>
        </nav>
      </div>
    </footer>
  );
}
