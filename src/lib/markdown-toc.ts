export type TocItem = { id: string; text: string };

/** Pembuat id judul yang unik */
export function createSlugger() {
    const seen = new Map<string, number>();
    return (text: string): string => {
        const base =
            text
                .normalize("NFKD")
                .replace(/[\u0300-\u036f]/g, "")
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/^-+|-+$/g, "") || "section";
        const count = (seen.get(base) ?? 0) + 1;
        seen.set(base, count);
        return count === 1 ? base : `${base}-${count}`;
    };
}

/** Menyederhanakan tautan/gambar Markdown menjadi teks tampilannya */
function withoutLinks(raw: string): string {
    return raw.replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1");
}

/** Judul `#` dan `##` dari teks Markdown (di luar blok kode), dengan id uniknya. */
export function extractHeadings(markdown: string): TocItem[] {
    const slug = createSlugger();
    const items: TocItem[] = [];
    let fence: string | null = null;

    for (const line of markdown.split(/\r?\n/)) {
        const fenceMatch = /^\s*(```+|~~~+)/.exec(line);
        if (fenceMatch) {
            const mark = fenceMatch[1][0];
            if (fence === null) fence = mark;
            else if (fence === mark) fence = null;
            continue;
        }
        if (fence !== null) continue;

        const match = /^ {0,3}#{1,2}\s+(.+?)\s*#*\s*$/.exec(line);
        if (!match) continue;
        const base = withoutLinks(match[1]);
        const text = base
            .replace(/[`*~]/g, "")
            .replace(/(^|\s)_+|_+(?=\s|$)/g, "$1")
            .replace(/\s+/g, " ")
            .trim();
        // Pembuat id mengubah semua karakter non-alfanumerik menjadi "-", sehingga
        // hasilnya sama dengan id dari teks yang dirender.
        const idSource = base;
        if (text) items.push({ id: slug(idSource), text });
    }
    return items;
}
