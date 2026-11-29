import type { Metadata } from "next";
import { SiteEffects } from "@/components/site/site-effects";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteNav } from "@/components/site/site-nav";
import { getSiteProfile } from "@/lib/public-queries/profile";
import { getSeo } from "@/lib/public-queries/seo";
import { getSiteUrl } from "@/lib/site-url";

export async function generateMetadata(): Promise<Metadata> {
    const seo = await getSeo();
    const images = seo.ogUrl ? [{ url: seo.ogUrl, alt: seo.ogAlt }] : undefined;

    return {
        metadataBase: new URL(getSiteUrl()),
        title: { default: seo.title, template: `%s | ${seo.brand}` },
        description: seo.description,
        applicationName: seo.brand,
        openGraph: {
            type: "website",
            siteName: seo.brand,
            title: seo.title,
            description: seo.description,
            images,
        },
        twitter: {
            card: images ? "summary_large_image" : "summary",
            title: seo.title,
            description: seo.description,
            images: seo.ogUrl ? [seo.ogUrl] : undefined,
        },
    };
}

export default async function SiteLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const profile = await getSiteProfile();

    return (
        <div
            lang="en"
            className="site bg-s-bg text-s-fg flex min-h-dvh flex-col font-sans"
        >
            <SiteEffects />
            <SiteNav brand={profile?.shortName || "Yogi Winata"} />
            <main className="flex-1">{children}</main>
            <SiteFooter />
        </div>
    );
}
