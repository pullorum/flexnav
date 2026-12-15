# Stage 1 - Project Foundation

## Architecture

FlexNav uses a modular TypeScript and React architecture inside the Power BI Custom Visual SDK:

- `src/visual.ts` - Power BI SDK lifecycle and host integration.
- `src/components/` - React UI components.
- `src/settings.ts` - Formatting pane model.
- `style/` - Visual styles.
- `src/navigation/`, `src/themes/`, `src/icons/`, `src/licensing/`, `src/services/`, `src/models/`, and `src/utils/` - reserved for later stages.
- `license-generator/` - owner-only Windows license utility.
- `documentation/` - implementation and distribution documentation.

## Free Tools

- Node.js 20 LTS or newer
- npm
- Power BI Custom Visual Tools
- TypeScript
- React
- Power BI Desktop

## Installation

```powershell
npm install -g powerbi-visuals-tools
cd C:\PBIVisual\FlexNav
npm install
```

## Development

```powershell
npm run start
npm run lint
npm run package
```

`npm run start` starts the local visual server. Enable the Power BI developer visual certificate and developer visual mode before testing in Power BI Desktop or Power BI Service.
