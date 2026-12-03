// © 2022 SolarWinds Worldwide, LLC. All rights reserved.
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
//  of this software and associated documentation files (the "Software"), to
//  deal in the Software without restriction, including without limitation the
//  rights to use, copy, modify, merge, publish, distribute, sublicense, and/or
//  sell copies of the Software, and to permit persons to whom the Software is
//  furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in
//  all copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
//  IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
//  FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
//  AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
//  LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
//  OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
//  THE SOFTWARE.

import { Locator } from "@playwright/test";

import { TabHeadingAtom } from "./tab-heading.atom";
import { Atom } from "../../atom";
import { expect } from "../../setup";

export class TabHeadingGroupAtom extends Atom {
    public static CSS_CLASS = "nui-tab-headings__holder";

    public async getTabs(): Promise<TabHeadingAtom[]> {
        const tabLocator = this.getLocator().locator(
            `.${TabHeadingAtom.CSS_CLASS}`
        );
        // `count()` does not retry, so wait for the tabs to be rendered first
        await tabLocator.first().waitFor({ state: "attached" });
        const count = await tabLocator.count();
        const tabs: TabHeadingAtom[] = [];
        for (let i = 0; i < count; i++) {
            tabs.push(new TabHeadingAtom(tabLocator.nth(i)));
        }
        return tabs;
    }

    public async getFirstTab(): Promise<TabHeadingAtom> {
        const firstLocator = this.getLocator()
            .locator(`.${TabHeadingAtom.CSS_CLASS}`)
            .first();
        await firstLocator.waitFor({ state: "attached" });
        return new TabHeadingAtom(firstLocator);
    }

    public async getLastTab(): Promise<TabHeadingAtom> {
        const lastLocator = this.getLocator()
            .locator(`.${TabHeadingAtom.CSS_CLASS}`)
            .last();
        await lastLocator.waitFor({ state: "attached" });
        return new TabHeadingAtom(lastLocator);
    }

    public async getTabByText(text: string): Promise<TabHeadingAtom> {
        const tabs = await this.getTabs();
        for (const tab of tabs) {
            const s = await tab.getText();
            if (s === text) {
                return tab;
            }
        }
        throw new Error(`No Tab Found by text ${JSON.stringify(text)}`);
    }

    public async clickCaretLeft(times: number = 1): Promise<void> {
        while (times > 0) {
            await this.getCaretLeft().click({ force: true });
            times--;
        }
    }

    public async clickCaretRight(times: number = 1): Promise<void> {
        while (times > 0) {
            await this.getCaretRight().click({ force: true });
            times--;
        }
    }

    /**
     * Assert both navigation carets are rendered. The carets are toggled by a
     * resize observer, so a retrying assertion is required.
     */
    public async toHaveCarets(): Promise<void> {
        await expect(this.getCaretLeft()).toBeVisible();
        await expect(this.getCaretRight()).toBeVisible();
    }

    public async toHaveTabInView(tab: TabHeadingAtom): Promise<void> {
        await expect
            .poll(async () =>
                tab.getLocator().evaluate(element => {
                    const viewport = element.closest(
                        ".nui-tab-headings__container"
                    )?.parentElement;
                    if (!viewport) {
                        throw new Error("Tab heading viewport is missing");
                    }
                    const tabRect = element.getBoundingClientRect();
                    const viewportRect = viewport.getBoundingClientRect();
                    return (
                        tabRect.left >= viewportRect.left - 1 &&
                        tabRect.right <= viewportRect.right + 1
                    );
                })
            )
            .toBe(true);
    }

    /** Assert no navigation carets are rendered. */
    public async toNotHaveCarets(): Promise<void> {
        await expect(this.getLocator()).toBeVisible();
        await expect(this.getCaretLeft()).toHaveCount(0);
        await expect(this.getCaretRight()).toHaveCount(0);
    }

    public async getNumberOfTabs(): Promise<number> {
        const tabLocator = this.getTabsLocator();
        await tabLocator.first().waitFor({ state: "visible" });
        return tabLocator.count();
    }

    public async getActiveTab(): Promise<TabHeadingAtom> {
        const tabs = await this.getTabs();
        for (const tab of tabs) {
            if (await tab.isActive()) {
                return tab;
            }
        }
        throw new Error("No Active Tab Found");
    }

    private getCaretLeft(): Locator {
        return this.getLocator().locator(".btn-caret-left");
    }

    private getCaretRight(): Locator {
        return this.getLocator().locator(".btn-caret-right");
    }

    private getTabsLocator(): Locator {
        return this.getLocator().locator(`.${TabHeadingAtom.CSS_CLASS}`);
    }
}
