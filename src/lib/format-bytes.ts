/** Ubah jumlah byte menjadi teks ringkas, misalnya 1536 → "1,5 KB". */
export function formatBytes(bytes: number): string {
    if (!Number.isFinite(bytes) || bytes < 0) return "–";
    if (bytes < 1024) return `${bytes} B`;
    const units = ["KB", "MB", "GB", "TB"];
    let value = bytes / 1024;
    let i = 0;
    while (value >= 1024 && i < units.length - 1) {
        value /= 1024;
        i++;
    }
    const digits = value >= 100 ? 0 : 1;
    return `${value.toFixed(digits).replace(".", ",")} ${units[i]}`;
}
