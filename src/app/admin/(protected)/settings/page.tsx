import { PasswordForm } from "@/components/admin/password-form";
import { Section } from "@/components/admin/form-kit";
import {
    RefreshSiteButton,
    SignOutOthersButton,
} from "@/components/admin/settings-actions";
import { getAccountInfo, getSystemInfo } from "@/lib/admin-queries/settings";
import { requireAdmin } from "@/lib/auth/require-admin";
import { formatBytes } from "@/lib/format-bytes";

const dateTime = new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Asia/Makassar",
});

function Stat({ label, value }: { label: string; value: string | number }) {
    return (
        <div className="bg-background/40 border-border/60 rounded-xl border p-3">
            <p className="text-muted-foreground text-xs">{label}</p>
            <p className="mt-1 font-sans text-lg font-semibold">{value}</p>
        </div>
    );
}

export default async function SettingsPage() {
    const admin = await requireAdmin();
    const [account, system] = await Promise.all([
        getAccountInfo(admin.id),
        getSystemInfo(),
    ]);

    return (
        <div className="space-y-6">
            <div className="space-y-1">
                <h1 className="font-sans text-2xl font-semibold">Pengaturan</h1>
                <p className="text-muted-foreground text-sm">
                    Akun, cadangan, dan kondisi sistem.
                </p>
            </div>

            <Section title="Akun" description={`Masuk sebagai ${admin.email}`}>
                {account && (
                    <p className="text-muted-foreground text-sm">
                        Masuk terakhir:{" "}
                        {account.lastLoginAt
                            ? `${dateTime.format(account.lastLoginAt)} WITA`
                            : "–"}
                    </p>
                )}
                <PasswordForm />
                <div className="border-border/60 space-y-2 border-t pt-5">
                    <p className="text-sm font-medium">
                        Sesi di perangkat lain
                    </p>
                    <p className="text-muted-foreground text-sm">
                        Mengeluarkan semua perangkat lain. Perangkat ini tetap
                        masuk.
                    </p>
                    <SignOutOthersButton />
                </div>
            </Section>

            <Section
                title="Cadangan"
                description="Unduh seluruh konten situs sebagai satu berkas JSON."
            >
                <p className="text-muted-foreground text-sm">
                    Isinya profil, proyek, skill, karier, dan metadata media.
                    Berkas gambar dan PDF-nya sendiri tidak ikut, dan akun admin
                    tidak disertakan.
                </p>
                <div>
                    <a
                        href="/admin/settings/backup"
                        download
                        className="border-border hover:bg-secondary inline-flex h-9 cursor-pointer items-center rounded-lg border px-4 text-sm font-medium transition-colors"
                    >
                        Unduh cadangan (JSON)
                    </a>
                </div>
            </Section>

            <Section
                title="Cache situs"
                description="Muat ulang data situs publik dari database sekarang."
            >
                <p className="text-muted-foreground text-sm">
                    Perubahan lewat admin sudah menyegarkan situs otomatis.
                    Pakai tombol ini kalau data diubah langsung di database.
                </p>
                <div>
                    <RefreshSiteButton />
                </div>
            </Section>

            <Section
                title="Info sistem"
                description="Pemakaian saat ini. Batas paket gratis dicek di dasbor Neon dan Vercel."
            >
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <Stat
                        label="Proyek (terbit / total)"
                        value={`${system.projects.published} / ${system.projects.total}`}
                    />
                    <Stat label="Teknologi" value={system.technologies} />
                    <Stat
                        label="Kategori skill"
                        value={system.skillCategories}
                    />
                    <Stat label="Tautan sosial" value={system.socialLinks} />
                    <Stat label="Pengalaman" value={system.experiences} />
                    <Stat label="Pendidikan" value={system.education} />
                    <Stat label="Sertifikat" value={system.certificates} />
                    <Stat label="Prestasi" value={system.achievements} />
                    <Stat
                        label="Gambar"
                        value={`${system.images.count} · ${formatBytes(system.images.bytes)}`}
                    />
                    <Stat
                        label="PDF"
                        value={`${system.pdfs.count} · ${formatBytes(system.pdfs.bytes)}`}
                    />
                    <Stat
                        label="Ukuran database"
                        value={
                            system.databaseBytes === null
                                ? "–"
                                : formatBytes(system.databaseBytes)
                        }
                    />
                    <Stat
                        label="Lingkungan"
                        value={
                            system.commit
                                ? `${system.environment} · ${system.commit}`
                                : system.environment
                        }
                    />
                </div>
            </Section>
        </div>
    );
}
