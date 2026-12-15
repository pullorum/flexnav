import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

import { decodeLicenseText, verifyLicense } from "../src/licensing/licenseVerifier";
import { canUseFeature, getNavigationItemLimit } from "../src/licensing/featureEntitlements";
import { normalizeNavigationTargetType, resolveNavigationTarget } from "../src/navigation/navigationTargets";

const licenseDirectory = path.resolve(process.cwd(), "license-generator/licenses");

test("test trial license decodes and verifies", async () => {
    const licensePath = path.join(licenseDirectory, "FN-TEST-TRIAL.license");
    const text = fs.readFileSync(licensePath, "utf8");

    const evaluation = await verifyLicense(text, new Date("2026-12-15T12:00:00Z"));

    assert.equal(evaluation.status, "trial");
    assert.equal(evaluation.payload?.edition, "trial");
    assert.equal(evaluation.remainingTrialDays > 0, true);
});

test("base64url license key decodes to the signed payload", async () => {
    const keyPath = path.join(licenseDirectory, "FN-TEST-TRIAL.key.txt");
    const keyText = fs.readFileSync(keyPath, "utf8").trim();
    const decoded = decodeLicenseText(keyText);

    assert.equal(decoded.payload.licenseNumber, "FN-TEST-TRIAL");
});

test("modified signed license is rejected", async () => {
    const licensePath = path.join(licenseDirectory, "FN-TEST-TRIAL.license");
    const license = JSON.parse(fs.readFileSync(licensePath, "utf8"));
    license.payload.customerName = "Modified Customer";

    const evaluation = await verifyLicense(JSON.stringify(license), new Date("2026-12-15T12:00:00Z"));

    assert.equal(evaluation.status, "invalid");
});

test("expired license status is preserved", async () => {
    const licensePath = path.join(licenseDirectory, "FN-TEST-TRIAL.license");
    const license = JSON.parse(fs.readFileSync(licensePath, "utf8"));
    license.payload.expiresAt = "2020-01-31T23:59:59.000Z";

    const canonical = (value: unknown): string => {
        if (value === null || typeof value !== "object") return JSON.stringify(value);
        if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
        const record = value as Record<string, unknown>;
        return `{${Object.keys(record).sort().map(key => `${JSON.stringify(key)}:${canonical(record[key])}`).join(",")}}`;
    };

    const crypto = await import("node:crypto");
    const privateKey = fs.readFileSync(path.resolve("license-generator/private-key.pem"), "utf8");
    license.signature = crypto.sign("sha256", Buffer.from(canonical(license.payload), "utf8"), {
        key: privateKey,
        dsaEncoding: "ieee-p1363"
    }).toString("base64");

    const evaluation = await verifyLicense(JSON.stringify(license), new Date("2026-12-15T12:00:00Z"));

    assert.equal(evaluation.status, "expired");
});

test("free and commercial feature entitlements", () => {
    assert.equal(canUseFeature({
        status: "not_activated",
        remainingTrialDays: 0,
        message: "Inactive"
    }, "navigation.layouts"), true);
    assert.equal(canUseFeature({
        status: "not_activated",
        remainingTrialDays: 0,
        message: "Inactive"
    }, "themes.custom"), false);
    assert.equal(canUseFeature({
        status: "active",
        remainingTrialDays: 0,
        message: "Active",
        payload: {
            productId: "FlexNav",
            licenseNumber: "FN-PRO",
            customerName: "Example",
            edition: "professional",
            issuedAt: "2026-01-01T00:00:00Z",
            expiresAt: "2027-01-01T00:00:00Z",
            status: "active"
        }
    }, "themes.custom"), true);
});

test("limited navigation exposes only two items", () => {
    const inactive = {
        status: "expired" as const,
        remainingTrialDays: 0,
        message: "Expired"
    };
    assert.equal(getNavigationItemLimit(inactive), 2);

    const professional = {
        status: "active" as const,
        remainingTrialDays: 0,
        message: "Active",
        payload: {
            productId: "FlexNav" as const,
            licenseNumber: "FN-PRO",
            customerName: "Example",
            edition: "professional" as const,
            issuedAt: "2026-01-01T00:00:00Z",
            expiresAt: "2027-01-01T00:00:00Z",
            status: "active" as const
        }
    };
    assert.equal(getNavigationItemLimit(professional), null);
});

test("navigation target types resolve URL, page, and bookmark links", () => {
    assert.equal(normalizeNavigationTargetType("Report Page"), "page");
    assert.equal(normalizeNavigationTargetType("Bookmark"), "bookmark");
    assert.equal(normalizeNavigationTargetType("https://example.com"), "url");

    assert.equal(
        resolveNavigationTarget({
            label: "External",
            targetType: "url",
            url: "https://example.com/docs"
        }, "https://app.powerbi.com/groups/1/reports/2/ReportSection1"),
        "https://example.com/docs"
    );

    assert.equal(
        resolveNavigationTarget({
            label: "Sales",
            targetType: "page",
            page: "ReportSectionSales"
        }, "https://app.powerbi.com/groups/1/reports/2/ReportSection1"),
        "https://app.powerbi.com/groups/1/reports/2/ReportSection1?page=ReportSectionSales"
    );

    assert.equal(
        resolveNavigationTarget({
            label: "Saved view",
            targetType: "bookmark",
            bookmark: "BookmarkSales"
        }, "https://app.powerbi.com/groups/1/reports/2/ReportSection1?page=ReportSectionSales"),
        "https://app.powerbi.com/groups/1/reports/2/ReportSection1?page=ReportSectionSales&bookmark=BookmarkSales"
    );
});
