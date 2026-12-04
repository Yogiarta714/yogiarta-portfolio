"use client";

import { useEffect, useState } from "react";
import type { TocItem } from "@/lib/markdown-toc";

export function OnThisPage({ items }: { items: TocItem[] }) {
    const [active, setActive] = useState<string | null>(null);

    useEffect(() => {
        const targets = items
            .map((item) => document.getElementById(item.id))
            .filter((el): el is HTMLElement => el !== null);
        if (targets.length === 0) return;

        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) setActive(entry.target.id);
                }
            },
            { rootMargin: "-30% 0px -60% 0px" },
        );
        targets.forEach((el) => observer.observe(el));
        return () => observer.disconnect();
    }, [items]);

    return (
        <aside
            aria-label="On this page"
            className="border-s-line bg-s-surface rounded-[22px] border p-5 max-lg:order-first lg:sticky lg:top-28"
        >
            <h2 className="text-s-muted font-mono text-[11.5px] font-medium tracking-[0.06em] uppercase">
                On this page
            </h2>
            <ol className="mt-3 flex flex-col gap-0.5">
                {items.map((item) => {
                    const on = active === item.id;
                    return (
                        <li key={item.id}>
                            <a
                                href={`#${item.id}`}
                                aria-current={on ? "location" : undefined}
                                className={`block rounded-xl border-l-2 px-3 py-2 text-[14.5px] transition-colors ${
                                    on
                                        ? "bg-s-surface2 text-s-fg border-s-pop"
                                        : "text-s-muted hover:bg-s-surface2 hover:text-s-fg border-transparent"
                                }`}
                            >
                                {item.text}
                            </a>
                        </li>
                    );
                })}
            </ol>
        </aside>
    );
}
