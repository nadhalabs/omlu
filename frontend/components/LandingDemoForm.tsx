"use client";

import Image from "next/image";
import { FormEvent, useState } from "react";

const initialForm = { name: "", phone: "", restaurant_name: "", city: "", email: "" };

export function LandingDemoForm({ planNames }: { planNames?: readonly string[] }) {
  const [form, setForm] = useState(initialForm);
  // The sales-lead API requires the existing default plan even when the selector is hidden.
  const [selectedPlan, setSelectedPlan] = useState("Standard");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError("");
    try {
      const response = await fetch("/api/sales-leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          phone: `+91${form.phone.replace(/\D/g, "")}`,
          email: form.email.trim() || null,
          selected_plan: selectedPlan,
          request_type: "demo",
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const detail = data?.detail;
        throw new Error(typeof detail === "object" && detail?.message ? detail.message : typeof detail === "string" ? detail : "We could not save your request. Please try again.");
      }
      setSuccess(true);
      setForm(initialForm);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "We could not save your request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section aria-labelledby="landing-demo-title" className="grid items-center gap-7 pt-2 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-12 lg:pt-4">
      <div className="flex w-full min-w-0 max-w-[600px] flex-col justify-self-center lg:justify-self-start">
        <p className="omlu-landing-eyebrow">Book a demo</p>
        <h2 id="landing-demo-title" className="omlu-public-section-title mt-2 max-w-xl text-pretty">See how OMLU fits your restaurant.</h2>
        <p className="omlu-public-copy mt-4 max-w-[52ch] text-pretty">Tell us about your restaurant. Our onboarding team will contact you, understand your operations and help you get started with OMLU.</p>
        <Image
          src="/omlu-cc.png"
          alt="OMLU chef helping a restaurant with onboarding"
          width={1536}
          height={1024}
          className="mx-auto mt-6 h-auto w-full max-w-[360px] object-contain lg:mx-0 lg:max-w-[440px]"
          sizes="(min-width: 1024px) 440px, (min-width: 400px) 360px, calc(100vw - 2rem)"
        />
      </div>

      {success ? (
        <div id="demo" role="status" className="flex w-full max-w-[600px] scroll-mt-20 flex-col items-center justify-self-center rounded-xl border border-[var(--omlu-success-border)] bg-[var(--omlu-primary-surface)] p-6 text-center sm:p-8 lg:justify-self-end">
          <span aria-hidden="true" className="flex size-12 items-center justify-center rounded-full bg-[var(--omlu-success-background)] text-2xl font-black text-[var(--omlu-success-text)]">✓</span>
          <h3 className="mt-5 text-2xl font-black">Request received.</h3>
          <p className="mt-3 max-w-md leading-7 text-[var(--omlu-text-secondary)]">Our onboarding team will contact you shortly to help you get started with OMLU.</p>
          <button type="button" onClick={() => setSuccess(false)} className="omlu-landing-button omlu-landing-button-secondary mt-5">Send another request</button>
        </div>
      ) : (
        <form id="demo" onSubmit={submit} className="w-full max-w-[600px] scroll-mt-22 justify-self-center rounded-2xl border border-[var(--omlu-border)] bg-[var(--omlu-primary-surface)] p-5 sm:p-7 lg:justify-self-end lg:p-8">
          {error && <div role="alert" className="mb-6 rounded-lg border border-[var(--omlu-destructive-border)] bg-[var(--omlu-destructive-background)] p-4 text-sm font-semibold text-[var(--omlu-destructive-text)]">{error}</div>}
          <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
            <Field label="Name" required><input required autoComplete="name" placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="omlu-lead-input" /></Field>
            <Field label="Phone number" required><div className="omlu-phone-input"><span aria-hidden="true" className="omlu-phone-prefix">+91</span><input required aria-label="Indian phone number" inputMode="numeric" autoComplete="tel-national" pattern="[6-9][0-9]{9}" title="Enter a valid 10-digit Indian mobile number" maxLength={10} placeholder="98765 43210" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, "").slice(0, 10) })} /></div></Field>
            <Field label="Restaurant name" required><input required autoComplete="organization" placeholder="Restaurant name" value={form.restaurant_name} onChange={(e) => setForm({ ...form, restaurant_name: e.target.value })} className="omlu-lead-input" /></Field>
            <Field label="City" required><input required autoComplete="address-level2" placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="omlu-lead-input" /></Field>
            <Field label="Email" hint="Optional" className="sm:col-span-2"><input type="email" autoComplete="email" placeholder="you@restaurant.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="omlu-lead-input" /></Field>
            {planNames && <Field label="Interested plan" className="sm:col-span-2"><select value={selectedPlan} onChange={(e) => setSelectedPlan(e.target.value)} className="omlu-lead-input">{planNames.map((name) => <option key={name}>{name}</option>)}</select></Field>}
          </div>
          <button type="submit" disabled={submitting} aria-busy={submitting} className="omlu-landing-button omlu-landing-button-primary mt-6 w-full">{submitting ? "Sending request…" : "Request Demo"}</button>
        </form>
      )}
    </section>
  );
}

function Field({ label, hint, required = false, className = "", children }: { label: string; hint?: string; required?: boolean; className?: string; children: React.ReactNode }) {
  return <label className={`block min-w-0 text-sm font-semibold ${className}`}><span className="mb-2 flex min-h-5 items-center gap-2"><span>{label}{required && <span className="text-[var(--omlu-accent-text)]"> *</span>}</span>{hint && <span className="text-xs font-medium text-[var(--omlu-public-copy)]">{hint}</span>}</span>{children}</label>;
}
