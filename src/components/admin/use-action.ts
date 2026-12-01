"use client";

import { useState, useTransition } from "react";
import { useToast } from "@/components/admin/toast";
import type { ActionResult } from "@/lib/action-result";

/**
 * Menjalankan Server Action dari komponen klien dan mengelola status proses dan pesan galat
 */
export function useAction(successMessage?: string) {
    const toast = useToast();
    const [pending, startTransition] = useTransition();
    const [error, setError] = useState<string | null>(null);

    function run(
        fn: () => Promise<ActionResult>,
        onSuccess?: () => void,
        onError?: () => void,
    ) {
        setError(null);
        startTransition(async () => {
            const result = await fn();
            if (result.ok) {
                if (successMessage) toast.success(successMessage);
                onSuccess?.();
            } else {
                const message =
                    result.error.fields?.name?.[0] ?? result.error.message;
                setError(message);
                toast.error(message);
                onError?.();
            }
        });
    }

    function reset() {
        setError(null);
    }

    return { pending, error, run, reset };
}
