import { describe, expect, it } from "vitest";
import { formatBytes } from "@/lib/format-bytes";
import { changePasswordSchema as schema } from "@/lib/validators/settings";

const base = {
    currentPassword: "lama-lama-lama",
    newPassword: "baru-baru-baru-1",
    confirmPassword: "baru-baru-baru-1",
};
const errors = (o: object) => {
    const r = schema.safeParse({ ...base, ...o });
    return r.success ? null : r.error.flatten().fieldErrors;
};

describe("changePasswordSchema", () => {
    it("menerima isian yang benar", () => {
        expect(schema.safeParse(base).success).toBe(true);
    });
    it("menolak password baru yang pendek", () => {
        expect(
            errors({ newPassword: "pendek", confirmPassword: "pendek" })
                ?.newPassword,
        ).toBeTruthy();
    });
    it("menolak konfirmasi yang berbeda", () => {
        expect(
            errors({ confirmPassword: "beda-beda-beda-1" })?.confirmPassword,
        ).toEqual(["Password tidak sama."]);
    });
    it("menolak password baru yang sama dengan yang lama", () => {
        expect(
            errors({
                newPassword: "lama-lama-lama",
                confirmPassword: "lama-lama-lama",
            })?.newPassword,
        ).toBeTruthy();
    });
    it("menolak password saat ini yang kosong", () => {
        expect(errors({ currentPassword: "" })?.currentPassword).toBeTruthy();
    });
});

describe("formatBytes", () => {
    it("memformat berbagai ukuran", () => {
        expect(formatBytes(0)).toBe("0 B");
        expect(formatBytes(1023)).toBe("1023 B");
        expect(formatBytes(1536)).toBe("1,5 KB");
        expect(formatBytes(5 * 1024 * 1024)).toBe("5,0 MB");
        expect(formatBytes(150 * 1024 * 1024)).toBe("150 MB");
        expect(formatBytes(-1)).toBe("–");
    });
});
