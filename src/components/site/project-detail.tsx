import Link from "next/link";
import { siteButton } from "@/components/site/button-styles";
import { Container } from "@/components/site/container";
import { Markdown } from "@/components/site/markdown";
import type { ProjectDetailData } from "@/lib/public-queries/projects";
import { initialsOf } from "@/lib/site-format";

function Neighbor({
    label,
    title,
    slug,
    align,
}: {
    label: string;
    title: string;
    slug: string;
    align: "left" | "right";
}) {
    return (
        <Link
            href={`/projects/${slug}`}
            className={`border-s-line bg-s-surface hover:border-s-pop flex flex-col gap-1.5 rounded-[22px] border p-5.5 transition-all duration-500 hover:-translate-y-1 ${
                align === "right" ? "sm:text-right" : ""
            }`}
        >
            <small className="text-s-muted font-mono text-xs">{label}</small>
            <b className="font-heading text-xl font-semibold tracking-[-0.02em]">
                {title}
            </b>
        </Link>
    );
}

export function ProjectDetail({ project }: { project: ProjectDetailData }) {
    const { previous, next } = project;

    return (
        <Container className="pt-36 pb-24">
            <Link
                href="/projects"
                className="text-s-muted hover:text-s-fg inline-flex items-center gap-2 py-1.5 font-mono text-[13px] transition-colors"
            >
                ← All projects
            </Link>

            <p className="text-s-muted mt-5 font-mono text-xs">
                {project.category} · {project.year}
            </p>
            <h1 className="font-heading mt-3 text-[clamp(34px,5vw,64px)] leading-[1.04] font-bold tracking-[-0.035em] text-balance">
                {project.title}
            </h1>
            <p className="text-s-muted mt-3.5 max-w-170 text-[17px]">
                {project.summary}
            </p>

            <div className="border-s-line bg-s-surface2 mt-9 aspect-16/8 overflow-hidden rounded-[26px] border">
                {project.thumbUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        src={project.thumbUrl}
                        alt={project.thumbAlt ?? project.title}
                        fetchPriority="high"
                        decoding="async"
                        className="size-full object-cover"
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

            <div className="mt-11 grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-14">
                <div className="min-w-0">
                    {project.descriptionMd.trim() ? (
                        <Markdown source={project.descriptionMd} />
                    ) : (
                        <p className="text-s-muted">
                            More details about this project are coming soon.
                        </p>
                    )}

                    {project.gallery.length > 0 && (
                        <section
                            aria-labelledby="gallery-heading"
                            className="mt-14"
                        >
                            <h2
                                id="gallery-heading"
                                className="font-heading text-[26px] leading-[1.15] font-bold tracking-tight"
                            >
                                Gallery
                            </h2>
                            <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                                {project.gallery.map((item, i) => (
                                    <li key={item.id}>
                                        <figure>
                                            <a
                                                href={item.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="border-s-line bg-s-surface2 block overflow-hidden rounded-2xl border"
                                            >
                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                <img
                                                    src={item.url}
                                                    alt={
                                                        item.alt ??
                                                        item.caption ??
                                                        `${project.title}, image ${i + 1}`
                                                    }
                                                    width={
                                                        item.width ?? undefined
                                                    }
                                                    height={
                                                        item.height ?? undefined
                                                    }
                                                    loading="lazy"
                                                    decoding="async"
                                                    className="aspect-16/10 size-full object-cover transition-transform duration-500 hover:scale-105"
                                                />
                                            </a>
                                            {item.caption && (
                                                <figcaption className="text-s-muted mt-2 text-sm">
                                                    {item.caption}
                                                </figcaption>
                                            )}
                                        </figure>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}
                </div>

                <aside
                    aria-label="Project facts"
                    className="border-s-line bg-s-surface flex flex-col gap-5 rounded-[22px] border p-5.5 lg:sticky lg:top-28"
                >
                    <dl className="flex flex-col gap-3.5">
                        <div>
                            <dt className="text-s-muted font-mono text-[11.5px] tracking-[0.06em] uppercase">
                                Year
                            </dt>
                            <dd className="mt-0.5 text-[15.5px]">
                                {project.year}
                            </dd>
                        </div>
                        {project.role && (
                            <div>
                                <dt className="text-s-muted font-mono text-[11.5px] tracking-[0.06em] uppercase">
                                    Role
                                </dt>
                                <dd className="mt-0.5 text-[15.5px]">
                                    {project.role}
                                </dd>
                            </div>
                        )}
                        <div>
                            <dt className="text-s-muted font-mono text-[11.5px] tracking-[0.06em] uppercase">
                                Category
                            </dt>
                            <dd className="mt-0.5 text-[15.5px]">
                                {project.category}
                            </dd>
                        </div>
                        {project.techs.length > 0 && (
                            <div>
                                <dt className="text-s-muted font-mono text-[11.5px] tracking-[0.06em] uppercase">
                                    Stack
                                </dt>
                                <dd className="mt-0.5 text-[15.5px]">
                                    {project.techs.join(", ")}
                                </dd>
                            </div>
                        )}
                    </dl>

                    {project.demoUrl && (
                        <a
                            href={project.demoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`${siteButton.primary} justify-center`}
                        >
                            Live demo <span aria-hidden="true">↗</span>
                        </a>
                    )}
                    {project.githubUrl && (
                        <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`${siteButton.secondary} justify-center`}
                        >
                            Source on GitHub <span aria-hidden="true">↗</span>
                        </a>
                    )}
                </aside>
            </div>

            {(previous || next) && (
                <nav
                    aria-label="Project navigation"
                    className="mt-20 grid gap-5 sm:grid-cols-2"
                >
                    {previous ? (
                        <Neighbor
                            label="← Previous"
                            title={previous.title}
                            slug={previous.slug}
                            align="left"
                        />
                    ) : (
                        <span className="hidden sm:block" />
                    )}
                    {next && (
                        <Neighbor
                            label="Next →"
                            title={next.title}
                            slug={next.slug}
                            align="right"
                        />
                    )}
                </nav>
            )}
        </Container>
    );
}
