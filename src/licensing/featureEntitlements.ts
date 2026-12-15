import { LicenseEdition, LicenseEvaluation } from "./licenseTypes";

export type FlexNavFeature =
    | "navigation.layouts"
    | "navigation.groups"
    | "themes.custom"
    | "icons.custom"
    | "license.status";

const FREE_FEATURES = new Set<FlexNavFeature>(["navigation.layouts", "license.status"]);

export function canUseFeature(
    evaluation: LicenseEvaluation,
    feature: FlexNavFeature
): boolean {
    if (feature === "license.status") {
        return true;
    }

    if (evaluation.status === "active" || evaluation.status === "trial") {
        const edition: LicenseEdition | undefined = evaluation.payload?.edition;
        if (edition === "enterprise" || edition === "lifetime" || edition === "professional") {
            return true;
        }
    }

    return FREE_FEATURES.has(feature);
}

export function getNavigationItemLimit(evaluation: LicenseEvaluation): number | null {
    if (evaluation.status !== "active" && evaluation.status !== "trial") {
        return 2;
    }

    const edition = evaluation.payload?.edition;
    if (edition === "professional" || edition === "enterprise" || edition === "lifetime") {
        return null;
    }

    return 2;
}
