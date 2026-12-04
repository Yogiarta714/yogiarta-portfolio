const BLOB_SUFFIX = ".public.blob.vercel-storage.com";

export function canOptimize(src: string): boolean {
    try {
        const url = new URL(src);
        return url.protocol === "https:" && url.hostname.endsWith(BLOB_SUFFIX);
    } catch {
        return false;
    }
}
