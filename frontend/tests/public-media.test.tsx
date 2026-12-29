import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { JSDOM } from "jsdom";
import { renderToStaticMarkup } from "react-dom/server";
import MediaPage, { metadata } from "../app/media/page";
import sitemap from "../app/sitemap";
import { ThemeProvider } from "../components/ThemeProvider";
import { mediaAssetUrl, omluLogo, publicMediaAssets } from "../lib/publicMedia";

const readPublicAsset = (path: string) => readFileSync(new URL(`../public${path}`, import.meta.url));

test("media candidates are actual PNG files with the declared intrinsic dimensions", () => {
  assert.equal(new Set(publicMediaAssets.map(({ path }) => path)).size, publicMediaAssets.length);
  for (const asset of publicMediaAssets) {
    const file = readPublicAsset(asset.path);
    assert.equal(file.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
    assert.equal(file.readUInt32BE(16), asset.width);
    assert.equal(file.readUInt32BE(20), asset.height);
    assert.ok(asset.alt && asset.caption && asset.title);
    assert.match(mediaAssetUrl(asset), /^https:\/\/www\.omlu\.in\/images\/omlu-[a-z0-9-]+\.png$/);
  }
  assert.deepEqual([omluLogo.width, omluLogo.height], [720, 707]);
  assert.notDeepEqual(readPublicAsset(omluLogo.path), readPublicAsset("/apple-touch-icon.png"));
  assert.deepEqual(readPublicAsset("/images/omlu-restaurant-demo.png"), readPublicAsset("/omlu-cc.png"));
  assert.ok(omluLogo.width >= 112 && omluLogo.height >= 112);
});

test("the canonical media page has direct image sitemap entries and permits indexing", () => {
  const page = sitemap().find(({ url }) => url === "https://www.omlu.in/media");
  assert.deepEqual(page?.images, publicMediaAssets.map(mediaAssetUrl));
  assert.equal(metadata.alternates?.canonical, page?.url);
  assert.equal(metadata.openGraph?.url, page?.url);
  assert.deepEqual(metadata.robots, {
    index: true,
    follow: true,
    "max-image-preview": "large",
  });
});

test("media HTML renders original image paths, captions and consistent ImageObject data", () => {
  const html = renderToStaticMarkup(<ThemeProvider><MediaPage /></ThemeProvider>);
  const document = new JSDOM(html).window.document;
  const brand = document.querySelector('header a[aria-label="OMLU home"]');
  assert.equal(brand?.textContent?.trim(), "OMLU");
  const brandImage = brand?.querySelector("img");
  assert.equal(brandImage?.getAttribute("src"), omluLogo.path);
  assert.equal(brandImage?.getAttribute("alt"), "");
  const figures = [...document.querySelectorAll("main figure")];
  assert.equal(figures.length, publicMediaAssets.length);
  const scripts = document.querySelectorAll('script[type="application/ld+json"]');
  assert.equal(scripts.length, 1);
  const schema = JSON.parse(scripts[0].textContent ?? "");
  assert.equal(schema["@type"], "CollectionPage");
  assert.equal(schema.url, "https://www.omlu.in/media");
  assert.equal(schema.publisher["@id"], "https://www.omlu.in/#organization");
  assert.equal(schema.image.length, figures.length);

  publicMediaAssets.forEach((asset, index) => {
    const figure = figures[index];
    const image = figure.querySelector("img");
    assert.equal(image?.getAttribute("src"), asset.path);
    assert.equal(image?.getAttribute("alt"), asset.alt);
    assert.equal(image?.getAttribute("width"), String(asset.width));
    assert.equal(image?.getAttribute("height"), String(asset.height));
    assert.ok(figure.querySelector("figcaption")?.textContent?.includes(asset.caption));
    assert.equal(figure.querySelector("a")?.getAttribute("href"), asset.path);
    assert.equal(schema.image[index]["@type"], "ImageObject");
    assert.equal(schema.image[index].contentUrl, mediaAssetUrl(asset));
    assert.equal(schema.image[index].caption, asset.caption);
    assert.equal(schema.image[index].width, asset.width);
    assert.equal(schema.image[index].height, asset.height);
  });
  assert.equal(schema.primaryImageOfPage["@id"], schema.image[0]["@id"]);
  assert.equal(document.querySelector('a[href="/media"]'), null);
});

test("the existing home Organization graph references the official logo without adding a second Organization", () => {
  const home = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
  assert.match(home, /logo: mediaAssetUrl\(omluLogo\)/);
  assert.equal(home.match(/"@type": "Organization"/g)?.length, 1);
  for (const path of ["app/page.tsx", "components/LandingHeader.tsx", "components/PublicFooter.tsx"]) {
    const source = readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
    assert.doesNotMatch(source, /href=["']\/media["']/);
  }
});

test("the promotional banner and product showcase retain distinct, accurate labels", () => {
  const banner = publicMediaAssets.find(({ path }) => path === "/images/omlu-restaurant-operations-platform.png");
  const showcase = publicMediaAssets.find(({ path }) => path === "/images/omlu-restaurant-dashboard-showcase.png");
  assert.ok(banner && showcase);
  assert.equal(banner.title, "OMLU promotional banner");
  assert.equal(showcase.title, "OMLU product showcase");
  assert.match(showcase.caption, /not a live product screenshot/);
  assert.deepEqual([banner.width, banner.height], [1672, 941]);
  assert.deepEqual([showcase.width, showcase.height], [1671, 941]);
});

test("404 artwork stays available to the error page but is not promoted in the media library or sitemap", () => {
  assert.ok(readPublicAsset("/images/omlu-404-chef.png").length > 0);
  assert.ok(!publicMediaAssets.some(({ path }) => path === "/images/omlu-404-chef.png"));
  assert.ok(!sitemap().some(({ images }) => images?.includes("https://www.omlu.in/images/omlu-404-chef.png")));
  const notFound = readFileSync(new URL("../app/not-found.tsx", import.meta.url), "utf8");
  assert.match(notFound, /\/images\/omlu-404-chef\.png/);
});
