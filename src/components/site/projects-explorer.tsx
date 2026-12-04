"use client";

import { useMemo, useState, type CSSProperties } from "react";
import { ProjectCard } from "@/components/site/project-card";
import { filterByCategory, uniqueCategories } from "@/lib/projects-nav";
import type { ProjectSummary } from "@/lib/public-queries/projects";

function FilterButton({
    label,
    pressed,
    onClick,
}: {
    label: string;
    pressed: boolean;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            aria-pressed={pressed}
            onClick={onClick}
            className={`rounded-full border px-4.5 py-2 text-sm transition-colors ${
                pressed
                    ? "bg-s-accent text-s-on-accent border-transparent font-semibold"
                    : "border-s-line bg-s-surface text-s-muted hover:text-s-fg hover:border-s-pop"
            }`}
        >
            {label}
        </button>
    );
}

export function ProjectsExplorer({ projects }: { projects: ProjectSummary[] }) {
    const categories = useMemo(() => uniqueCategories(projects), [projects]);
    const [active, setActive] = useState<string | null>(null);
    const visible = useMemo(
        () => filterByCategory(projects, active),
        [projects, active],
    );

    return (
        <>
            {categories.length > 1 && (
                <div
                    role="group"
                    aria-label="Filter projects by category"
                    className="mt-9 flex flex-wrap items-center gap-2"
                >
                    <FilterButton
                        label="All"
                        pressed={active === null}
                        onClick={() => setActive(null)}
                    />
                    {categories.map((category) => (
                        <FilterButton
                            key={category}
                            label={category}
                            pressed={active === category}
                            onClick={() => setActive(category)}
                        />
                    ))}
                    <span
                        aria-live="polite"
                        className="text-s-muted ml-auto font-mono text-xs"
                    >
                        {visible.length} of {projects.length}
                    </span>
                </div>
            )}

            <h2 className="sr-only">Project list</h2>

            <div className="mt-7 grid grid-cols-[repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-5">
                {visible.map((project, i) => (
                    <div
                        key={project.id}
                        className="fade-up"
                        style={
                            {
                                "--delay": `${Math.min(i, 8) * 0.05}s`,
                            } as CSSProperties
                        }
                    >
                        <ProjectCard
                            project={project}
                            wide={false}
                            eager={i < 3}
                        />
                    </div>
                ))}
            </div>
        </>
    );
}
