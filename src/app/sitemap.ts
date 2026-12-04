import type { MetadataRoute } from "next";
import { getPublishedSlugs } from "@/lib/public-queries/projects";
import { getSiteUrl } from "@/lib/site-url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const base = getSiteUrl();
    const slugs = await getPublishedSlugs();

    return [
        { url: base, priority: 1 },
        { url: `${base}/projects`, priority: 0.8 },
        ...slugs.map((slug) => ({
            url: `${base}/projects/${slug}`,
            priority: 0.6,
        })),
    ];
}
