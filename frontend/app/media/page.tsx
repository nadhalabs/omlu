import type { Metadata } from "next";
import Image from "next/image";
import { LandingHeader } from "@/components/LandingHeader";
import { LandingThemeToggle } from "@/components/LandingThemeToggle";
import { PublicFooter } from "@/components/PublicFooter";
import { mediaAssetUrl, mediaImageObject, omluLogo, publicMediaAssets } from "@/lib/publicMedia";
import { publicPageMetadata, publicSiteOrigin } from "@/lib/publicSeo";

const title = "Media Library | OMLU";
const description = "Official OMLU logo, brand illustrations and promotional artwork for OMLU restaurant ordering and operations software by Nadha Labs.";
const mediaUrl = `${publicSiteOrigin}/media`;
const pageMetadata = publicPageMetadata("/media", title, description);

export const metadata: Metadata = {
  ...pageMetadata,
  robots: {
    index: true,
    follow: true,
    "max-image-preview": "large",
  },
  openGraph: {
    ...pageMetadata.openGraph,
    images: [{
      url: mediaAssetUrl(omluLogo),
      width: omluLogo.width,
      height: omluLogo.height,
      alt: omluLogo.alt,
    }],
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  "@id": `${mediaUrl}#collection`,
  url: mediaUrl,
  name: title,
  description,
  isPartOf: { "@id": `${publicSiteOrigin}/#website` },
  publisher: { "@id": `${publicSiteOrigin}/#organization` },
  image: publicMediaAssets.map(mediaImageObject),
  primaryImageOfPage: { "@id": mediaImageObject(omluLogo)["@id"] },
};

export default function MediaPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--omlu-page-background)] font-sans text-[var(--omlu-text-primary)]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <LandingHeader themeToggle={<LandingThemeToggle />} />
      <main className="omlu-landing-container flex flex-1 flex-col gap-8 py-9 sm:gap-10 sm:py-12">
        <section aria-labelledby="media-title" className="max-w-3xl">
          <h1 id="media-title" className="omlu-public-title">
            OMLU Media Library
          </h1>
          <p className="omlu-public-lead mt-4 max-w-[65ch] text-pretty">
            Official brand assets and illustrations for OMLU, restaurant ordering and operations software by Nadha Labs.
          </p>
        </section>

        <section aria-label="OMLU brand assets" className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {publicMediaAssets.map((asset) => (
            <figure key={asset.path} className="flex min-w-0 flex-col rounded-2xl border border-[var(--omlu-border)] bg-[var(--omlu-primary-surface)]">
              <div className="flex aspect-[3/2] items-center justify-center rounded-t-2xl border-b border-[var(--omlu-border)] bg-[var(--omlu-page-background)] p-5 sm:p-6">
                {/* Keep the original public image URLs in the initial HTML and sitemap. */}
                <Image
                  src={asset.path}
                  alt={asset.alt}
                  width={asset.width}
                  height={asset.height}
                  unoptimized
                  className="max-h-full max-w-full object-contain"
                />
              </div>
              <figcaption className="flex flex-1 flex-col p-5 sm:p-6">
                <h2 className="text-lg font-semibold leading-6 tracking-tight">{asset.title}</h2>
                <p className="omlu-public-copy mt-3 text-pretty">{asset.caption}</p>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
                  <span className="text-sm font-medium text-[var(--omlu-public-copy)]">PNG · {asset.width} × {asset.height}</span>
                  <a
                    href={asset.path}
                    aria-label={`View original: ${asset.title}`}
                    className="omlu-landing-button omlu-landing-button-secondary"
                  >
                    View original
                  </a>
                </div>
              </figcaption>
            </figure>
          ))}
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
