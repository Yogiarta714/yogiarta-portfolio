import { z } from "zod";

export const changePasswordSchema = z
    .object({
        currentPassword: z
            .string()
            .min(1, "Password saat ini wajib diisi.")
            .max(200, "Maksimal 200 karakter."),
        newPassword: z
            .string()
            .min(12, "Password baru minimal 12 karakter.")
            .max(200, "Maksimal 200 karakter."),
        confirmPassword: z.string().min(1, "Ulangi password baru."),
    })
    .refine((v) => v.newPassword === v.confirmPassword, {
        message: "Password tidak sama.",
        path: ["confirmPassword"],
    })
    .refine((v) => v.newPassword !== v.currentPassword, {
        message: "Password baru harus berbeda dari yang lama.",
        path: ["newPassword"],
    });

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
