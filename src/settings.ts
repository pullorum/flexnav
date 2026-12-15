/*
 *  Power BI Visualizations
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

import { formattingSettings } from "powerbi-visuals-utils-formattingmodel";

import FormattingSettingsCard = formattingSettings.SimpleCard;
import FormattingSettingsSlice = formattingSettings.Slice;
import FormattingSettingsModel = formattingSettings.Model;

/**
 * Data Point Formatting Card
 */
class GeneralCardSettings extends FormattingSettingsCard {
    title = new formattingSettings.TextInput({
        name: "title",
        displayName: "Navigation title",
        value: "FlexNav",
        placeholder: "Enter navigation title"
    });

    backgroundColor = new formattingSettings.ColorPicker({
        name: "backgroundColor",
        displayName: "Background color",
        value: { value: "#111827" }
    });

    width = new formattingSettings.NumUpDown({
        name: "width",
        displayName: "Sidebar width",
        value: 240
    });

    position = new formattingSettings.ItemDropdown({
        name: "position",
        displayName: "Position",
        items: [
            { displayName: "Left", value: "left" },
            { displayName: "Right", value: "right" },
            { displayName: "Top", value: "top" },
            { displayName: "Bottom", value: "bottom" },
            { displayName: "Floating", value: "floating" },
            { displayName: "Popup", value: "popup" }
        ],
        value: { displayName: "Left", value: "left" }
    });

    displayMode = new formattingSettings.ItemDropdown({
        name: "displayMode",
        displayName: "Display mode",
        items: [
            { displayName: "Expanded", value: "expanded" },
            { displayName: "Collapsed", value: "collapsed" },
            { displayName: "Icon + text", value: "iconText" },
            { displayName: "Icon only", value: "iconOnly" },
            { displayName: "Hover expandable", value: "hoverExpandable" }
        ],
        value: { displayName: "Expanded", value: "expanded" }
    });

    name: string = "general";
    displayName: string = "General";
    slices: Array<FormattingSettingsSlice> = [
        this.title,
        this.backgroundColor,
        this.width,
        this.position,
        this.displayMode
    ];
}

class ThemeCardSettings extends FormattingSettingsCard {
    textColor = new formattingSettings.ColorPicker({
        name: "textColor",
        displayName: "Text color",
        value: { value: "#F9FAFB" }
    });
    activeColor = new formattingSettings.ColorPicker({
        name: "activeColor",
        displayName: "Active item",
        value: { value: "#2563EB" }
    });
    hoverColor = new formattingSettings.ColorPicker({
        name: "hoverColor",
        displayName: "Hover color",
        value: { value: "#334155" }
    });
    iconColor = new formattingSettings.ColorPicker({
        name: "iconColor",
        displayName: "Icon color",
        value: { value: "#FFFFFF" }
    });
    borderColor = new formattingSettings.ColorPicker({
        name: "borderColor",
        displayName: "Border color",
        value: { value: "#334155" }
    });
    borderRadius = new formattingSettings.NumUpDown({
        name: "borderRadius",
        displayName: "Border radius",
        value: 12
    });
    opacity = new formattingSettings.Slider({
        name: "opacity",
        displayName: "Transparency",
        value: 100
    });
    padding = new formattingSettings.NumUpDown({
        name: "padding",
        displayName: "Padding",
        value: 16
    });

    name: string = "theme";
    displayName: string = "Theme";
    slices: Array<FormattingSettingsSlice> = [
        this.textColor,
        this.activeColor,
        this.hoverColor,
        this.iconColor,
        this.borderColor,
        this.borderRadius,
        this.opacity,
        this.padding
    ];
}

class TypographyCardSettings extends FormattingSettingsCard {
    fontControl = new formattingSettings.FontControl({
        name: "typography",
        displayName: "Typography",
        fontFamily: new formattingSettings.FontPicker({
            name: "fontFamily",
            displayName: "Font family",
            value: "Segoe UI"
        }),
        fontSize: new formattingSettings.NumUpDown({
            name: "fontSize",
            displayName: "Font size",
            value: 13
        }),
        bold: new formattingSettings.ToggleSwitch({
            name: "bold",
            displayName: "Bold",
            value: false
        })
    });
    letterSpacing = new formattingSettings.NumUpDown({
        name: "letterSpacing",
        displayName: "Letter spacing",
        value: 0
    });
    textAlignment = new formattingSettings.ItemDropdown({
        name: "textAlignment",
        displayName: "Text alignment",
        items: [
            { displayName: "Left", value: "left" },
            { displayName: "Center", value: "center" },
            { displayName: "Right", value: "right" }
        ],
        value: { displayName: "Left", value: "left" }
    });

    name: string = "typography";
    displayName: string = "Typography";
    slices: Array<FormattingSettingsSlice> = [
        this.fontControl,
        this.letterSpacing,
        this.textAlignment
    ];
}

class IconsCardSettings extends FormattingSettingsCard {
    iconStyle = new formattingSettings.ItemDropdown({
        name: "iconStyle",
        displayName: "Icon style",
        items: [
            { displayName: "Number", value: "number" },
            { displayName: "Dot", value: "dot" },
            { displayName: "Chevron", value: "chevron" }
        ],
        value: { displayName: "Number", value: "number" }
    });
    iconSize = new formattingSettings.NumUpDown({
        name: "iconSize",
        displayName: "Icon size",
        value: 26
    });

    name: string = "icons";
    displayName: string = "Icons";
    slices: Array<FormattingSettingsSlice> = [this.iconStyle, this.iconSize];
}

class ShapeCardSettings extends FormattingSettingsCard {
    shadow = new formattingSettings.ToggleSwitch({
        name: "shadow",
        displayName: "Shadow",
        value: true
    });
    borderWidth = new formattingSettings.NumUpDown({
        name: "borderWidth",
        displayName: "Border width",
        value: 1
    });

    name: string = "shape";
    displayName: string = "Shape";
    slices: Array<FormattingSettingsSlice> = [this.shadow, this.borderWidth];
}

class LicenseCardSettings extends FormattingSettingsCard {
    licenseText = new formattingSettings.TextArea({
        name: "licenseText",
        displayName: "License key",
        value: "",
        placeholder: "Paste a FlexNav license key"
    });

    name: string = "license";
    displayName: string = "License";
    slices: Array<FormattingSettingsSlice> = [this.licenseText];
}

export class NavigationActionCardSettings extends FormattingSettingsCard {
    action = new formattingSettings.ItemDropdown({
        name: "action",
        displayName: "Eylem",
        items: [
            { displayName: "Yok", value: "none" },
            { displayName: "Sayfa", value: "page" },
            { displayName: "Yer İşareti", value: "bookmark" },
            { displayName: "Web URL", value: "url" },
            { displayName: "Geri", value: "back" }
        ],
        value: { displayName: "Yok", value: "none" }
    });

    target = new formattingSettings.TextInput({
        name: "target",
        displayName: "Hedef",
        value: "",
        placeholder: "Sayfa, yer işareti veya Web URL"
    });
    targetSelection = new formattingSettings.ItemDropdown({
        name: "targetSelection",
        displayName: "Hedef seçimi",
        items: [],
        value: { displayName: "Seçiniz", value: "" }
    });

    constructor(
        displayName: string,
        selector: powerbi.data.Selector,
        actionValue: string,
        targetValue: string,
        availableTargets: string[]
    ) {
        super();
        this.name = "navigationAction";
        this.displayName = displayName;

        this.action.selector = selector;
        this.action.altConstantSelector = selector;
        this.action.instanceKind = powerbi.VisualEnumerationInstanceKinds.ConstantOrRule;
        this.action.value = this.action.items.find(item => item.value === actionValue) ||
            { displayName: "Yok", value: "none" };

        this.target.selector = selector;
        this.target.altConstantSelector = selector;
        this.target.instanceKind = powerbi.VisualEnumerationInstanceKinds.ConstantOrRule;
        this.target.value = targetValue;
        this.targetSelection.items = availableTargets.map(target => ({
            displayName: target,
            value: target
        }));
        if (targetValue) {
            this.targetSelection.value = this.targetSelection.items.find(item => item.value === targetValue) ||
                { displayName: targetValue, value: targetValue };
        }
        this.targetSelection.selector = selector;
        this.targetSelection.altConstantSelector = selector;
        this.targetSelection.instanceKind = powerbi.VisualEnumerationInstanceKinds.ConstantOrRule;
        this.slices = [this.action, this.targetSelection, this.target];
    }

    onPreProcess(): void {
        const actionValue = String(this.action.value?.value || "none");
        const showsSelection = actionValue === "page" || actionValue === "bookmark";
        const showsUrl = actionValue === "url";
        this.targetSelection.visible = showsSelection;
        this.target.visible = showsUrl;
    }
}

/**
* visual settings model class
*
*/
export class VisualFormattingSettingsModel extends FormattingSettingsModel {
    // Create formatting settings model formatting cards
    generalCard = new GeneralCardSettings();
    themeCard = new ThemeCardSettings();
    typographyCard = new TypographyCardSettings();
    iconsCard = new IconsCardSettings();
    shapeCard = new ShapeCardSettings();
    licenseCard = new LicenseCardSettings();

    cards: formattingSettings.Cards[] = [
        this.generalCard,
        this.themeCard,
        this.typographyCard,
        this.iconsCard,
        this.shapeCard,
        this.licenseCard
    ];

    addNavigationActionCards(
        categoryColumn: powerbi.DataViewCategoryColumn,
        host: powerbi.extensibility.visual.IVisualHost,
        availableTargets: string[]
    ): void {
        const baseCards = this.cards.filter(card => card.name !== "navigationAction");
        const actionCards = (categoryColumn.values || []).map((value, index) => {
            const categoryObjects = categoryColumn.objects?.[index];
            const actionObject = categoryObjects?.navigationAction as powerbi.DataViewObject | undefined;
            const actionValue = typeof actionObject?.action === "string"
                ? actionObject.action
                : "none";
            const targetValue = typeof actionObject?.target === "string"
                ? actionObject.target
                : "";
            const selectionValue = typeof actionObject?.targetSelection === "string"
                ? actionObject.targetSelection
                : targetValue;
            const selectionId = host.createSelectionIdBuilder()
                .withCategory(categoryColumn, index)
                .createSelectionId();

            return new NavigationActionCardSettings(
                String(value),
                selectionId.getSelector(),
                actionValue,
                selectionValue || targetValue,
                availableTargets
            );
        });

        this.cards = [...baseCards, ...actionCards];
    }
}
