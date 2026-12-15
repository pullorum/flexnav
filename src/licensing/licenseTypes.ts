export type LicenseEdition = "trial" | "personal" | "professional" | "enterprise" | "lifetime";
export type LicenseStatus = "active" | "trial" | "expired" | "invalid" | "not_activated";

export interface LicensePayload {
    productId: "FlexNav";
    licenseNumber: string;
    customerName: string;
    edition: LicenseEdition;
    issuedAt: string;
    expiresAt: string | null;
    status: "active";
}

export interface SignedLicense {
    payload: LicensePayload;
    signature: string;
}

export interface LicenseEvaluation {
    status: LicenseStatus;
    payload?: LicensePayload;
    remainingTrialDays: number;
    message: string;
}
