import type { Metadata } from "next";
import { Container } from "@/components/site/container";
import { NotFoundContent } from "@/components/site/not-found-content";

export const metadata: Metadata = { title: "Page not found" };

export default function RootNotFound() {
    return (
        <div lang="en" className="site min-h-screen font-sans">
            <Container className="pt-36 pb-24">
                <NotFoundContent />
            </Container>
        </div>
    );
}
