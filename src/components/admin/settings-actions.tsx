"use client";

import {
    refreshSiteAction,
    signOutOtherDevicesAction,
} from "@/actions/settings";
import { useAction } from "@/components/admin/use-action";
import { Button } from "@/components/ui/button";

export function SignOutOthersButton() {
    const { pending, run } = useAction("Perangkat lain sudah dikeluarkan.");
    return (
        <Button
            type="button"
            variant="secondary"
            disabled={pending}
            onClick={() => run(signOutOtherDevicesAction)}
        >
            {pending ? "Memproses..." : "Keluarkan perangkat lain"}
        </Button>
    );
}

export function RefreshSiteButton() {
    const { pending, run } = useAction("Cache situs disegarkan.");
    return (
        <Button
            type="button"
            variant="secondary"
            disabled={pending}
            onClick={() => run(refreshSiteAction)}
        >
            {pending ? "Menyegarkan..." : "Segarkan situs"}
        </Button>
    );
}
