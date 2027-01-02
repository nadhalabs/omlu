import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

const read = (path) => fs.readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const page = read("app/faq/page.tsx");
const content = read("app/faq/faqContent.ts");
const home = read("app/page.tsx");
const login = read("app/login/LoginClient.tsx");
const notFound = read("app/not-found.tsx");
const llms = read("public/llms.txt");

test("public FAQ route has the expected product heading and positioning", () => {
  assert.match(page, /Questions about OMLU\?/);
  assert.match(page, /A simpler way to run your restaurant every day\./);
  assert.match(content, /restaurant software that brings QR ordering, kitchen display, staff operations and billing/);
  assert.match(content, /restaurants in India/);
});

test("FAQ covers real ordering, kitchen, billing, staff, and restaurant use cases", () => {
  for (const question of [
    "How does QR ordering work?",
    "Can the kitchen display work on a phone or tablet?",
    "Does OMLU support restaurant billing?",
    "Can restaurant staff use OMLU on their phones?",
    "Is OMLU suitable for small cafés and restaurants?",
  ]) {
    assert.match(content, new RegExp(question.replace(/[?]/g, "\\?")));
  }
  assert.match(content, /do not need to install an app/);
  assert.match(content, /does not require proprietary ordering hardware/);
  assert.match(content, /does not currently present an online payment gateway/);
});

test("FAQ includes accurate company attribution and registration path", () => {
  assert.match(content, /OMLU is built by Nadha Labs/);
  assert.match(content, /Kailasanadh G in 2025/);
  assert.match(content, /Create Restaurant registration flow/);
  assert.match(page, /href="\/register"/);
});

test("FAQ registers its route and title with public page metadata", () => {
  assert.match(page, /publicPageMetadata\(\s*"\/faq",\s*"FAQ \| OMLU"/);
});

test("FAQ JSON-LD is generated from the same visible FAQ collection", () => {
  assert.match(page, /"@type": "FAQPage"/);
  assert.match(page, /FAQ_ITEMS\.map/);
  assert.match(page, /name: item\.question/);
  assert.match(page, /text: item\.answer/);
  assert.match(page, /application\/ld\+json/);
});

test("FAQ is public and does not expose operational routes", () => {
  assert.doesNotMatch(page, /href="\/(admin|staff|kitchen)/);
  assert.doesNotMatch(content, /session token|join code|restaurant slug|restaurant ID/i);
});

test("homepage and login share the footer that links to the FAQ company answer", () => {
  assert.match(home, /<PublicFooter\s*\/>/);
  assert.match(login, /<PublicFooter\s*\/>/);
  assert.match(read("components/PublicFooter.tsx"), /href="\/faq#about-omlu"/);
  assert.match(content, /id: "about-omlu"/);
});

test("FAQ disclosures and responsive shell preserve accessibility", () => {
  assert.match(page, /<details/);
  assert.match(page, /<summary/);
  assert.match(page, /min-h-14/);
  assert.match(page, /omlu-landing-container/);
  assert.match(page, /focus-visible:outline/);
});

test("llms.txt links to the canonical public homepage, Product, and FAQ", () => {
  assert.match(llms, /\[OMLU\]\(https:\/\/www\.omlu\.in\/\)/);
  assert.match(llms, /\[Product\]\(https:\/\/www\.omlu\.in\/product\)/);
  assert.match(llms, /\[FAQ\]\(https:\/\/www\.omlu\.in\/faq\)/);
  assert.doesNotMatch(llms, /https:\/\/www\.omlu\.in\/(admin|staff|kitchen|session|order|bill)/);
});

test("completed 404 page remains unchanged by FAQ integration", () => {
  assert.match(notFound, /omlu-404-chef\.png/);
  assert.doesNotMatch(notFound, /href="\/faq"/);
});
