import { describe, expect, it } from "vitest";
import {
    filterByCategory,
    findNeighbors,
    uniqueCategories,
} from "@/lib/projects-nav";

const list = [
    { slug: "a", title: "A" },
    { slug: "b", title: "B" },
    { slug: "c", title: "C" },
];

describe("findNeighbors", () => {
    it("mengembalikan proyek sebelum dan sesudah", () => {
        expect(findNeighbors(list, "b")).toEqual({
            previous: list[0],
            next: list[2],
        });
    });

    it("ujung daftar, slug tidak ada, dan proyek tunggal aman", () => {
        expect(findNeighbors(list, "a")).toEqual({
            previous: null,
            next: list[1],
        });
        expect(findNeighbors(list, "c")).toEqual({
            previous: list[1],
            next: null,
        });
        expect(findNeighbors(list, "zzz")).toEqual({
            previous: null,
            next: null,
        });
        expect(findNeighbors([list[0]], "a")).toEqual({
            previous: null,
            next: null,
        });
    });
});

describe("kategori", () => {
    const items = [
        { category: "Web" },
        { category: "web " },
        { category: "Data" },
        { category: "Machine learning" },
        { category: " " },
    ];

    it("uniqueCategories menggabungkan variasi huruf dan membuang yang kosong", () => {
        expect(uniqueCategories(items)).toEqual([
            "Data",
            "Machine learning",
            "Web",
        ]);
    });

    it("filterByCategory tidak membedakan huruf, null berarti semua", () => {
        expect(filterByCategory(items, "WEB")).toHaveLength(2);
        expect(filterByCategory(items, null)).toHaveLength(5);
        expect(filterByCategory(items, "Tool")).toHaveLength(0);
    });
});
