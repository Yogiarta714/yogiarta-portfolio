export type NavProject = { slug: string; title: string };

/** Proyek sebelum dan sesudah `slug` pada daftar yang sudah berurutan. */
export function findNeighbors<T extends NavProject>(
    list: T[],
    slug: string,
): { previous: T | null; next: T | null } {
    const index = list.findIndex((p) => p.slug === slug);
    if (index === -1) return { previous: null, next: null };
    return { previous: list[index - 1] ?? null, next: list[index + 1] ?? null };
}

const key = (category: string) => category.trim().toLowerCase();

/** Daftar kategori unik (tanpa membedakan huruf besar atau kecil), diurutkan abjad. */
export function uniqueCategories(items: { category: string }[]): string[] {
    const seen = new Map<string, string>();
    for (const item of items) {
        const k = key(item.category);
        if (k && !seen.has(k)) seen.set(k, item.category.trim());
    }
    return [...seen.values()].sort((a, b) =>
        a.localeCompare(b, "en", { sensitivity: "base" }),
    );
}

/** `category` null berarti semua. */
export function filterByCategory<T extends { category: string }>(
    items: T[],
    category: string | null,
): T[] {
    if (category === null) return items;
    const k = key(category);
    return items.filter((item) => key(item.category) === k);
}
