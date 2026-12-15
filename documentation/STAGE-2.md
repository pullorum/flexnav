# Stage 2 - Navigation Engine

Stage 2 provides the visual navigation shell and layout behavior.

## Supported behavior

- Navigation items bound through the `Navigation Items` field.
- Optional HTTPS navigation targets bound through `Navigation Target URLs`.
- Left, right, top, bottom, floating, and popup positioning.
- Expanded, collapsed, icon + text, and icon-only display modes.
- Local active-item highlighting.
- Keyboard focus and visible focus styling.

## Power BI navigation boundary

The Power BI Custom Visual SDK does not expose a host API for switching report pages or applying bookmarks. FlexNav does not simulate these operations.

Only explicitly supplied HTTP/HTTPS target URLs are opened through the official `IVisualHost.launchUrl` API. Report-page navigation and bookmark navigation require a future SDK-supported mechanism or a separate officially approved integration design.
