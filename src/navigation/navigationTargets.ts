export type NavigationTargetType = "none" | "url" | "back";

export interface NavigationTarget {
    label: string;
    targetType: NavigationTargetType;
    url?: string;
}

export function normalizeNavigationTargetType(value?: string): NavigationTargetType {
    const normalized = String(value || "").trim().toLowerCase();
    if (normalized === "none" || normalized === "yok") {
        return "none";
    }
    if (normalized === "back" || normalized === "geri") {
        return "back";
    }
    if (normalized === "url" || normalized === "web url" || normalized === "web_url") {
        return "url";
    }
    if (normalized === "page" || normalized === "report page" || normalized === "bookmark" ||
        normalized === "pbi bookmark") {
        return "none";
    }
    return normalized ? "url" : "none";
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

    return undefined;
}
