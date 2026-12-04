import { buildBackup } from "@/lib/admin-queries/backup";
import { getAdmin } from "@/lib/auth/require-admin";

export async function GET() {
    // Rute ini di luar layout admin, jadi sesi harus diperiksa sendiri
    const admin = await getAdmin();
    if (!admin) return new Response("Unauthorized", { status: 401 });

    const backup = await buildBackup();
    const date = backup.exportedAt.slice(0, 10);

    return new Response(JSON.stringify(backup, null, 2), {
        headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Content-Disposition": `attachment; filename="portfolio-backup-${date}.json"`,
            "Cache-Control": "no-store",
        },
    });
}
