import { publicSiteOrigin } from "@/lib/publicSeo";

export type PublicMediaAsset = {
  path: `/images/${string}.png`;
  title: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
};

// Use only approved OMLU artwork. Existing icon and landing-page URLs
// remain available; the logo and demo assets are supplied OMLU artwork.
export const omluLogo: PublicMediaAsset = {
  path: "/images/omlu-logo.png",
  title: "Official OMLU logo",
  alt: "Orange circular OMLU brand mark with a loop and angled stroke on a transparent background",
  caption: "The official OMLU brand mark.",
  width: 720,
  height: 707,
};

export const publicMediaAssets: readonly PublicMediaAsset[] = [
  omluLogo,
  {
    path: "/images/omlu-restaurant-operations-platform.png",
    title: "OMLU promotional banner",
    alt: "Orange OMLU logo and restaurant operations platform wordmark above QR ordering, kitchen workflow, billing and GST, and performance icons",
    caption: "Official promotional banner introducing OMLU and its core restaurant operations features.",
    width: 1672,
    height: 941,
  },
  {
    path: "/images/omlu-restaurant-dashboard-showcase.png",
    title: "OMLU product showcase",
    alt: "Promotional mockup of a Nadha Café restaurant dashboard on a laptop alongside a phone displaying a scan-to-order QR code",
    caption: "Illustrative product showcase of restaurant management and QR ordering. The dashboard, figures and QR code are mockup content, not a live product screenshot.",
    width: 1671,
    height: 941,
  },
  {
    path: "/images/omlu-landing.png",
    title: "OMLU restaurant operations illustration",
    alt: "OMLU chef mascot holding a tablet beside a table QR code, phone menu, kitchen order display and receipt printer",
    caption: "Official homepage artwork illustrating QR ordering, kitchen workflows and restaurant billing.",
    width: 1536,
    height: 1024,
  },
  {
    path: "/images/omlu-restaurant-demo.png",
    title: "OMLU restaurant demo illustration",
    alt: "OMLU chef mascot on a phone call at a desk with a tablet, QR sign, laptop and kitchen order display",
    caption: "Promotional artwork for OMLU’s restaurant demonstrations and assisted setup.",
    width: 1536,
    height: 1024,
  },
];

export function mediaAssetUrl(asset: PublicMediaAsset): string {
  return `${publicSiteOrigin}${asset.path}`;
}

export function mediaImageObject(asset: PublicMediaAsset) {
  const url = mediaAssetUrl(asset);
  return {
    "@type": "ImageObject",
    "@id": `${url}#image`,
    contentUrl: url,
    name: asset.title,
    description: asset.alt,
    caption: asset.caption,
    encodingFormat: "image/png",
    width: asset.width,
    height: asset.height,
  };
}
