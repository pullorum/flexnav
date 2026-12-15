const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const edition = process.argv[2];
const customerName = process.argv[3];
const expirationDate = process.argv[4];
const licenseNumber = process.argv[5] || `FN-${crypto.randomBytes(8).toString("hex").toUpperCase()}`;

const editions = ["trial", "personal", "professional", "enterprise", "lifetime"];
if (!editions.includes(edition)) {
    throw new Error("Edition must be trial, personal, professional, enterprise, or lifetime.");
}
if (!customerName) {
    throw new Error("Customer name is required.");
}

let expiresAt = null;
if (edition === "lifetime") {
    expiresAt = null;
} else if (!expirationDate) {
    throw new Error("Expiration date is required for non-lifetime licenses.");
} else {
    expiresAt = new Date(`${expirationDate}T23:59:59.000Z`).toISOString();
}

const privateKeyPath = path.join(__dirname, "private-key.pem");
if (!fs.existsSync(privateKeyPath)) {
    throw new Error("Signing key not found. Run npm run generate-keys first.");
}

const issuedAt = new Date().toISOString();
const payload = {
    productId: "FlexNav",
    licenseNumber,
    customerName,
    edition,
    issuedAt,
    expiresAt,
    status: "active"
};

const canonicalJson = value => {
    if (value === null || typeof value !== "object") return JSON.stringify(value);
    if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
    return `{${Object.keys(value).sort().map(key => `${JSON.stringify(key)}:${canonicalJson(value[key])}`).join(",")}}`;
};

const privateKey = fs.readFileSync(privateKeyPath, "utf8");
const signature = crypto.sign("sha256", Buffer.from(canonicalJson(payload), "utf8"), {
    key: privateKey,
    dsaEncoding: "ieee-p1363"
}).toString("base64");

const signedLicense = { payload, signature };
const jsonName = `${licenseNumber}.license`;
const jsonPath = path.join(__dirname, "licenses", jsonName);
fs.mkdirSync(path.dirname(jsonPath), { recursive: true });
fs.writeFileSync(jsonPath, JSON.stringify(signedLicense, null, 2), { mode: 0o600 });

const keyText = Buffer.from(JSON.stringify(signedLicense), "utf8").toString("base64url");
const keyPath = path.join(__dirname, "licenses", `${licenseNumber}.key.txt`);
fs.writeFileSync(keyPath, keyText, { mode: 0o600 });

console.log(`License created: ${jsonPath}`);
console.log(`License key created: ${keyPath}`);
