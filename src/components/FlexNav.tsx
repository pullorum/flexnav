import * as React from "react";
import { LicenseEvaluation } from "../licensing/licenseTypes";
import { getNavigationItemLimit } from "../licensing/featureEntitlements";
import { NavigationTarget } from "../navigation/navigationTargets";

export interface FlexNavProps {
    title: string;
    backgroundColor: string;
    width: number;
    position: "left" | "right" | "top" | "bottom" | "floating" | "popup";
    displayMode: "expanded" | "collapsed" | "iconText" | "iconOnly" | "hoverExpandable";
    items: NavigationTarget[];
    onNavigate: (target: NavigationTarget) => void;
    theme: {
        textColor: string;
        activeColor: string;
        hoverColor: string;
        iconColor: string;
        borderColor: string;
        borderRadius: number;
        opacity: number;
        padding: number;
    };
    typography: {
        fontFamily: string;
        fontSize: number;
        bold: boolean;
        letterSpacing: number;
        textAlignment: "left" | "center" | "right";
    };
    icons: {
        iconStyle: "number" | "dot" | "chevron";
        iconSize: number;
    };
    shape: {
        shadow: boolean;
        borderWidth: number;
    };
    license: LicenseEvaluation;
    onLicenseText: (text: string) => void;
}

export const FlexNav: React.FC<FlexNavProps> = ({
    title,
    backgroundColor,
    width,
    position,
    displayMode,
    items,
    onNavigate,
    theme,
    typography,
    icons,
    shape,
    license,
    onLicenseText
}) => {
    const [activeIndex, setActiveIndex] = React.useState<number>(0);
    const [popupOpen, setPopupOpen] = React.useState<boolean>(false);
    const [licenseOpen, setLicenseOpen] = React.useState<boolean>(false);
    const [licenseInput, setLicenseInput] = React.useState<string>("");
    const [hoverExpanded, setHoverExpanded] = React.useState<boolean>(false);
    const navigationItemLimit = getNavigationItemLimit(license);

    React.useEffect(() => {
        if (license.status === "active" || license.status === "trial") {
            setLicenseOpen(false);
            setLicenseInput("");
        }
    }, [license.status]);

    React.useEffect(() => {
        if (navigationItemLimit !== null && activeIndex >= navigationItemLimit) {
            setActiveIndex(0);
        }
    }, [activeIndex, navigationItemLimit]);

    const statusLabel = {
        active: "Active",
        trial: "Trial",
        expired: "Expired",
        invalid: "Invalid",
        not_activated: "Not Activated"
    }[license.status];

    const handleLicenseFile = async (event: React.ChangeEvent<HTMLInputElement>): Promise<void> => {
        const file = event.target.files?.[0];
        if (!file) return;
        const text = await file.text();
        setLicenseInput(text);
        onLicenseText(text);
    };

    const handleSelect = (index: number, target: NavigationTarget): void => {
        setActiveIndex(index);
        onNavigate(target);
        if (position === "popup") {
            setPopupOpen(false);
        }
    };

    const compact = displayMode === "collapsed" || displayMode === "iconOnly" ||
        (displayMode === "hoverExpandable" && !hoverExpanded);
    const showText = displayMode !== "iconOnly" && !compact;
    const shellWidth = compact ? 72 : Math.max(160, Math.min(width, 640));

    return (
        <div
            className={`flexnav-root flexnav-position-${position}`}
            style={{
                padding: `${theme.padding}px`,
                fontFamily: typography.fontFamily,
                color: theme.textColor,
                textAlign: typography.textAlignment,
                "--flexnav-hover": theme.hoverColor,
                "--flexnav-active": theme.activeColor
            } as React.CSSProperties}
        >
            {licenseOpen && (
                <aside className="flexnav-license-panel" aria-label="License management">
                    <div className="flexnav-license-heading">
                        <strong>FlexNav Licensing</strong>
                        <button
                            type="button"
                            aria-label="Close license panel"
                            onClick={() => setLicenseOpen(false)}
                        >
                            ×
                        </button>
                    </div>
                    <dl>
                        <div><dt>Status</dt><dd>{statusLabel}</dd></div>
                        <div><dt>Edition</dt><dd>{license.payload?.edition || "-"}</dd></div>
                        <div><dt>Customer</dt><dd>{license.payload?.customerName || "-"}</dd></div>
                        <div><dt>License number</dt><dd>{license.payload?.licenseNumber || "-"}</dd></div>
                        <div><dt>Expiration</dt><dd>{license.payload?.expiresAt || "Lifetime"}</dd></div>
                        {license.status === "trial" && (
                            <div><dt>Remaining trial days</dt><dd>{license.remainingTrialDays}</dd></div>
                        )}
                    </dl>
                    {(license.status === "not_activated" ||
                        license.status === "invalid" ||
                        license.status === "expired") && (
                        <>
                            <textarea
                                aria-label="License key"
                                value={licenseInput}
                                onChange={event => setLicenseInput(event.target.value)}
                                placeholder="Paste license key"
                            />
                            <div className="flexnav-license-actions">
                                <button type="button" onClick={() => onLicenseText(licenseInput)}>Activate key</button>
                                <label>
                                    Import .license
                                    <input type="file" accept=".license,.json" onChange={handleLicenseFile} />
                                </label>
                            </div>
                        </>
                    )}
                    <p>{license.message}</p>
                </aside>
            )}
            {position === "popup" && (
                <button
                    type="button"
                    className="flexnav-popup-button"
                    aria-expanded={popupOpen}
                    onClick={() => setPopupOpen((open) => !open)}
                >
                    <span aria-hidden="true">F</span>
                    {showText && <span>{title || "FlexNav"}</span>}
                </button>
            )}
            <section
                className={`flexnav-shell flexnav-mode-${displayMode}${compact ? " flexnav-compact" : ""}${position === "popup" && !popupOpen ? " flexnav-popup-hidden" : ""}`}
                onMouseEnter={() => displayMode === "hoverExpandable" && setHoverExpanded(true)}
                onMouseLeave={() => displayMode === "hoverExpandable" && setHoverExpanded(false)}
                style={{
                    width: position === "top" || position === "bottom" ? "100%" : `${shellWidth}px`,
                    backgroundColor,
                    borderRadius: `${theme.borderRadius}px`,
                    borderWidth: `${shape.borderWidth}px`,
                    borderColor: theme.borderColor,
                    opacity: Math.max(0.1, Math.min(theme.opacity, 100)) / 100,
                    boxShadow: shape.shadow ? "0 12px 32px rgba(15, 23, 42, 0.18)" : "none"
                }}
            >
                <header className="flexnav-header">
                    <div className="flexnav-mark" aria-hidden="true">FN</div>
                    {showText && <h1 className="flexnav-title">{title || "FlexNav"}</h1>}
                    <button
                        type="button"
                        className="flexnav-menu-button"
                        aria-label="Open FlexNav menu"
                        aria-expanded={licenseOpen}
                        onClick={() => setLicenseOpen(open => !open)}
                        title="Menu"
                    >
                        <span aria-hidden="true">•••</span>
                    </button>
                </header>
                <nav className="flexnav-items" aria-label={title || "FlexNav"}>
                    {items.length === 0 ? (
                        <div className="flexnav-empty">
                            <strong>No navigation items</strong>
                            <span>Bind Navigation Items in the Fields pane.</span>
                        </div>
                    ) : items.map((item, index) => {
                        const navigationDisabled =
                            navigationItemLimit !== null && index >= navigationItemLimit;
                        const itemIsActive = activeIndex === index && !navigationDisabled;
                        return (
                        <button
                            type="button"
                            key={`${item.label}-${index}`}
                            className={`flexnav-item${itemIsActive ? " flexnav-item-active" : ""}${navigationDisabled ? " flexnav-item-disabled" : ""}`}
                            style={{
                                color: theme.textColor,
                                fontSize: `${typography.fontSize}px`,
                                fontWeight: typography.bold ? 700 : 400,
                                letterSpacing: `${typography.letterSpacing}px`,
                                textAlign: typography.textAlignment,
                                background: itemIsActive ? theme.activeColor : undefined
                            }}
                            title={item.label}
                            aria-current={itemIsActive ? "page" : undefined}
                            disabled={navigationDisabled}
                            onClick={() => handleSelect(index, item)}
                        >
                            <span
                                className="flexnav-item-icon"
                                aria-hidden="true"
                                style={{
                                    color: theme.iconColor,
                                    width: `${icons.iconSize}px`,
                                    height: `${icons.iconSize}px`,
                                    flexBasis: `${icons.iconSize}px`
                                }}
                            >
                                {icons.iconStyle === "dot" ? "" : icons.iconStyle === "chevron" ? "›" : index + 1}
                            </span>
                            {showText && <span className="flexnav-item-label">{item.label}</span>}
                        </button>
                        );
                    })}
                </nav>
            </section>
        </div>
    );
};
