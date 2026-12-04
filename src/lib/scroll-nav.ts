/** Progres gulir 0..1. `scrollable` = tinggi dokumen dikurangi tinggi jendela. */
export function scrollProgress(y: number, scrollable: number): number {
    if (scrollable <= 0) return 0;
    return Math.min(1, Math.max(0, y / scrollable));
}

export function nextNavHidden(input: {
    hidden: boolean;
    y: number;
    lastY: number;
    threshold?: number;
    delta?: number;
}): boolean {
    const { hidden, y, lastY, threshold = 120, delta = 6 } = input;
    if (y <= threshold) return false;
    const dy = y - lastY;
    if (dy > delta) return true;
    if (dy < -delta) return false;
    return hidden;
}
