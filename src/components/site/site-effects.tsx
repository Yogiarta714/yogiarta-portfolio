"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { nextNavHidden, scrollProgress } from "@/lib/scroll-nav";

const SECTIONS = ["about", "projects", "experience", "certificates", "contact"];
const NAV = "[data-site-nav]";

/** Menandai tautan menu yang sesuai bagian aktif (null = tidak ada) */
function markActive(id: string | null) {
    document
        .querySelectorAll<HTMLAnchorElement>(`${NAV} a[href^="/#"]`)
        .forEach((link) => {
            const on = id !== null && link.getAttribute("href") === `/#${id}`;
            if (on) {
                link.dataset.active = "true";
                link.setAttribute("aria-current", "location");
            } else {
                delete link.dataset.active;
                link.removeAttribute("aria-current");
            }
        });
}

export function SiteEffects() {
    const pathname = usePathname();
    const barRef = useRef<HTMLDivElement>(null);

    // Bilah progres dan navbar yang bersembunyi saat menggulir turun
    useEffect(() => {
        const root = document.documentElement;
        const reduce = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
        ).matches;
        let lastY = window.scrollY;
        let hidden = false;
        let frame = 0;

        const update = () => {
            frame = 0;
            const y = window.scrollY;
            const scrollable = root.scrollHeight - window.innerHeight;
            if (barRef.current) {
                barRef.current.style.transform = `scaleX(${scrollProgress(y, scrollable)})`;
            }
            if (!reduce) {
                const next = nextNavHidden({ hidden, y, lastY });
                if (Math.abs(y - lastY) > 6) lastY = y;
                if (next !== hidden) {
                    hidden = next;
                    root.dataset.navHidden = String(next);
                }
            }
        };
        const onScroll = () => {
            if (!frame) frame = requestAnimationFrame(update);
        };

        update();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        return () => {
            if (frame) cancelAnimationFrame(frame);
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
            delete root.dataset.navHidden;
        };
    }, []);

    // Penanda menu aktif
    useEffect(() => {
        if (pathname.startsWith("/projects")) {
            markActive("projects");
            return () => markActive(null);
        }
        if (pathname !== "/") {
            markActive(null);
            return;
        }

        const targets = SECTIONS.map((id) =>
            document.getElementById(id),
        ).filter((el): el is HTMLElement => el !== null);
        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) {
                        markActive(
                            entry.target.id === "contact"
                                ? null
                                : entry.target.id,
                        );
                    }
                }
            },
            { rootMargin: "-40% 0px -55% 0px" },
        );
        targets.forEach((el) => observer.observe(el));

        const onScroll = () => {
            if (window.scrollY < 200) markActive(null);
        };
        window.addEventListener("scroll", onScroll, { passive: true });

        return () => {
            observer.disconnect();
            window.removeEventListener("scroll", onScroll);
            markActive(null);
        };
    }, [pathname]);

    return <div ref={barRef} aria-hidden="true" className="s-progress" />;
}
