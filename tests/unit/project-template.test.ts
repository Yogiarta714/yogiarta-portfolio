import { describe, expect, it } from "vitest";
import { extractHeadings } from "@/lib/markdown-toc";
import {
    CASE_STUDY_TEMPLATE,
    withCaseStudyTemplate,
} from "@/lib/project-template";

describe("withCaseStudyTemplate", () => {
    it("mengisi deskripsi yang kosong", () => {
        expect(withCaseStudyTemplate("")).toBe(CASE_STUDY_TEMPLATE);
        expect(withCaseStudyTemplate("  \n ")).toBe(CASE_STUDY_TEMPLATE);
    });

    it("menambahkan di akhir isi yang sudah ada dengan satu baris kosong", () => {
        expect(withCaseStudyTemplate("Intro.\n\n")).toBe(
            `Intro.\n\n${CASE_STUDY_TEMPLATE}`,
        );
    });

    it("kerangka punya empat judul sehingga daftar isi muncul", () => {
        expect(extractHeadings(CASE_STUDY_TEMPLATE).map((h) => h.text)).toEqual(
            ["Overview", "Key features", "Challenges", "What I learned"],
        );
    });
});
