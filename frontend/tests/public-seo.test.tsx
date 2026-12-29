import assert from "node:assert/strict";
import test from "node:test";
import robots from "../app/robots";
import sitemap from "../app/sitemap";
import { publicPageMetadata } from "../lib/publicSeo";
import nextConfig from "../next.config";

test("sitemap and metadata use the same canonical URLs for public routes", () => {
  const paths = [
    "/", "/product", "/pricing", "/register", "/login", "/faq",
    "/terms", "/privacy", "/refunds", "/acceptable-use", "/service-policy", "/media",
  ] as const;
  const urls = paths.map((path) => `https://www.omlu.in${path}`);
  assert.deepEqual(sitemap().map(({ url }) => url), urls);

  paths.forEach((path, index) => {
    const metadata = publicPageMetadata(path, "Test title", "Test description");
    assert.equal(metadata.alternates?.canonical, urls[index]);
    assert.equal(metadata.openGraph?.url, urls[index]);
    assert.equal(metadata.openGraph?.siteName, "OMLU");
  });
});

test("robots keeps noindex responses crawlable and advertises the public sitemap", async () => {
  assert.deepEqual(robots(), {
    rules: { userAgent: "*", allow: "/" },
    sitemap: "https://www.omlu.in/sitemap.xml",
  });

  const rules = await nextConfig.headers?.();
  assert.deepEqual(rules?.map(({ source }) => source), [
    "/admin/:path*", "/staff/:path*", "/kitchen/:path*", "/platform/:path*",
    "/menu/:path*", "/session/:path*", "/order/:path*", "/bill/:path*",
    "/receipt/:path*", "/complete/:path*", "/api/:path*",
  ]);
  for (const { headers } of rules ?? []) {
    assert.deepEqual(headers, [{ key: "X-Robots-Tag", value: "noindex" }]);
  }
});
