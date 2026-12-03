"use client";

import { useEffect, useState, useTransition, type FormEvent } from "react";
import { changePasswordAction } from "@/actions/settings";
import { Field } from "@/components/admin/form-kit";
import { useToast } from "@/components/admin/toast";
import { Button } from "@/components/ui/button";
import type { ActionError } from "@/lib/action-result";
import type { ChangePasswordInput } from "@/lib/validators/settings";

const EMPTY: ChangePasswordInput = {
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
};

export function PasswordForm() {
    const toast = useToast();
    const [values, setValues] = useState<ChangePasswordInput>(EMPTY);
    const [error, setError] = useState<ActionError | null>(null);
    const [pending, startTransition] = useTransition();

    const bind = (name: keyof ChangePasswordInput) => ({
        name,
        type: "password" as const,
        value: values[name],
        error: error?.fields?.[name]?.[0],
        onChange: (e: { target: { value: string } }) =>
            setValues((v) => ({ ...v, [name]: e.target.value })),
    });

    useEffect(() => {
        if (!error?.fields) return;
        const first = Object.keys(error.fields).find(
            (k) => error.fields?.[k]?.length,
        );
        if (first) document.getElementById(first)?.focus();
    }, [error]);

    function submit(e: FormEvent) {
        e.preventDefault();
        setError(null);
        startTransition(async () => {
            const result = await changePasswordAction(values);
            if (!result.ok) {
                setError(result.error);
                toast.error(result.error.message);
                return;
            }
            setValues(EMPTY);
            toast.success("Password diganti. Perangkat lain dikeluarkan.");
        });
    }

    const dirty = Object.values(values).some((v) => v !== "");

    return (
        <form onSubmit={submit} className="space-y-5" noValidate>
            <Field
                label="Password saat ini"
                required
                {...bind("currentPassword")}
            />
            <div className="grid gap-5 sm:grid-cols-2">
                <Field
                    label="Password baru"
                    required
                    hint="Minimal 12 karakter."
                    {...bind("newPassword")}
                />
                <Field
                    label="Ulangi password baru"
                    required
                    {...bind("confirmPassword")}
                />
            </div>
            {error && !error.fields && (
                <p role="alert" className="text-destructive text-sm">
                    {error.message}
                </p>
            )}
            <div className="flex justify-end gap-2">
                <Button
                    type="button"
                    variant="ghost"
                    disabled={pending || !dirty}
                    onClick={() => {
                        setValues(EMPTY);
                        setError(null);
                    }}
                >
                    Batalkan
                </Button>
                <Button type="submit" disabled={pending || !dirty}>
                    {pending ? "Menyimpan..." : "Ganti password"}
                </Button>
            </div>
        </form>
    );
}
