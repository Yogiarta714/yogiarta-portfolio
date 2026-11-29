import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Container } from "@/components/site/container";
import { ProjectDetail } from "@/components/site/project-detail";
import {
    getProjectBySlug,
    getPublishedSlugs,
} from "@/lib/public-queries/projects";

export async function generateStaticParams() {
    const slugs = await getPublishedSlugs();
    // Cache Components menolak daftar kosong saat build
    return slugs.length > 0 ? slugs.map((slug) => ({ slug })) : [{ slug: "_" }];
}

export async function generateMetadata({
    params,
}: PageProps<"/projects/[slug]">): Promise<Metadata> {
    const { slug } = await params;
    const project = await getProjectBySlug(slug);
    if (!project) return { title: "Project not found" };

    return {
        title: project.title,
        description: project.summary,
        openGraph: {
            title: project.title,
            description: project.summary,
            images: project.thumbUrl ? [project.thumbUrl] : undefined,
        },
    };
}

async function ProjectContent({
    params,
}: {
    params: PageProps<"/projects/[slug]">["params"];
}) {
    const { slug } = await params;
    const project = await getProjectBySlug(slug);
    if (!project) notFound();

    return <ProjectDetail project={project} />;
}

export default function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
    return (
        <Suspense
            fallback={
                <Container className="pt-36 pb-24">
                    <p className="text-s-muted font-mono text-sm">
                        Loading project…
                    </p>
                </Container>
            }
        >
            <ProjectContent params={params} />
        </Suspense>
    );
}
