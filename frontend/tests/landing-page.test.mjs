import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

const read = (path) => fs.readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const page = read("app/page.tsx");
const header = read("components/LandingHeader.tsx");
const pricing = read("lib/pricing.ts");
const demoForm = read("components/LandingDemoForm.tsx");
const globals = read("app/globals.css");

test("landing header is minimal, sticky, and routes correctly", () => {
  assert.match(page, /<LandingHeader/);
  assert.match(header, /sticky top-0/);
  assert.match(header, /backdrop-blur-md/);
  for (const label of ["Product", "Sign In", "Get Started"]) assert.match(header, new RegExp(`>${label}<`));
  assert.match(header, /href="\/product"/);
  assert.match(header, /href="\/login"/);
  assert.match(header, /href="\/register"/);
  assert.match(header, /aria-expanded=\{menuOpen\}/);
  assert.match(header, /min-h-12/);
});

test("public headers link to the demo request form", () => {
  assert.match(header, /href="\/#demo"[^>]*>Book a Demo</);
  assert.match(header, /const primaryButton = "[^"]*omlu-landing-button-primary/);
  assert.match(page, /<LandingDemoForm/);
  assert.match(demoForm, /id="demo"/);
  assert.match(demoForm, /fetch\("\/api\/sales-leads"/);
  for (const label of ["Name", "Phone number", "Restaurant name", "City", "Email", "Interested plan"]) assert.match(demoForm, new RegExp(`label="${label}"`));
  assert.doesNotMatch(demoForm, /Number of outlets|number_of_outlets/);
  assert.match(demoForm, /Request received\./);
});

test("landing preserves the hero and product anchor", () => {
  assert.match(page, /Restaurant operations/);
  assert.match(page, /<h1[^>]*>\s*OMLU/);
  assert.match(page, /id="product"/);
  assert.match(globals, /scroll-behavior: smooth/);
});

test("pilot pricing is gated while the original pricing route and demo contract are retained", () => {
  assert.match(read("lib/publicSeo.ts"), /publicPricingEnabled = false/);
  assert.match(read("app/pricing/page.tsx"), /if \(!publicPricingEnabled\) notFound\(\)/);
  assert.match(page, /publicPricingEnabled && <section id="pricing"/);
  assert.match(header, /publicPricingEnabled && <Link href="\/pricing"/);
  assert.match(read("app/product/page.tsx"), /publicPricingEnabled && <Link href="\/pricing"/);
  assert.match(page, /planNames=\{publicPricingEnabled \?/);
  assert.match(demoForm, /useState\("Standard"\)/);
  assert.match(demoForm, /selected_plan: selectedPlan/);
  assert.match(pricing, /PRICING_PLANS/);
});
