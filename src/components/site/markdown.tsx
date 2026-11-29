import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/**
 * Menampilkan Markdown dari admin. HTML mentah tidak dirender dan tautan berbahaya
 * diblokir oleh react-markdown. Gambar dilewati karena galeri proyek yang menampilkannya.
 */
export function Markdown({ source }: { source: string }) {
    return (
        <div className="s-prose">
            <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                    // Halaman sudah punya satu h1 (judul proyek).
                    h1: ({ children }) => <h2>{children}</h2>,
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
