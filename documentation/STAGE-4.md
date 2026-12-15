# Stage 4 - Offline Licensing

## Data model

The signed license contains:

- Product identifier
- License number
- Customer name
- Edition
- Issued date
- Expiration date
- License status
- ECDSA P-256 signature

## Key separation

The private signing key is stored only in `license-generator/private-key.pem`.

The visual embeds only the public P-256 JWK in `src/licensing/publicKey.ts`. The private key and license files must not be added to the visual package or source distribution.

## License generator

```powershell
cd C:\PBIVisual\FlexNav\license-generator
npm run generate-keys
npm run generate-license -- trial "Example Customer" 2027-01-31
npm run generate-license -- professional "Example Customer" 2027-12-31
npm run generate-license -- lifetime "Example Customer"
```

Generated JSON licenses and license keys are written under `license-generator/licenses/`.

## Activation

The visual accepts:

- A pasted base64url license key
- A `.license` JSON file
- A license JSON pasted into the key field

## Offline limitation

Offline signing provides local integrity and expiration validation. It does not provide immediate remote revocation or reliable centralized activation counting.
