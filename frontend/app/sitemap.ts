import type { MetadataRoute } from "next";
import { publicPaths, publicSiteOrigin } from "@/lib/publicSeo";

export default function sitemap(): MetadataRoute.Sitemap {
  return publicPaths.map((path) => ({ url: `${publicSiteOrigin}${path}` }));
}
