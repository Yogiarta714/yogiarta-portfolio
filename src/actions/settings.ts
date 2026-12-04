"use server";

import { eq, sql } from "drizzle-orm";
import { revalidatePath, updateTag } from "next/cache";
import { db } from "@/db";
import { admins } from "@/db/schema";
import { fail, ok, type ActionResult } from "@/lib/action-result";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import {
    getClientIpHash,
    isRateLimited,
    recordAttempt,
} from "@/lib/auth/rate-limit";
import { getAdmin } from "@/lib/auth/require-admin";
import { setSessionCookie } from "@/lib/auth/session";
import { changePasswordSchema } from "@/lib/validators/settings";

const SESSION_ENDED = "Sesi berakhir. Masuk lagi.";

export async function changePasswordAction(
    input: unknown,
): Promise<ActionResult> {
    const admin = await getAdmin();
    if (!admin) return fail("UNAUTHORIZED", SESSION_ENDED);

    const parsed = changePasswordSchema.safeParse(input);
    if (!parsed.success) {
        return fail(
            "VALIDATION",
            "Periksa kembali isian kamu.",
            parsed.error.flatten().fieldErrors,
        );
    }
    const { currentPassword, newPassword } = parsed.data;

    try {
        const ipHash = await getClientIpHash();
        if (await isRateLimited(ipHash)) {
            return fail(
                "RATE_LIMITED",
                "Terlalu banyak percobaan. Coba lagi dalam 15 menit.",
            );
        }

        const [row] = await db
            .select({ passwordHash: admins.passwordHash })
            .from(admins)
            .where(eq(admins.id, admin.id))
            .limit(1);
        if (
            !row ||
            !(await verifyPassword(currentPassword, row.passwordHash))
        ) {
            await recordAttempt(ipHash, false);
            return fail("VALIDATION", "Periksa kembali isian kamu.", {
                currentPassword: ["Password saat ini salah."],
            });
        }

        const passwordHash = await hashPassword(newPassword);
        // Naikkan session_version agar semua sesi lama (perangkat lain) tidak berlaku
        const [updated] = await db
            .update(admins)
            .set({
                passwordHash,
                sessionVersion: sql`${admins.sessionVersion} + 1`,
            })
            .where(eq(admins.id, admin.id))
            .returning({ sessionVersion: admins.sessionVersion });
        if (!updated) {
            return fail(
                "DATABASE",
                "Tidak bisa mengganti password. Coba lagi.",
            );
        }

        // Sesi perangkat ini dipertahankan dengan versi baru
        await setSessionCookie({
            adminId: admin.id,
            sessionVersion: updated.sessionVersion,
        });
        return ok(null);
    } catch (error) {
        console.error("changePasswordAction gagal", error);
        return fail("DATABASE", "Tidak bisa mengganti password. Coba lagi.");
    }
}

export async function signOutOtherDevicesAction(): Promise<ActionResult> {
    const admin = await getAdmin();
    if (!admin) return fail("UNAUTHORIZED", SESSION_ENDED);

    try {
        const [updated] = await db
            .update(admins)
            .set({ sessionVersion: sql`${admins.sessionVersion} + 1` })
            .where(eq(admins.id, admin.id))
            .returning({ sessionVersion: admins.sessionVersion });
        if (!updated) {
            return fail(
                "DATABASE",
                "Tidak bisa memproses sekarang. Coba lagi.",
            );
        }
        await setSessionCookie({
            adminId: admin.id,
            sessionVersion: updated.sessionVersion,
        });
        return ok(null);
    } catch (error) {
        console.error("signOutOtherDevicesAction gagal", error);
        return fail("DATABASE", "Tidak bisa memproses sekarang. Coba lagi.");
    }
}

export async function refreshSiteAction(): Promise<ActionResult> {
    const admin = await getAdmin();
    if (!admin) return fail("UNAUTHORIZED", SESSION_ENDED);

    updateTag("site");
    revalidatePath("/", "layout");
    return ok(null);
}
