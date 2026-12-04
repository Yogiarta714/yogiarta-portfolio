import { describe, expect, it } from "vitest";
import { canOptimize } from "@/lib/site-image";

describe("canOptimize", () => {
    it("menerima URL Vercel Blob lewat https", () => {
        expect(
            canOptimize(
                "https://abc123.public.blob.vercel-storage.com/a/b.png",
            ),
        ).toBe(true);
    });

    it("menolak hostname menyamar, http, sumber lain, dan nilai tak valid", () => {
        expect(
            canOptimize(
                "https://abc123.public.blob.vercel-storage.com.evil.com/x.png",
            ),
        ).toBe(false);
        expect(
            canOptimize("https://evil.com/x.public.blob.vercel-storage.com"),
        ).toBe(false);
        expect(
            canOptimize("http://abc.public.blob.vercel-storage.com/x.png"),
        ).toBe(false);
        expect(canOptimize("https://images.unsplash.com/x.jpg")).toBe(false);
        expect(canOptimize("/local.png")).toBe(false);
        expect(canOptimize("")).toBe(false);
    });
});
