import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/site/container";
import { ProjectsExplorer } from "@/components/site/projects-explorer";
import { getAllProjects } from "@/lib/public-queries/projects";

export const metadata: Metadata = {
    title: "Projects",
    description:
        "Everything I have built so far, from coursework to things I made for fun.",
};

export default async function ProjectsPage() {
    const projects = await getAllProjects();

    return (
        <Container className="pt-36 pb-24">
            <Link
                href="/"
                className="text-s-muted hover:text-s-fg inline-flex items-center gap-2 py-1.5 font-mono text-[13px] transition-colors"
            >
                ← Back to home
            </Link>
            <h1 className="font-heading mt-4 text-[clamp(34px,5vw,64px)] leading-[1.04] font-bold tracking-[-0.035em] text-balance">
                All projects
            </h1>
            <p className="text-s-muted mt-3.5 max-w-155 text-[17px]">
                Everything I have built so far, from coursework to things I made
                for fun. Newest first.
            </p>

            {projects.length === 0 ? (
                <p className="text-s-muted mt-12">
                    No projects have been published yet.
                </p>
            ) : (
                <ProjectsExplorer projects={projects} />
            )}
        </Container>
    );
}
