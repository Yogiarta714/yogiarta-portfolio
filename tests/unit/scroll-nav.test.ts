import { describe, expect, it } from "vitest";
import { nextNavHidden, scrollProgress } from "@/lib/scroll-nav";

describe("scrollProgress", () => {
    it("membatasi 0..1 dan aman untuk halaman pendek", () => {
        expect(scrollProgress(0, 1000)).toBe(0);
        expect(scrollProgress(500, 1000)).toBe(0.5);
        expect(scrollProgress(1500, 1000)).toBe(1);
        expect(scrollProgress(-20, 1000)).toBe(0);
        expect(scrollProgress(50, 0)).toBe(0);
    });
});

describe("nextNavHidden", () => {
    it("selalu tampil di dekat puncak", () => {
        expect(nextNavHidden({ hidden: true, y: 100, lastY: 40 })).toBe(false);
    });
    it("sembunyi saat turun, tampil saat naik", () => {
        expect(nextNavHidden({ hidden: false, y: 400, lastY: 300 })).toBe(true);
        expect(nextNavHidden({ hidden: true, y: 300, lastY: 400 })).toBe(false);
    });
    it("mengabaikan gerakan kecil", () => {
        expect(nextNavHidden({ hidden: true, y: 403, lastY: 400 })).toBe(true);
        expect(nextNavHidden({ hidden: false, y: 397, lastY: 400 })).toBe(
            false,
        );
    });
});
