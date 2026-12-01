"use client";

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from "react";

type ToastKind = "success" | "error";
type ToastItem = { id: number; kind: ToastKind; message: string };
type ToastApi = {
    success: (message: string) => void;
    error: (message: string) => void;
};

const ToastContext = createContext<ToastApi | null>(null);

export function useToast(): ToastApi {
    const api = useContext(ToastContext);
    if (!api) throw new Error("useToast harus dipakai di dalam ToastProvider");
    return api;
}

const MAX_VISIBLE = 3;

export function ToastProvider({ children }: { children: ReactNode }) {
    const [items, setItems] = useState<ToastItem[]>([]);
    const nextId = useRef(0);
    const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

    const dismiss = useCallback((id: number) => {
        clearTimeout(timers.current.get(id));
        timers.current.delete(id);
        setItems((list) => list.filter((t) => t.id !== id));
    }, []);

    const push = useCallback(
        (kind: ToastKind, message: string) => {
            const id = ++nextId.current;
            setItems((list) => [
                ...list.slice(-(MAX_VISIBLE - 1)),
                { id, kind, message },
            ]);
            timers.current.set(
                id,
                setTimeout(() => dismiss(id), kind === "error" ? 7000 : 4000),
            );
        },
        [dismiss],
    );

    useEffect(() => {
        const active = timers.current;
        return () => {
            active.forEach((timer) => clearTimeout(timer));
            active.clear();
        };
    }, []);

    const api = useMemo<ToastApi>(
        () => ({
            success: (message) => push("success", message),
            error: (message) => push("error", message),
        }),
        [push],
    );

    return (
        <ToastContext.Provider value={api}>
            {children}
            <div
                aria-live="polite"
                className="pointer-events-none fixed inset-x-0 top-4 z-100 flex flex-col items-center gap-2 px-4 sm:items-end sm:pr-6"
            >
                {items.map((item) => (
                    <div
                        key={item.id}
                        role={item.kind === "error" ? "alert" : "status"}
                        className={`bg-card text-card-foreground pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border p-3.5 pr-2.5 shadow-lg transition duration-300 starting:translate-y-2 starting:opacity-0 ${
                            item.kind === "error"
                                ? "border-destructive/50"
                                : "border-border"
                        }`}
                    >
                        <span
                            aria-hidden="true"
                            className={`mt-0.5 grid size-5 flex-none place-items-center rounded-full ${
                                item.kind === "error"
                                    ? "bg-destructive/15 text-destructive"
                                    : "bg-primary/15 text-primary"
                            }`}
                        >
                            <svg
                                width="12"
                                height="12"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="3"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                {item.kind === "error" ? (
                                    <path d="M12 7v6M12 17h.01" />
                                ) : (
                                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                                )}
                            </svg>
                        </span>
                        <p className="flex-1 text-sm leading-snug">
                            {item.message}
                        </p>
                        <button
                            type="button"
                            onClick={() => dismiss(item.id)}
                            aria-label="Tutup notifikasi"
                            className="text-muted-foreground hover:text-foreground grid size-6 flex-none cursor-pointer place-items-center rounded-md transition-colors"
                        >
                            <svg
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                aria-hidden="true"
                            >
                                <path d="M6 6l12 12M18 6L6 18" />
                            </svg>
                        </button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}
