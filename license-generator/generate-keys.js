const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const privatePath = path.join(__dirname, "private-key.pem");
const publicPath = path.join(__dirname, "public-key.pem");
const publicJwkPath = path.join(__dirname, "public-key.json");

if (fs.existsSync(privatePath) || fs.existsSync(publicPath)) {
    throw new Error("Key files already exist. Refuse to overwrite existing signing keys.");
}

const { privateKey, publicKey } = crypto.generateKeyPairSync("ec", {
    namedCurve: "P-256"
});

const privatePem = privateKey.export({ format: "pem", type: "pkcs8" }).toString();
const publicPem = publicKey.export({ format: "pem", type: "spki" }).toString();
const publicJwk = publicKey.export({ format: "jwk" });

fs.writeFileSync(privatePath, privatePem, { mode: 0o600 });
fs.writeFileSync(publicPath, publicPem, { mode: 0o644 });
fs.writeFileSync(publicJwkPath, JSON.stringify(publicJwk, null, 2), { mode: 0o644 });

console.log("ECDSA P-256 signing keys generated.");
console.log(`Private key: ${privatePath}`);
console.log(`Public key: ${publicJwkPath}`);
