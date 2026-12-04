import "server-only";
import { and, asc, desc, eq, inArray, type SQL } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db";
import {
    media,
    projectMedia,
    projectTechnologies,
    projects,
    technologies,
} from "@/db/schema";
import { findNeighbors } from "@/lib/projects-nav";
import { yearOf } from "@/lib/site-format";

const FEATURED_LIMIT = 3;
const MORE_LIMIT = 4;

export type ProjectSummary = {
    id: string;
    slug: string;
    title: string;
    summary: string;
    category: string;
    year: string;
    githubUrl: string | null;
    demoUrl: string | null;
    isFeatured: boolean;
    thumbUrl: string | null;
    thumbAlt: string | null;
    techs: string[];
};

/** Nama lama, dipertahankan agar komponen halaman utama tidak berubah. */
export type HomeProject = ProjectSummary;

/** Semua proyek terbit dengan thumbnail dan teknologinya, mengikuti urutan yang diberikan. */
async function loadPublished(order: SQL[]): Promise<ProjectSummary[]> {
    const thumb = alias(media, "thumb");
    const rows = await db
        .select({
            id: projects.id,
            slug: projects.slug,
            title: projects.title,
            summary: projects.summary,
            category: projects.category,
            projectDate: projects.projectDate,
            githubUrl: projects.githubUrl,
            demoUrl: projects.demoUrl,
            isFeatured: projects.isFeatured,
            thumbUrl: thumb.blobUrl,
            thumbAlt: thumb.altText,
        })
        .from(projects)
        .leftJoin(thumb, eq(projects.thumbnailMediaId, thumb.id))
        .where(eq(projects.status, "published"))
        .orderBy(...order);

    const ids = rows.map((r) => r.id);
    const techRows =
        ids.length === 0
            ? []
            : await db
                  .select({
                      projectId: projectTechnologies.projectId,
                      name: technologies.name,
                  })
                  .from(projectTechnologies)
                  .innerJoin(
                      technologies,
                      eq(projectTechnologies.technologyId, technologies.id),
                  )
                  .where(inArray(projectTechnologies.projectId, ids))
                  .orderBy(asc(technologies.sortOrder), asc(technologies.name));

    const techsByProject = new Map<string, string[]>();
    for (const t of techRows) {
        const list = techsByProject.get(t.projectId) ?? [];
        list.push(t.name);
        techsByProject.set(t.projectId, list);
    }

    return rows.map((r) => ({
        id: r.id,
        slug: r.slug,
        title: r.title,
        summary: r.summary,
        category: r.category,
        year: yearOf(r.projectDate),
        githubUrl: r.githubUrl,
        demoUrl: r.demoUrl,
        isFeatured: r.isFeatured,
        thumbUrl: r.thumbUrl,
        thumbAlt: r.thumbAlt,
        techs: techsByProject.get(r.id) ?? [],
    }));
}

/**
 * Proyek untuk halaman utama: maksimal 3 unggulan, lalu maksimal 4 proyek lain
 * (termasuk unggulan yang melebihi 3), ditambah jumlah semua proyek terbit.
 */
export async function getHomeProjects() {
    "use cache";
    cacheLife("hours");
    cacheTag("site");

    const all = await loadPublished([
        desc(projects.isFeatured),
        asc(projects.sortOrder),
        desc(projects.projectDate),
        asc(projects.id),
    ]);

    const featured = all.filter((p) => p.isFeatured).slice(0, FEATURED_LIMIT);
    const shown = new Set(featured.map((p) => p.id));
    const more = all.filter((p) => !shown.has(p.id)).slice(0, MORE_LIMIT);

    return { featured, more, total: all.length };
}

/** Semua proyek terbit untuk halaman /projects, yang terbaru di atas. */
export async function getAllProjects() {
    "use cache";
    cacheLife("hours");
    cacheTag("site");

    return loadPublished([
        desc(projects.projectDate),
        asc(projects.sortOrder),
        asc(projects.id),
    ]);
}

/** Slug semua proyek terbit, untuk membuat halaman detail saat build. */
export async function getPublishedSlugs() {
    "use cache";
    cacheLife("hours");
    cacheTag("site");

    const rows = await db
        .select({ slug: projects.slug })
        .from(projects)
        .where(eq(projects.status, "published"))
        .orderBy(desc(projects.projectDate), asc(projects.id));
    return rows.map((r) => r.slug);
}

/** Detail satu proyek terbit (null kalau tidak ada atau masih draft). */
export async function getProjectBySlug(slug: string) {
    "use cache";
    cacheLife("hours");
    cacheTag("site");

    const thumb = alias(media, "thumb");
    const neighborThumb = alias(media, "neighbor_thumb");
    const [row] = await db
        .select({
            id: projects.id,
            slug: projects.slug,
            title: projects.title,
            summary: projects.summary,
            descriptionMd: projects.descriptionMd,
            category: projects.category,
            projectDate: projects.projectDate,
            role: projects.role,
            githubUrl: projects.githubUrl,
            demoUrl: projects.demoUrl,
            thumbUrl: thumb.blobUrl,
            thumbAlt: thumb.altText,
            thumbnailMediaId: projects.thumbnailMediaId,
        })
        .from(projects)
        .leftJoin(thumb, eq(projects.thumbnailMediaId, thumb.id))
        .where(and(eq(projects.slug, slug), eq(projects.status, "published")))
        .limit(1);

    if (!row) return null;

    const [techRows, galleryRows, ordered] = await Promise.all([
        db
            .select({ name: technologies.name })
            .from(projectTechnologies)
            .innerJoin(
                technologies,
                eq(projectTechnologies.technologyId, technologies.id),
            )
            .where(eq(projectTechnologies.projectId, row.id))
            .orderBy(asc(technologies.sortOrder), asc(technologies.name)),
        db
            .select({
                id: projectMedia.id,
                mediaId: projectMedia.mediaId,
                url: media.blobUrl,
                alt: media.altText,
                caption: projectMedia.caption,
                width: media.width,
                height: media.height,
            })
            .from(projectMedia)
            .innerJoin(media, eq(projectMedia.mediaId, media.id))
            .where(eq(projectMedia.projectId, row.id))
            .orderBy(asc(projectMedia.sortOrder), asc(projectMedia.id)),
        // Urutan yang sama dengan halaman /projects, untuk tombol sebelum dan sesudah.
        db
            .select({
                slug: projects.slug,
                title: projects.title,
                thumbUrl: neighborThumb.blobUrl,
                thumbAlt: neighborThumb.altText,
            })
            .from(projects)
            .leftJoin(
                neighborThumb,
                eq(projects.thumbnailMediaId, neighborThumb.id),
            )
            .where(eq(projects.status, "published"))
            .orderBy(
                desc(projects.projectDate),
                asc(projects.sortOrder),
                asc(projects.id),
            ),
    ]);

    const { previous, next } = findNeighbors(ordered, row.slug);

    return {
        id: row.id,
        slug: row.slug,
        title: row.title,
        summary: row.summary,
        descriptionMd: row.descriptionMd,
        category: row.category,
        year: yearOf(row.projectDate),
        role: row.role,
        githubUrl: row.githubUrl,
        demoUrl: row.demoUrl,
        thumbUrl: row.thumbUrl,
        thumbAlt: row.thumbAlt,
        techs: techRows.map((t) => t.name),
        gallery: galleryRows.filter((g) => g.mediaId !== row.thumbnailMediaId),
        previous,
        next,
    };
}

export type ProjectDetailData = NonNullable<
    Awaited<ReturnType<typeof getProjectBySlug>>
>;
