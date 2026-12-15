export type NavigationTargetType = "none" | "url" | "page" | "bookmark" | "back";

export interface NavigationTarget {
    label: string;
    targetType: NavigationTargetType;
    url?: string;
    page?: string;
    bookmark?: string;
}

export function normalizeNavigationTargetType(value?: string): NavigationTargetType {
    const normalized = String(value || "").trim().toLowerCase();
    if (normalized === "none" || normalized === "yok") {
        return "none";
    }
    if (normalized === "back" || normalized === "geri") {
        return "back";
    }
    if (normalized === "page" || normalized === "report page") {
        return "page";
    }
    if (normalized === "bookmark" || normalized === "pbi bookmark") {
        return "bookmark";
    }
    return "url";
}

export function resolveNavigationTarget(
    target: NavigationTarget,
    currentUrl: string
): string | undefined {
    if (target.targetType === "url") {
        return target.url && /^https?:\/\//i.test(target.url.trim())
            ? target.url.trim()
            : undefined;
    }

    if (target.targetType === "page" && target.page?.trim()) {
        try {
            const url = new URL(currentUrl);
            url.searchParams.set("page", target.page.trim());
            url.searchParams.delete("bookmark");
            return url.toString();
        } catch {
            return undefined;
        }
    }

    if (target.targetType === "bookmark" && target.bookmark?.trim()) {
        try {
            const url = new URL(currentUrl);
            url.searchParams.set("bookmark", target.bookmark.trim());
            return url.toString();
        } catch {
            return undefined;
        }
    }

    return undefined;
}
