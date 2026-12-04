import { describe, expect, it } from "vitest";
import { createSlugger, extractHeadings } from "@/lib/markdown-toc";

describe("createSlugger", () => {
    it("membuat id yang aman dan unik", () => {
        const slug = createSlugger();
        expect(slug("Key features")).toBe("key-features");
        expect(slug("Key features")).toBe("key-features-2");
        expect(slug("Café & Données")).toBe("cafe-donnees");
        expect(slug("!!!")).toBe("section");
    });
});

describe("extractHeadings", () => {
    it("mengambil judul # dan ## dan mengabaikan level lain", () => {
        const md =
            "# Title\n\nText\n\n## Overview\n\n### Detail\n\n## What I **learned**\n";
        expect(extractHeadings(md)).toEqual([
            { id: "title", text: "Title" },
            { id: "overview", text: "Overview" },
            { id: "what-i-learned", text: "What I learned" },
        ]);
    });

    it("mengabaikan judul di dalam blok kode dan menangani duplikat", () => {
        const md = "## A\n\n```md\n## not a heading\n```\n\n## A\n";
        expect(extractHeadings(md)).toEqual([
            { id: "a", text: "A" },
            { id: "a-2", text: "A" },
        ]);
    });

    it("membuang tautan dan kode inline serta penutup #", () => {
        expect(
            extractHeadings("## See [the docs](https://x.dev) and `code` ##"),
        ).toEqual([
            { id: "see-the-docs-and-code", text: "See the docs and code" },
        ]);
    });

    it("id sama dengan id dari teks yang dirender untuk snake_case", () => {
        expect(extractHeadings("## Use snake_case names")).toEqual([
            { id: "use-snake-case-names", text: "Use snake_case names" },
        ]);
    });

    it("garis bawah emphasis dibuang dari teks tampilan", () => {
        expect(extractHeadings("## _Emphasis_ here and __bold__")).toEqual([
            { id: "emphasis-here-and-bold", text: "Emphasis here and bold" },
        ]);
    });

    it("teks tanpa judul menghasilkan daftar kosong", () => {
        expect(extractHeadings("just text\n\n- item")).toEqual([]);
    });
});
