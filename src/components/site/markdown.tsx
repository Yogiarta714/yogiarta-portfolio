import { isValidElement, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { createSlugger } from "@/lib/markdown-toc";

function textOf(node: ReactNode): string {
    if (typeof node === "string" || typeof node === "number")
        return String(node);
    if (Array.isArray(node)) return node.map(textOf).join("");
    if (isValidElement<{ children?: ReactNode }>(node)) {
        return textOf(node.props.children);
    }
    return "";
}

/**
 * Menampilkan Markdown dari admin
 */
export function Markdown({ source }: { source: string }) {
    const slug = createSlugger();

    return (
        <div className="s-prose">
            <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                    // Halaman sudah punya satu h1 (judul proyek), jadi h1 dijadikan h2.
                    h1: ({ children }) => (
                        <h2 id={slug(textOf(children))}>{children}</h2>
                    ),
                    h2: ({ children }) => (
                        <h2 id={slug(textOf(children))}>{children}</h2>
                    ),
                    a: ({ href, children }) => {
                        const external =
                            typeof href === "string" &&
                            /^https?:\/\//.test(href);
                        return (
                            <a
                                href={href}
                                {...(external
                                    ? {
                                          target: "_blank",
                                          rel: "noopener noreferrer",
                                      }
                                    : {})}
                            >
                                {children}
                            </a>
                        );
                    },
                    table: ({ children }) => (
                        <div className="s-table">
                            <table>{children}</table>
                        </div>
                    ),
                    img: () => null,
                }}
            >
                {source}
            </ReactMarkdown>
        </div>
    );
}
