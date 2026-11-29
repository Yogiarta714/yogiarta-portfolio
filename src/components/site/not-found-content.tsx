import Link from "next/link";
import { siteButton } from "@/components/site/button-styles";

export function NotFoundContent() {
    return (
        <div className="flex flex-col items-start">
            <p className="text-s-muted font-mono text-xs">404</p>
            <h1 className="font-heading mt-3 text-[clamp(34px,5vw,64px)] leading-[1.04] font-bold tracking-[-0.035em] text-balance">
                Page not found
            </h1>
            <p className="text-s-muted mt-3.5 max-w-140 text-[17px]">
                The page you are looking for does not exist, or it has moved.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/" className={siteButton.primary}>
                    Back to home
                </Link>
                <Link href="/projects" className={siteButton.secondary}>
                    View projects
                </Link>
            </div>
        </div>
    );
}
