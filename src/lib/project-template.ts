/** Kerangka studi kasus untuk deskripsi proyek */
export const CASE_STUDY_TEMPLATE = `## Overview

What the project is, who it is for, and the problem it solves.

## Key features

- Feature one
- Feature two
- Feature three

## Challenges

The hardest part, and how you approached it.

## What I learned

The skills or lessons this project gave you.
`;

/** Menambahkan kerangka di akhir isi yang sudah ada */
export function withCaseStudyTemplate(current: string): string {
    const existing = current.trimEnd();
    return existing
        ? `${existing}\n\n${CASE_STUDY_TEMPLATE}`
        : CASE_STUDY_TEMPLATE;
}
