import "server-only";
import { eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db";
import { media, profile } from "@/db/schema";

const FALLBACK_DESCRIPTION =
    "Personal portfolio: projects, experience, and certificates.";

export async function getSeo() {
    "use cache";
    cacheLife("hours");
    cacheTag("site");

    const [row] = await db
        .select({
            fullName: profile.fullName,
            shortName: profile.shortName,
            heroSummary: profile.heroSummary,
            seoTitle: profile.seoTitle,
            seoDescription: profile.seoDescription,
            ogUrl: media.blobUrl,
            ogAlt: media.altText,
        })
        .from(profile)
        .leftJoin(media, eq(profile.ogImageMediaId, media.id))
        .limit(1);

    const brand =
        row?.shortName?.trim() || row?.fullName?.trim() || "Portfolio";

    return {
        brand,
        title: row?.seoTitle?.trim() || `${brand} | Portfolio`,
        description:
            row?.seoDescription?.trim() ||
            row?.heroSummary?.trim() ||
            FALLBACK_DESCRIPTION,
        ogUrl: row?.ogUrl ?? null,
        ogAlt: row?.ogAlt?.trim() || `${brand} portfolio`,
    };
}
