import type { MetadataRoute } from "next";
import { mediaAssetUrl, publicMediaAssets } from "@/lib/publicMedia";
import { publicPaths, publicSiteOrigin } from "@/lib/publicSeo";

export default function sitemap(): MetadataRoute.Sitemap {
  return publicPaths.map((path) => ({
    url: `${publicSiteOrigin}${path}`,
    ...(path === "/media" ? { images: publicMediaAssets.map(mediaAssetUrl) } : {}),
  }));
}
