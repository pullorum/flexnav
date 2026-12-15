# Stage 6 - Testing and Distribution

## Automated checks

```powershell
cd C:\PBIVisual\FlexNav
npm test
npm run lint
npm run package
```

The test suite validates:

- Signed trial license verification
- Base64URL license key decoding
- Modified license rejection
- Expired license detection
- Free and commercial feature entitlements

## Power BI Desktop verification

1. Enable developer visual support.
2. Import the generated `.pbiviz` package.
3. Bind `Navigation Items`.
4. Verify left, right, top, bottom, floating, and popup layouts.
5. Verify all display modes.
6. Verify formatting-pane persistence.
7. Import the trial `.license` file.
8. Verify active, trial, expired, and invalid states.
9. Reload the report and confirm the license is restored through visual properties.

## Power BI Service verification

1. Publish a report containing the visual.
2. Confirm the developer visual works in the target tenant.
3. Verify HTTPS target launch behavior.
4. Verify licensing and formatting after page refresh.
5. Use the packaged visual for formal organizational deployment.

## Distribution checklist

- Replace author and support metadata with production values.
- Remove test customer information and test licenses.
- Keep private signing keys outside the visual project.
- Keep the public verification JWK in the visual.
- Test every supported license edition.
- Document offline activation limitations.
