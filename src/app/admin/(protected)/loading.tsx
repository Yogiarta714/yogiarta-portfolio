import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
    return (
        <div role="status" aria-label="Memuat pengaturan" className="space-y-6">
            <Skeleton className="h-8 w-40" />
            <Skeleton className="h-72 w-full rounded-2xl" />
            <Skeleton className="h-32 w-full rounded-2xl" />
            <Skeleton className="h-32 w-full rounded-2xl" />
        </div>
    );
}
