/*
*  Power BI Visual CLI
*
*  Copyright (c) Microsoft Corporation
*  All rights reserved.
*  MIT License
*
*  Permission is hereby granted, free of charge, to any person obtaining a copy
*  of this software and associated documentation files (the ""Software""), to deal
*  in the Software without restriction, including without limitation the rights
*  to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
*  copies of the Software, and to permit persons to whom the Software is
*  furnished to do so, subject to the following conditions:
*
*  The above copyright notice and this permission notice shall be included in
*  all copies or substantial portions of the Software.
*
*  THE SOFTWARE IS PROVIDED *AS IS*, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
*  IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
*  FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
*  AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
*  LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
*  OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
*  THE SOFTWARE.
*/
"use strict";

import powerbi from "powerbi-visuals-api";
import { FormattingSettingsService } from "powerbi-visuals-utils-formattingmodel";
import * as React from "react";
import { createRoot, Root } from "react-dom/client";
import "./../style/visual.less";

import VisualConstructorOptions = powerbi.extensibility.visual.VisualConstructorOptions;
import VisualUpdateOptions = powerbi.extensibility.visual.VisualUpdateOptions;
import IVisual = powerbi.extensibility.visual.IVisual;
import IVisualEventService = powerbi.extensibility.IVisualEventService;

import { VisualFormattingSettingsModel } from "./settings";
import { FlexNav } from "./components/FlexNav";
import { verifyLicense } from "./licensing/licenseVerifier";
import { LicenseEvaluation } from "./licensing/licenseTypes";
import {
    NavigationTarget,
    normalizeNavigationTargetType,
    resolveNavigationTarget
} from "./navigation/navigationTargets";

export class Visual implements IVisual {
    private events: IVisualEventService;
    private target: HTMLElement;
    private formattingSettings: VisualFormattingSettingsModel;
    private formattingSettingsService: FormattingSettingsService;
    private reactRoot: Root;
    private host: powerbi.extensibility.visual.IVisualHost;
    private licenseText: string = "";
    private licenseEvaluation: LicenseEvaluation = {
        status: "not_activated",
        remainingTrialDays: 0,
        message: "No license has been activated."
    };

    constructor(options: VisualConstructorOptions) {
        this.events = options.host.eventService;
        this.host = options.host;
        this.formattingSettingsService = new FormattingSettingsService();
        this.target = options.element;
        this.reactRoot = createRoot(this.target);
    }

    public update(options: VisualUpdateOptions) {
        this.events.renderingStarted(options);

        try {
            this.formattingSettings = this.formattingSettingsService.populateFormattingSettingsModel(
                VisualFormattingSettingsModel,
                options.dataViews && options.dataViews[0]
            );

            const title = this.formattingSettings.generalCard.title.value;
            const backgroundColor = this.formattingSettings.generalCard.backgroundColor.value?.value || "#111827";
            const width = this.formattingSettings.generalCard.width.value;
            const position = (this.formattingSettings.generalCard.position.value as powerbi.IEnumMember)?.value as
                "left" | "right" | "top" | "bottom" | "floating" | "popup";
            const displayMode = (this.formattingSettings.generalCard.displayMode.value as powerbi.IEnumMember)?.value as
                "expanded" | "collapsed" | "iconText" | "iconOnly" | "hoverExpandable";

            const categories = options.dataViews?.[0]?.categorical?.categories?.[0];
            if (categories) {
                const actionTargetColumns = options.dataViews?.[0]?.categorical?.values || [];
                const availableTargets = Array.from(new Set([
                    ...(categories.values || []).map(value => String(value)),
                    ...actionTargetColumns
                        .filter(column =>
                            column.source?.roles?.navPage ||
                            column.source?.roles?.navBookmark
                        )
                        .flatMap(column => column.values.map(value => String(value)))
                ])).filter(value => value.length > 0);
                this.formattingSettings.addNavigationActionCards(categories, this.host, availableTargets);
            }
            const enumValue = (value: powerbi.IEnumMember | undefined, fallback: string): string =>
                value?.value != null ? String(value.value) : fallback;

            const theme = {
                textColor: this.formattingSettings.themeCard.textColor.value?.value || "#F9FAFB",
                activeColor: this.formattingSettings.themeCard.activeColor.value?.value || "#2563EB",
                hoverColor: this.formattingSettings.themeCard.hoverColor.value?.value || "#334155",
                iconColor: this.formattingSettings.themeCard.iconColor.value?.value || "#FFFFFF",
                borderColor: this.formattingSettings.themeCard.borderColor.value?.value || "#334155",
                borderRadius: this.formattingSettings.themeCard.borderRadius.value,
                opacity: this.formattingSettings.themeCard.opacity.value,
                padding: this.formattingSettings.themeCard.padding.value
            };

            const typography = {
                fontFamily: this.formattingSettings.typographyCard.fontControl.fontFamily.value || "Segoe UI",
                fontSize: this.formattingSettings.typographyCard.fontControl.fontSize.value,
                bold: this.formattingSettings.typographyCard.fontControl.bold?.value || false,
                letterSpacing: this.formattingSettings.typographyCard.letterSpacing.value,
                textAlignment: enumValue(
                    this.formattingSettings.typographyCard.textAlignment.value as powerbi.IEnumMember,
                    "left"
                ) as "left" | "center" | "right"
            };

            const icons = {
                iconStyle: enumValue(
                    this.formattingSettings.iconsCard.iconStyle.value as powerbi.IEnumMember,
                    "number"
                ) as "number" | "dot" | "chevron",
                iconSize: this.formattingSettings.iconsCard.iconSize.value
            };

            const shape = {
                shadow: this.formattingSettings.shapeCard.shadow.value,
                borderWidth: this.formattingSettings.shapeCard.borderWidth.value
            };

            const activateLicense = (text: string): void => {
                this.licenseText = text;
                verifyLicense(text).then(evaluation => {
                    this.licenseEvaluation = evaluation;
                    this.host.persistProperties({
                        replace: [
                            {
                                objectName: "license",
                                properties: {
                                    licenseText: text
                                },
                                selector: null
                            }
                        ]
                    });
                    this.render(options);
                }).catch(() => {
                    this.licenseEvaluation = {
                        status: "invalid",
                        remainingTrialDays: 0,
                        message: "The license could not be verified."
                    };
                    this.render(options);
                });
            };

            this.licenseText = this.formattingSettings.licenseCard.licenseText.value || this.licenseText;
            if (this.licenseText && this.licenseEvaluation.status === "not_activated") {
                void verifyLicense(this.licenseText).then(evaluation => {
                    this.licenseEvaluation = evaluation;
                    this.render(options);
                });
            }

            this.render(options, activateLicense);

            this.events.renderingFinished(options);
        }
        catch (error) {
            console.log('Error in update method', error);
            this.events.renderingFailed(options, String(error))
        }
    }

    private render(options: VisualUpdateOptions, activateLicense?: (text: string) => void): void {
        const title = this.formattingSettings.generalCard.title.value;
        const backgroundColor = this.formattingSettings.generalCard.backgroundColor.value?.value || "#111827";
        const width = this.formattingSettings.generalCard.width.value;
        const enumValue = (value: powerbi.IEnumMember | undefined, fallback: string): string =>
            value?.value != null ? String(value.value) : fallback;
        const position = enumValue(
            this.formattingSettings.generalCard.position.value as powerbi.IEnumMember,
            "left"
        ) as "left" | "right" | "top" | "bottom" | "floating" | "popup";
        const displayMode = enumValue(
            this.formattingSettings.generalCard.displayMode.value as powerbi.IEnumMember,
            "expanded"
        ) as "expanded" | "collapsed" | "iconText" | "iconOnly" | "hoverExpandable";
        const categories = options.dataViews?.[0]?.categorical?.categories?.[0];
        const valueColumns = options.dataViews?.[0]?.categorical?.values;
        const valuesByRole = (roleName: string): powerbi.PrimitiveValue[] | undefined =>
            valueColumns?.find(column => column.source?.roles?.[roleName])?.values;
        const urlValues = valuesByRole("navTarget");
        const targetTypeValues = valuesByRole("navTargetType");
        const pageValues = valuesByRole("navPage");
        const bookmarkValues = valuesByRole("navBookmark");
        const items: NavigationTarget[] = (categories?.values || []).map((categoryValue, index) => {
            const actionObject = categories.objects?.[index]?.navigationAction as powerbi.DataViewObject | undefined;
            const actionValue = typeof actionObject?.action === "string"
                ? actionObject.action
                : targetTypeValues?.[index] != null
                    ? String(targetTypeValues[index])
                    : "none";
            const textTarget = typeof actionObject?.target === "string"
                ? actionObject.target
                : undefined;
            const selectionTarget = typeof actionObject?.targetSelection === "string"
                ? actionObject.targetSelection
                : undefined;
            const targetValue = selectionTarget || textTarget;

            return {
                label: String(categoryValue),
                targetType: normalizeNavigationTargetType(actionValue),
                url: targetValue || (urlValues?.[index] != null ? String(urlValues[index]) : undefined),
                page: targetValue || (pageValues?.[index] != null ? String(pageValues[index]) : undefined),
                bookmark: targetValue || (bookmarkValues?.[index] != null ? String(bookmarkValues[index]) : undefined)
            };
        });

        const theme = {
            textColor: this.formattingSettings.themeCard.textColor.value?.value || "#F9FAFB",
            activeColor: this.formattingSettings.themeCard.activeColor.value?.value || "#2563EB",
            hoverColor: this.formattingSettings.themeCard.hoverColor.value?.value || "#334155",
            iconColor: this.formattingSettings.themeCard.iconColor.value?.value || "#FFFFFF",
            borderColor: this.formattingSettings.themeCard.borderColor.value?.value || "#334155",
            borderRadius: this.formattingSettings.themeCard.borderRadius.value,
            opacity: this.formattingSettings.themeCard.opacity.value,
            padding: this.formattingSettings.themeCard.padding.value
        };
        const typography = {
            fontFamily: this.formattingSettings.typographyCard.fontControl.fontFamily.value || "Segoe UI",
            fontSize: this.formattingSettings.typographyCard.fontControl.fontSize.value,
            bold: this.formattingSettings.typographyCard.fontControl.bold?.value || false,
            letterSpacing: this.formattingSettings.typographyCard.letterSpacing.value,
            textAlignment: enumValue(
                this.formattingSettings.typographyCard.textAlignment.value as powerbi.IEnumMember,
                "left"
            ) as "left" | "center" | "right"
        };
        const icons = {
            iconStyle: enumValue(
                this.formattingSettings.iconsCard.iconStyle.value as powerbi.IEnumMember,
                "number"
            ) as "number" | "dot" | "chevron",
            iconSize: this.formattingSettings.iconsCard.iconSize.value
        };
        const shape = {
            shadow: this.formattingSettings.shapeCard.shadow.value,
            borderWidth: this.formattingSettings.shapeCard.borderWidth.value
        };

        this.reactRoot.render(React.createElement(FlexNav, {
            title,
            backgroundColor,
            width,
            position,
            displayMode,
            items,
            theme,
            typography,
            icons,
            shape,
            license: this.licenseEvaluation,
            onLicenseText: activateLicense || (() => undefined),
            onNavigate: (target: NavigationTarget) => {
                if (target.targetType === "back") {
                    window.history.back();
                    return;
                }
                const resolvedUrl = resolveNavigationTarget(target, window.location.href);
                if (resolvedUrl) {
                    this.host.launchUrl(resolvedUrl);
                }
            }
        }));
    }

    /**
     * Returns properties pane formatting model content hierarchies, properties and latest formatting values, Then populate properties pane.
     * This method is called once every time we open properties pane or when the user edit any format property. 
     */
    public getFormattingModel(): powerbi.visuals.FormattingModel {
        return this.formattingSettingsService.buildFormattingModel(this.formattingSettings);
    }
}