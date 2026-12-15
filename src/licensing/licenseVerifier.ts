import { LicenseEdition, LicenseEvaluation, SignedLicense } from "./licenseTypes";
import { FLEXNAV_PUBLIC_JWK } from "./publicKey";

const PRODUCT_ID = "FlexNav";
const EDITIONS: LicenseEdition[] = ["trial", "personal", "professional", "enterprise", "lifetime"];

function base64ToBytes(value: string): Uint8Array {
    const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
    const binary = atob(padded);
    return Uint8Array.from(binary, character => character.charCodeAt(0));
}

function bytesToText(bytes: Uint8Array): string {
    return new TextDecoder("utf-8").decode(bytes);
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    return copy.buffer;
}

function canonicalJson(value: unknown): string {
    if (value === null || typeof value !== "object") {
        return JSON.stringify(value);
    }
    if (Array.isArray(value)) {
        return `[${value.map(item => canonicalJson(item)).join(",")}]`;
    }
    const record = value as Record<string, unknown>;
    return `{${Object.keys(record).sort().map(key => `${JSON.stringify(key)}:${canonicalJson(record[key])}`).join(",")}}`;
}

export function decodeLicenseText(text: string): SignedLicense {
    const trimmed = text.trim();
    if (!trimmed) {
        throw new Error("License is empty.");
    }

    if (trimmed.startsWith("{")) {
        return JSON.parse(trimmed) as SignedLicense;
    }

    const decoded = bytesToText(base64ToBytes(trimmed));
    return JSON.parse(decoded) as SignedLicense;
}

export async function verifyLicense(text: string, now: Date = new Date()): Promise<LicenseEvaluation> {
    try {
        const license = decodeLicenseText(text);
        const payload = license?.payload;

        if (!payload || payload.productId !== PRODUCT_ID) {
            return { status: "invalid", remainingTrialDays: 0, message: "The license is not for FlexNav." };
        }
        if (!EDITIONS.includes(payload.edition)) {
            return { status: "invalid", remainingTrialDays: 0, message: "The license edition is invalid." };
        }
        if (!payload.licenseNumber || !payload.customerName || payload.status !== "active") {
            return { status: "invalid", remainingTrialDays: 0, message: "The license data is incomplete or invalid." };
        }

        if (!FLEXNAV_PUBLIC_JWK.x || !FLEXNAV_PUBLIC_JWK.y) {
            return { status: "invalid", remainingTrialDays: 0, message: "This build has no verification key." };
        }

        const publicKey = await crypto.subtle.importKey(
            "jwk",
            FLEXNAV_PUBLIC_JWK,
            { name: "ECDSA", namedCurve: "P-256" },
            false,
            ["verify"]
        );
        const signedBytes = new TextEncoder().encode(canonicalJson(payload));
        const signatureBytes = base64ToBytes(license.signature);
        const valid = await crypto.subtle.verify(
            { name: "ECDSA", hash: "SHA-256" },
            publicKey,
            toArrayBuffer(signatureBytes),
            toArrayBuffer(signedBytes)
        );

        if (!valid) {
            return { status: "invalid", remainingTrialDays: 0, message: "The license signature is invalid." };
        }

        if (payload.edition === "lifetime") {
            return { status: "active", payload, remainingTrialDays: 0, message: "Lifetime license active." };
        }

        if (!payload.expiresAt) {
            return { status: "invalid", remainingTrialDays: 0, message: "The license expiration is missing." };
        }

        const expiresAt = new Date(payload.expiresAt);
        if (Number.isNaN(expiresAt.getTime())) {
            return { status: "invalid", remainingTrialDays: 0, message: "The license expiration is invalid." };
        }

        if (expiresAt.getTime() < now.getTime()) {
            return { status: "expired", payload, remainingTrialDays: 0, message: "The license has expired." };
        }

        if (payload.edition === "trial") {
            const remaining = Math.max(0, Math.ceil((expiresAt.getTime() - now.getTime()) / 86400000));
            return { status: "trial", payload, remainingTrialDays: remaining, message: "Trial license active." };
        }

        return { status: "active", payload, remainingTrialDays: 0, message: "License active." };
    } catch {
        return { status: "invalid", remainingTrialDays: 0, message: "The license could not be read or verified." };
    }
}
