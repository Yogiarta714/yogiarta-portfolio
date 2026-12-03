import "server-only";
import { db } from "@/db";
import {
    achievements,
    certificates,
    education,
    experiences,
    media,
    profile,
    projectMedia,
    projects,
    projectTechnologies,
    skillCategories,
    socialLinks,
    technologies,
} from "@/db/schema";

/** Seluruh konten situs */
export async function buildBackup() {
    const [
        profileRows,
        socialLinkRows,
        skillCategoryRows,
        technologyRows,
        projectRows,
        projectTechnologyRows,
        projectMediaRows,
        mediaRows,
        experienceRows,
        educationRows,
        certificateRows,
        achievementRows,
    ] = await Promise.all([
        db.select().from(profile),
        db.select().from(socialLinks),
        db.select().from(skillCategories),
        db.select().from(technologies),
        db.select().from(projects),
        db.select().from(projectTechnologies),
        db.select().from(projectMedia),
        db.select().from(media),
        db.select().from(experiences),
        db.select().from(education),
        db.select().from(certificates),
        db.select().from(achievements),
    ]);

    const data = {
        profile: profileRows,
        socialLinks: socialLinkRows,
        skillCategories: skillCategoryRows,
        technologies: technologyRows,
        projects: projectRows,
        projectTechnologies: projectTechnologyRows,
        projectMedia: projectMediaRows,
        media: mediaRows,
        experiences: experienceRows,
        education: educationRows,
        certificates: certificateRows,
        achievements: achievementRows,
    };

    return {
        app: "yogiarta-portfolio",
        version: 1,
        exportedAt: new Date().toISOString(),
        counts: Object.fromEntries(
            Object.entries(data).map(([k, rows]) => [k, rows.length]),
        ),
        data,
    };
}
