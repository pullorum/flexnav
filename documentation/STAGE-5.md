# Stage 5 - Premium UI

## Added behavior

- Hover-expand mode for compact sidebars
- 180 ms width transitions
- Responsive low-height and narrow viewport rules
- Visible license status management without moving navigation content
- Compact mobile-style fallback for top and bottom bars
- Centralized edition feature checks in `featureEntitlements.ts`

## Feature model

The entitlement service is the only Stage 5 license-feature decision point:

- Free layouts and license status remain available.
- Trial, Professional, Enterprise, and Lifetime licenses unlock premium feature groups.
- Expired and invalid licenses fall back to free entitlements.

The UI must keep a limited but usable navigation experience after expiration or invalid activation.
