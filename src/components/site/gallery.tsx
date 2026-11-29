"use client";

import { useEffect, useRef, useState } from "react";
import { SiteImage } from "@/components/site/site-image";

export type GalleryItem = {
    id: string;
    url: string;
    alt: string | null;
    caption: string | null;
};

const roundButton =
    "grid size-10 cursor-pointer place-items-center rounded-full border border-white/20 bg-black/50 text-white transition-colors hover:bg-white/15";

export function Gallery({
    items,
    title,
}: {
    items: GalleryItem[];
    title: string;
}) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const [index, setIndex] = useState<number | null>(null);
    const isOpen = index !== null;
    const count = items.length;
    const current = index === null ? null : items[index];

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        if (isOpen && !dialog.open) dialog.showModal();
        if (!isOpen && dialog.open) dialog.close();
    }, [isOpen]);

    // Halaman di belakang tidak ikut tergulir saat lightbox terbuka.
    useEffect(() => {
        if (!isOpen) return;
        const root = document.documentElement;
        const previous = root.style.overflow;
        root.style.overflow = "hidden";
        return () => {
            root.style.overflow = previous;
        };
    }, [isOpen]);

    const step = (delta: number) =>
        setIndex((i) => (i === null ? i : (i + delta + count) % count));

    const describe = (item: GalleryItem) => item.alt ?? item.caption ?? title;

    return (
        <>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                {items.map((item, i) => (
                    <li key={item.id}>
                        <button
                            type="button"
                            onClick={() => setIndex(i)}
                            aria-label={`View larger: ${item.caption ?? describe(item)}`}
                            className="group focus-visible:outline-s-pop flex w-full cursor-pointer flex-col gap-2.5 rounded-2xl text-left focus-visible:outline-2 focus-visible:outline-offset-4"
                        >
                            <span className="border-s-line bg-s-surface2 relative block aspect-16/10 overflow-hidden rounded-2xl border">
                                <SiteImage
                                    src={item.url}
                                    alt={describe(item)}
                                    fill
                                    sizes="(min-width: 640px) 50vw, 100vw"
                                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                                />
                            </span>
                            {item.caption && (
                                <span className="text-s-muted text-sm">
                                    {item.caption}
                                </span>
                            )}
                        </button>
                    </li>
                ))}
            </ul>

            <dialog
                ref={dialogRef}
                aria-label={`${title}, image viewer`}
                onClose={() => setIndex(null)}
                onKeyDown={(e) => {
                    if (e.key === "ArrowLeft") step(-1);
                    if (e.key === "ArrowRight") step(1);
                }}
                className="m-0 h-dvh max-h-none w-dvw max-w-none bg-transparent p-0 text-white backdrop:bg-black/85 backdrop:backdrop-blur-sm open:flex"
            >
                <div
                    role="presentation"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) setIndex(null);
                    }}
                    className="relative flex size-full flex-col items-center justify-center gap-4 p-4 sm:p-8"
                >
                    <button
                        type="button"
                        onClick={() => setIndex(null)}
                        aria-label="Close"
                        className={`${roundButton} absolute top-4 right-4`}
                    >
                        <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            aria-hidden="true"
                        >
                            <path d="M6 6l12 12M18 6L6 18" />
                        </svg>
                    </button>

                    {current && (
                        <>
                            <div className="relative h-[68dvh] w-full max-w-275">
                                <SiteImage
                                    src={current.url}
                                    alt={describe(current)}
                                    fill
                                    sizes="(min-width: 1100px) 1100px, 100vw"
                                    className="object-contain"
                                />
                            </div>
                            <div className="flex w-full max-w-275 items-center gap-3">
                                {count > 1 && (
                                    <button
                                        type="button"
                                        onClick={() => step(-1)}
                                        aria-label="Previous image"
                                        className={roundButton}
                                    >
                                        <svg
                                            width="18"
                                            height="18"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="1.8"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            aria-hidden="true"
                                        >
                                            <path d="M15 5l-7 7 7 7" />
                                        </svg>
                                    </button>
                                )}
                                <p className="min-w-0 flex-1 text-[15px]">
                                    {current.caption}
                                </p>
                                <span className="font-mono text-xs text-white/60">
                                    {(index ?? 0) + 1} / {count}
                                </span>
                                {count > 1 && (
                                    <button
                                        type="button"
                                        onClick={() => step(1)}
                                        aria-label="Next image"
                                        className={roundButton}
                                    >
                                        <svg
                                            width="18"
                                            height="18"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="1.8"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            aria-hidden="true"
                                        >
                                            <path d="M9 5l7 7-7 7" />
                                        </svg>
                                    </button>
                                )}
                            </div>
                        </>
                    )}
                </div>
            </dialog>
        </>
    );
}
