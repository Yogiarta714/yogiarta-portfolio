import "server-only";
import { count, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import {
    achievements,
    admins,
    certificates,
    education,
    experiences,
    media,
    projects,
    skillCategories,
    socialLinks,
    technologies,
} from "@/db/schema";

export async function getAccountInfo(adminId: string) {
    const [row] = await db
        .select({
            email: admins.email,
            createdAt: admins.createdAt,
            lastLoginAt: admins.lastLoginAt,
        })
        .from(admins)
        .where(eq(admins.id, adminId))
        .limit(1);
    return row ?? null;
}

async function getDatabaseBytes(): Promise<number | null> {
    try {
        const res: unknown = await db.execute(
            sql`select pg_database_size(current_database()) as bytes`,
        );
        const rows = Array.isArray(res)
            ? res
            : (res as { rows?: unknown[] }).rows;
        const bytes = (rows?.[0] as { bytes?: string | number } | undefined)
            ?.bytes;
        return bytes === undefined ? null : Number(bytes);
    } catch {
        return null;
    }
}

export async function getSystemInfo() {
    const [
        [projectsAll],
        [projectsPublished],
        [technologiesN],
        [categoriesN],
        [experiencesN],
        [educationN],
        [certificatesN],
        [achievementsN],
        [linksN],
        mediaByKind,
        databaseBytes,
    ] = await Promise.all([
        db.select({ n: count() }).from(projects),
        db
            .select({ n: count() })
            .from(projects)
            .where(eq(projects.status, "published")),
        db.select({ n: count() }).from(technologies),
        db.select({ n: count() }).from(skillCategories),
        db.select({ n: count() }).from(experiences),
        db.select({ n: count() }).from(education),
        db.select({ n: count() }).from(certificates),
        db.select({ n: count() }).from(achievements),
        db.select({ n: count() }).from(socialLinks),
        db
            .select({
                kind: media.kind,
                n: count(),
                bytes: sql<number>`coalesce(sum(${media.sizeBytes}), 0)`.mapWith(
                    Number,
                ),
            })
            .from(media)
            .groupBy(media.kind),
        getDatabaseBytes(),
    ]);

    const kind = (k: "image" | "pdf") => {
        const row = mediaByKind.find((m) => m.kind === k);
        return { count: row?.n ?? 0, bytes: row?.bytes ?? 0 };
    };

    return {
        projects: {
            total: projectsAll?.n ?? 0,
            published: projectsPublished?.n ?? 0,
        },
        technologies: technologiesN?.n ?? 0,
        skillCategories: categoriesN?.n ?? 0,
        experiences: experiencesN?.n ?? 0,
        education: educationN?.n ?? 0,
        certificates: certificatesN?.n ?? 0,
        achievements: achievementsN?.n ?? 0,
        socialLinks: linksN?.n ?? 0,
        images: kind("image"),
        pdfs: kind("pdf"),
        databaseBytes,
        environment: process.env.VERCEL_ENV ?? process.env.NODE_ENV ?? "-",
        commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? null,
    };
}
