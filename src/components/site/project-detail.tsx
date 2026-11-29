import Link from "next/link";
import { siteButton } from "@/components/site/button-styles";
import { Container } from "@/components/site/container";
import { Gallery } from "@/components/site/gallery";
import { Markdown } from "@/components/site/markdown";
import { OnThisPage } from "@/components/site/on-this-page";
import { SiteImage } from "@/components/site/site-image";
import { extractHeadings } from "@/lib/markdown-toc";
import type { ProjectDetailData } from "@/lib/public-queries/projects";
import { initialsOf } from "@/lib/site-format";

type NeighborProject = NonNullable<ProjectDetailData["previous"]>;

function Neighbor({
    label,
    project,
    next = false,
}: {
    label: string;
    project: NeighborProject;
    next?: boolean;
}) {
    return (
        <Link
            href={`/projects/${project.slug}`}
            className={`border-s-line bg-s-surface hover:border-s-pop flex items-center gap-4 rounded-[22px] border p-3.5 transition-all duration-500 hover:-translate-y-1 ${
                next ? "flex-row-reverse text-right" : ""
            }`}
        >
            <span className="border-s-line bg-s-surface2 relative block size-21 flex-none overflow-hidden rounded-[14px] border">
                {project.thumbUrl ? (
                    <SiteImage
                        src={project.thumbUrl}
                        alt=""
                        fill
                        sizes="84px"
                        className="object-cover"
                    />
                ) : (
                    <span
                        aria-hidden="true"
                        className="s-mono-fallback size-full"
                        style={{ fontSize: 24 }}
                    >
                        {initialsOf(project.title)}
                    </span>
                )}
            </span>
            <span className="min-w-0">
                <small className="text-s-muted block font-mono text-xs">
                    {label}
                </small>
                <b className="font-heading mt-0.5 block text-xl leading-tight font-semibold tracking-[-0.02em]">
                    {project.title}
                </b>
            </span>
        </Link>
    );
}

function Fact({
    label,
    children,
}: {
    label: string;
    children: React.ReactNode;
}) {
    return (
        <div className="bg-s-surface px-5.5 py-4">
            <dt className="text-s-muted font-mono text-[11.5px] tracking-[0.06em] uppercase">
                {label}
            </dt>
            <dd className="mt-0.5 text-base">{children}</dd>
        </div>
    );
}

export function ProjectDetail({ project }: { project: ProjectDetailData }) {
    const { previous, next } = project;
    const headings = extractHeadings(project.descriptionMd);
    const hasGallery = project.gallery.length > 0;
    const showToc = headings.length >= 3;
    const tocItems = showToc
        ? [
              ...headings,
              ...(hasGallery ? [{ id: "gallery", text: "Gallery" }] : []),
          ]
        : [];

    return (
        <Container className="max-w-300 pt-36 pb-24">
            <Link
                href="/projects"
                className="text-s-muted hover:text-s-fg inline-flex items-center gap-2 py-1.5 font-mono text-[13px] transition-colors"
            >
                ← All projects
            </Link>

            <div className="text-s-muted mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 font-mono text-[12.5px]">
                <span className="bg-s-surface2 border-s-line text-s-fg rounded-full border px-3 py-1 capitalize">
                    {project.category}
                </span>
                <span>{project.year}</span>
                {project.role && (
                    <>
                        <span aria-hidden="true">·</span>
                        <span>{project.role}</span>
                    </>
                )}
            </div>

            <h1 className="font-heading mt-4 max-w-[16em] text-[clamp(36px,5.4vw,68px)] leading-[1.03] font-bold tracking-[-0.035em] text-balance">
                {project.title}
            </h1>
            <p className="text-s-fg/85 mt-4.5 max-w-160 text-[clamp(18px,2vw,21px)] leading-[1.55]">
                {project.summary}
            </p>

            {(project.demoUrl || project.githubUrl) && (
                <div className="mt-7 flex flex-wrap gap-3">
                    {project.demoUrl && (
                        <a
                            href={project.demoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={siteButton.primary}
                        >
                            Live demo <span aria-hidden="true">↗</span>
                        </a>
                    )}
                    {project.githubUrl && (
                        <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={siteButton.secondary}
                        >
                            Source on GitHub <span aria-hidden="true">↗</span>
                        </a>
                    )}
                </div>
            )}

            {project.techs.length > 0 && (
                <ul
                    aria-label="Tech stack"
                    className="mt-5.5 flex flex-wrap gap-2"
                >
                    {project.techs.map((tech) => (
                        <li
                            key={tech}
                            className="border-s-line text-s-muted rounded-full border px-3 py-1 font-mono text-[12.5px]"
                        >
                            {tech}
                        </li>
                    ))}
                </ul>
            )}

            <dl className="border-s-line bg-s-line mt-9 grid gap-px overflow-hidden rounded-[22px] border sm:grid-cols-[repeat(auto-fit,minmax(180px,1fr))]">
                {project.role && <Fact label="Role">{project.role}</Fact>}
                <Fact label="Year">{project.year}</Fact>
                <Fact label="Category">
                    <span className="capitalize">{project.category}</span>
                </Fact>
            </dl>

            <div className="border-s-line bg-s-surface2 relative mt-7 aspect-16/10 max-h-130 w-full overflow-hidden rounded-[26px] border sm:aspect-16/7">
                {project.thumbUrl ? (
                    <SiteImage
                        src={project.thumbUrl}
                        alt={project.thumbAlt ?? project.title}
                        fill
                        sizes="(min-width: 1280px) 1200px, 100vw"
                        loading="eager"
                        fetchPriority="high"
                        className="object-cover"
                    />
                ) : (
                    <div
                        aria-hidden="true"
                        className="s-mono-fallback size-full"
                    >
                        {initialsOf(project.title)}
                    </div>
                )}
            </div>

            <div
                className={`mt-13 grid items-start gap-7 ${
                    showToc
                        ? "lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-16"
                        : ""
                }`}
            >
                <div className="min-w-0">
                    {project.descriptionMd.trim() ? (
                        <Markdown source={project.descriptionMd} />
                    ) : (
                        <p className="text-s-muted">
                            More details about this project are coming soon.
                        </p>
                    )}
                </div>
                {showToc && <OnThisPage items={tocItems} />}
            </div>

            {hasGallery && (
                <section aria-labelledby="gallery" className="mt-16">
                    <h2
                        id="gallery"
                        className="font-heading text-[28px] leading-[1.15] font-bold tracking-tight"
                    >
                        Gallery
                    </h2>
                    <p className="text-s-muted mt-1.5 text-[15px]">
                        Select an image to view it larger.
                    </p>
                    <Gallery items={project.gallery} title={project.title} />
                </section>
            )}

            {(previous || next) && (
                <nav
                    aria-label="Project navigation"
                    className="mt-18 grid gap-4.5 sm:grid-cols-2"
                >
                    {previous ? (
                        <Neighbor label="← Previous" project={previous} />
                    ) : (
                        <span className="hidden sm:block" />
                    )}
                    {next && <Neighbor label="Next →" project={next} next />}
                </nav>
            )}
        </Container>
    );
}
