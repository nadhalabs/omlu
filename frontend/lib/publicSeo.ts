import type { Metadata } from "next";

export const publicSiteOrigin = "https://www.omlu.in";
export const publicPricingEnabled = false;

const sitePagePaths = [
  "/",
  "/product",
  "/pricing",
  "/register",
  "/login",
  "/faq",
  "/terms",
  "/privacy",
  "/refunds",
  "/acceptable-use",
  "/service-policy",
  "/media",
] as const;

export const publicPaths = sitePagePaths.filter((path) => publicPricingEnabled || path !== "/pricing");

export function publicPageMetadata(
  path: (typeof sitePagePaths)[number],
  title: string,
  description: string,
): Metadata {
  const url = `${publicSiteOrigin}${path}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", siteName: "OMLU", title, description, url },
  };
}
