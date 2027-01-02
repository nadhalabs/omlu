"use client";

import Link from "next/link";
import { OmluBrandMark } from "@/components/OmluBrandMark";
import { useEffect, useState, type ReactNode } from "react";
import { LandingThemeToggle } from "@/components/LandingThemeToggle";
import { PublicFooter } from "@/components/PublicFooter";
import { legalConfig } from "@/lib/legalConfig";

interface LegalLayoutProps {
  title: string;
  subtitle: string;
  effectiveDate?: string;
  lastUpdatedDate?: string;
  activePath: string;
  toc?: { id: string; label: string }[];
  summary?: ReactNode;
  children: ReactNode;
}

const POLICY_NAV = [
  { href: "/terms", label: "Terms of Service" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/refunds", label: "Refund & Cancellation" },
  { href: "/acceptable-use", label: "Acceptable Use Policy" },
  { href: "/service-policy", label: "Service & Support Policy" },
];

function DocumentNav({ activePath, mobile = false }: { activePath: string; mobile?: boolean }) {
  return (
    <nav aria-label="Legal documents" className={mobile ? "lg:hidden" : "hidden lg:block"}>
      {!mobile && <p className="mb-4 text-[11px] font-black uppercase tracking-[0.18em] text-[var(--omlu-text-muted)]">Legal documents</p>}
      <ul className={mobile ? "flex snap-x gap-2 overflow-x-auto pb-2" : "space-y-1"}>
        {POLICY_NAV.map((item) => {
          const active = activePath === item.href;
          return <li key={item.href} className={mobile ? "shrink-0 snap-start" : ""}><Link href={item.href} aria-current={active ? "page" : undefined} className={`block rounded-lg text-sm font-semibold transition-colors ${mobile ? "whitespace-nowrap border px-3 py-2.5" : "px-3 py-2.5"} ${active ? "border-[var(--omlu-border)] bg-[var(--omlu-accent-soft)] text-[var(--omlu-accent-text)]" : "border-[var(--omlu-border)] text-[var(--omlu-text-secondary)] hover:bg-[var(--omlu-muted-surface)] hover:text-[var(--omlu-text-primary)]"}`}>{item.label}</Link></li>;
        })}
      </ul>
    </nav>
  );
}

function TableOfContents({ toc, activeId, mobile = false }: { toc: { id: string; label: string }[]; activeId: string; mobile?: boolean }) {
  const list = <ul className={mobile ? "mt-2 border-t border-[var(--omlu-border)] pt-2" : "max-h-[calc(100vh-10rem)] space-y-0.5 overflow-y-auto pr-2"}>{toc.map((item) => <li key={item.id}><a href={`#${item.id}`} aria-current={activeId === item.id ? "location" : undefined} className={`block border-l-2 py-1.5 pl-3 text-xs leading-5 transition-colors ${activeId === item.id ? "border-[var(--omlu-accent-text)] font-semibold text-[var(--omlu-accent-text)]" : "border-transparent text-[var(--omlu-text-muted)] hover:border-[var(--omlu-border-strong)] hover:text-[var(--omlu-text-primary)]"}`}>{item.label}</a></li>)}</ul>;
  if (mobile) return <details className="group rounded-xl border border-[var(--omlu-border)] bg-[var(--omlu-primary-surface)] px-4 lg:hidden"><summary className="flex min-h-11 cursor-pointer list-none items-center justify-between text-sm font-semibold">On this page <span aria-hidden="true" className="text-lg text-[var(--omlu-accent-text)] group-open:rotate-45">+</span></summary>{list}</details>;
  return <nav aria-label="Table of contents" className="hidden lg:block"><p className="mb-4 text-[11px] font-black uppercase tracking-[0.18em] text-[var(--omlu-text-muted)]">On this page</p>{list}</nav>;
}

export default function LegalLayout({ title, subtitle, effectiveDate = legalConfig.effectiveDate, lastUpdatedDate = legalConfig.lastUpdatedDate, activePath, toc = [], summary, children }: LegalLayoutProps) {
  const [activeId, setActiveId] = useState(toc[0]?.id ?? "");

  useEffect(() => {
    if (!toc.length) return;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (visible) setActiveId(visible.target.id);
    }, { rootMargin: "-18% 0px -70% 0px", threshold: 0 });
    toc.forEach(({ id }) => { const element = document.getElementById(id); if (element) observer.observe(element); });
    return () => observer.disconnect();
  }, [toc]);

  return <div className="legal-page min-h-screen bg-[var(--omlu-page-background)] font-sans text-[var(--omlu-text-primary)]">
    <header className="legal-screen-only sticky top-0 z-40 border-b border-[var(--omlu-border)] bg-[color:var(--omlu-primary-surface)]/95 backdrop-blur">
      <div className="omlu-landing-container flex min-h-14 items-center justify-between gap-2 md:min-h-15">
        <Link href="/" aria-label="OMLU home" className="omlu-landing-text-link inline-flex min-h-11 shrink-0 items-center gap-1.5 font-extrabold tracking-tight"><OmluBrandMark className="size-7" /><span>OMLU <span className="hidden font-medium text-[var(--omlu-text-muted)] min-[400px]:inline">Legal</span></span></Link>
        <div className="flex items-center gap-1.5 sm:gap-2"><Link href="/login" className="omlu-landing-text-link inline-flex min-h-11 items-center px-1.5 text-sm font-medium text-[var(--omlu-text-secondary)] sm:px-2">Sign In</Link><Link href="/register" className="omlu-landing-button omlu-landing-button-secondary omlu-landing-nav-button">Register</Link><LandingThemeToggle /></div>
      </div>
    </header>

    <main>
      <section className="border-b border-[var(--omlu-border)] bg-[var(--omlu-primary-surface)] py-8 sm:py-10">
        <div className="omlu-landing-container">
          <p className="omlu-landing-eyebrow">OMLU Legal</p>
          <div className="mt-2 flex items-end justify-between gap-6">
            <div><h1 className="omlu-public-title text-balance">{title}</h1><p className="omlu-public-lead mt-4 max-w-[70ch] text-pretty">{subtitle}</p></div>
            <div className="legal-screen-only hidden shrink-0 sm:block"><button type="button" onClick={() => window.print()} className="omlu-landing-button omlu-landing-button-secondary">Print</button></div>
          </div>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm leading-5 text-[var(--omlu-public-copy)]"><span>Effective {effectiveDate}</span><span>Last updated {lastUpdatedDate}</span></div>
        </div>
      </section>

      <div className="omlu-landing-container py-7 sm:py-9">
        <DocumentNav activePath={activePath} mobile />
        {summary && <div className="mt-5 lg:mt-0">{summary}</div>}
        {toc.length > 0 && <div className="mt-4 lg:hidden"><TableOfContents toc={toc} activeId={activeId} mobile /></div>}
        <div className={`mt-5 grid gap-7 lg:mt-7 ${toc.length ? "lg:grid-cols-[180px_minmax(0,1fr)_180px] xl:grid-cols-[200px_minmax(0,1fr)_200px]" : "lg:grid-cols-[200px_minmax(0,800px)]"}`}>
          <aside className="legal-screen-only hidden lg:block"><div className="sticky top-20"><DocumentNav activePath={activePath} /></div></aside>
          <article className="legal-article min-w-0">{children}</article>
          {toc.length > 0 && <aside className="legal-screen-only hidden lg:block"><div className="sticky top-20"><TableOfContents toc={toc} activeId={activeId} /></div></aside>}
        </div>
      </div>
    </main>

    <PublicFooter />
  </div>;
}
