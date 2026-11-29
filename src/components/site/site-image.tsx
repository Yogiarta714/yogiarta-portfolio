import Image, { type ImageProps } from "next/image";
import { canOptimize } from "@/lib/site-image";

type SiteImageProps = Omit<ImageProps, "src" | "alt"> & {
    src: string;
    alt: string;
};

/** `next/image` untuk gambar Blob; sumber lain tidak dioptimasi agar tidak error. */
export function SiteImage({ src, alt, ...props }: SiteImageProps) {
    return (
        <Image src={src} alt={alt} unoptimized={!canOptimize(src)} {...props} />
    );
}
