import { Locator } from "playwright-core";

import { Atom, IAtomClass } from "../../atom";
import { expect, Helpers } from "../../setup";
import { ButtonAtom } from "../button/button.atom";
import { CheckboxAtom } from "../checkbox/checkbox.atom";
import { MenuPopupAtom } from "../menu-popup/menu-popup.atom";
import { PopupAtom } from "../popup/popup.atom";

export enum SelectionType {
    All = "Select all items on this page",
    UnselectAll = "Unselect all items on this page",
    None = "Unselect all items",
    AllPages = "Select all items on all pages",
}

export class SelectorAtom extends Atom {
    public static CSS_CLASS = "nui-selector";

    public static findIn<T extends Atom>(
        atomClass: IAtomClass<T>,
        parentLocator: Locator,
        root = true
    ): T {
        return Atom.findIn(atomClass, parentLocator, root);
    }

    public get getPopupAtom(): PopupAtom {
        return Atom.findIn<PopupAtom>(PopupAtom, this.getLocator());
    }

    public async select(selectionType: SelectionType): Promise<void> {
        await this.selectItem(this.itemByText(selectionType));
    }

    public async selectAppendedToBodyItem(
        selectionType: SelectionType
    ): Promise<void> {
        await this.selectItem(this.appendedToBodyItemByText(selectionType));
    }

    public get getCheckbox(): CheckboxAtom {
        return Atom.findIn<CheckboxAtom>(CheckboxAtom, this.getLocator());
    }

    public get getSelectorButton(): ButtonAtom {
        const buttonContainer = super
            .getLocator()
            .locator(".nui-selector__checkbox-button");
        return Atom.findIn<ButtonAtom>(ButtonAtom, buttonContainer, true);
    }

    public itemByText(title: string): Locator {
        return Atom.findIn<MenuPopupAtom>(
            MenuPopupAtom,
            this.getLocator()
        ).itemByText(title);
    }

    public appendedToBodyItemByText(title: string): Locator {
        return Atom.findIn<MenuPopupAtom>(
            MenuPopupAtom,
            Helpers.page.locator("body .nui-overlay")
        ).itemByText(title);
    }

    private get getToggle(): Locator {
        return this.getLocator().locator(".nui-selector__toggle");
    }

    private async selectItem(item: Locator): Promise<void> {
        const toggle = this.getToggle;
        if ((await toggle.getAttribute("aria-expanded")) !== "true") {
            await toggle.click();
        }
        await expect(toggle).toHaveAttribute("aria-expanded", "true");
        // Click inside the item's padding; the default point can hit the menu wrapper.
        await item.click({ position: { x: 8, y: 8 } });
        await expect(toggle).toHaveAttribute("aria-expanded", "false");
    }
}
