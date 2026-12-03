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

import { TabHeadingGroupAtom } from "./tab-heading-group.atom";
import { TabHeadingAtom } from "./tab-heading.atom";
import { Atom } from "../../atom";
import { Animations, Helpers, expect, test } from "../../setup";

test.describe("USERCONTROL tab heading group", () => {
    let tabGroupHorizontal: TabHeadingGroupAtom;
    let tabGroupResponsive: TabHeadingGroupAtom;

    const tabContent = [
        "Tab with really long content",
        "Tab 2",
        "Tab 3",
        "Tab 4",
    ];

    test.beforeEach(async ({ page }) => {
        await Helpers.prepareBrowser("tabgroup/tabgroup-test", page);
        await Helpers.disableCSSAnimations(Animations.ALL);
        tabGroupHorizontal = Atom.findIn<TabHeadingGroupAtom>(
            TabHeadingGroupAtom,
            page.locator("#nui-demo-visual-tabgroup-horizontal")
        );
        tabGroupResponsive = Atom.findIn<TabHeadingGroupAtom>(
            TabHeadingGroupAtom,
            page.locator("#nui-demo-visual-tabgroup-responsive")
        );
    });

    const getFirstLast = async (
        group: TabHeadingGroupAtom
    ): Promise<[TabHeadingAtom, TabHeadingAtom]> =>
        Promise.all([group.getFirstTab(), group.getLastTab()]);

    test("should tab content be visible", async () => {
        const tabs = await tabGroupHorizontal.getTabs();

        for (let i = 0; i < tabs.length; i++) {
            await expect(tabs[i].getLocator()).toHaveText(tabContent[i]);
        }
    });

    test("should switch between tabs", async () => {
        const [firstTab, lastTab] = await getFirstLast(tabGroupHorizontal);
        await lastTab.click();
        await firstTab.toNotBeActive();
        await lastTab.toBeActive();
    });

    test("should not allow disabled tabs to get selected", async () => {
        const disabledTab = await tabGroupHorizontal.getTabByText("Tab 3");
        await disabledTab.getLocator().click({ force: true });
        await disabledTab.toNotBeActive();
    });

    test("should responsive tab group have navigation buttons", async () => {
        await tabGroupResponsive.toHaveCarets();
        await tabGroupHorizontal.toNotHaveCarets();
    });

    test("should keep scroll buttons keyboard reachable outside the tablist", async ({
        page,
    }) => {
        const tabs = await tabGroupResponsive.getTabs();
        const tabGroup = page.locator(
            "#nui-demo-visual-tabgroup-responsive nui-tab-heading-group"
        );
        const tabList = tabGroup.locator("[role='tablist']");
        const scrollLeft = tabGroup.getByRole("button", {
            name: "Scroll tabs left",
        });
        const scrollRight = tabGroup.getByRole("button", {
            name: "Scroll tabs right",
        });

        await tabGroupResponsive.toHaveCarets();
        await expect(tabList.locator("[role='button']")).toHaveCount(0);

        await tabs[0].getLocator().focus();
        await page.keyboard.press("Shift+Tab");
        await expect(scrollLeft).toBeFocused();
        await page.keyboard.press("Tab");
        await expect(tabs[0].getLocator()).toBeFocused();
        await page.keyboard.press("Tab");
        await expect(scrollRight).toBeFocused();

        const container = tabGroup.locator(".nui-tab-headings__container");
        await page.keyboard.press("Enter");
        await expect
            .poll(async () =>
                container.evaluate(element => element.style.marginLeft)
            )
            .not.toBe("0px");

        await scrollLeft.focus();
        await page.keyboard.press("Enter");
        await expect
            .poll(async () =>
                container.evaluate(element => element.style.marginLeft)
            )
            .toBe("0px");
    });

    test("should keep overflowing tabs visible during keyboard navigation", async ({
        page,
    }) => {
        const tabs = await tabGroupResponsive.getTabs();
        await tabs[0].getLocator().focus();
        const scrollY = await page.evaluate(() => window.scrollY);

        for (let index = 1; index < tabs.length; index++) {
            await page.keyboard.press("ArrowRight");
            await expect(tabs[index].getLocator()).toBeFocused();
            await tabGroupResponsive.toHaveTabInView(tabs[index]);
        }

        const lastTab = tabs[tabs.length - 1];
        await expect(tabs[0].getLocator()).toHaveAttribute(
            "aria-selected",
            "true"
        );
        await expect(lastTab.getLocator()).toHaveAttribute(
            "aria-selected",
            "false"
        );
        await page.keyboard.press("Home");
        await expect(tabs[0].getLocator()).toBeFocused();
        await tabGroupResponsive.toHaveTabInView(tabs[0]);
        await page.keyboard.press("End");
        await expect(lastTab.getLocator()).toBeFocused();
        await tabGroupResponsive.toHaveTabInView(lastTab);
        await page.keyboard.press("Enter");
        await lastTab.toBeActive();
        expect(await page.evaluate(() => window.scrollY)).toBe(scrollY);
    });

    test("should navigate through responsive tabs", async () => {
        const [firstTab, lastTab] = await getFirstLast(tabGroupResponsive);
        await firstTab.toBeVisible();
        await tabGroupResponsive.clickCaretRight(10);
        // await firstTab.toBeHidden();
        await expect(firstTab.getLocator()).not.toBeInViewport();

        await lastTab.toBeVisible();
    });

    test("should the last item in responsive tabs be clickable", async () => {
        await tabGroupResponsive.clickCaretRight(10);
        const lastTab = await tabGroupResponsive.getLastTab();
        await lastTab.click();
        await lastTab.toBeActive();
    });

    test("should activate a focused tab with Enter and Space", async ({
        page,
    }) => {
        await Helpers.prepareBrowser("tabgroup", page);

        const tabs = page.locator(
            "nui-tab-heading-group-dynamic-example [role='tab']"
        );

        await tabs.nth(1).focus();
        await page.keyboard.press("Enter");
        await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
        await expect(tabs.nth(0)).toHaveAttribute("aria-selected", "false");

        await tabs.nth(0).focus();
        await page.keyboard.press("Space");
        await expect(tabs.nth(0)).toHaveAttribute("aria-selected", "true");
        await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "false");
    });

    test("should use roving tabindex for keyboard navigation", async ({
        page,
    }) => {
        await Helpers.prepareBrowser("tabgroup", page);

        const tabs = page.locator(
            "nui-tab-heading-group-dynamic-example [role='tab']"
        );
        const panel = page.locator(
            "nui-tab-heading-group-dynamic-example [role='tabpanel']:not([hidden])"
        );

        await expect(tabs.nth(0)).toHaveAttribute("tabindex", "0");
        await expect(tabs.nth(1)).toHaveAttribute("tabindex", "-1");

        // Forward arrow navigation
        await tabs.nth(0).focus();
        await page.keyboard.press("ArrowRight");
        await expect(tabs.nth(1)).toBeFocused();
        await expect(tabs.nth(0)).toHaveAttribute("aria-selected", "true");
        await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "false");

        // Wrap around from last to first
        await page.keyboard.press("ArrowRight");
        await expect(tabs.nth(0)).toBeFocused();
        await expect(tabs.nth(0)).toHaveAttribute("tabindex", "0");
        await expect(tabs.nth(1)).toHaveAttribute("tabindex", "-1");

        // Wrap around from first to last with ArrowLeft
        await page.keyboard.press("ArrowLeft");
        await expect(tabs.nth(1)).toBeFocused();
        await expect(tabs.nth(0)).toHaveAttribute("tabindex", "0");
        await expect(tabs.nth(1)).toHaveAttribute("tabindex", "-1");

        await page.keyboard.press("Home");
        await expect(tabs.nth(0)).toBeFocused();

        await page.keyboard.press("End");
        await expect(tabs.nth(1)).toBeFocused();

        // Tab moves focus from active tab into the active tabpanel
        await tabs.nth(0).focus();
        await page.keyboard.press("Tab");
        await expect(panel).toBeFocused();
    });

    test("should navigate vertical tabs using ArrowDown and ArrowUp", async ({
        page,
    }) => {
        await Helpers.prepareBrowser("tabgroup", page);

        const verticalTabs = page.locator(
            "nui-tab-heading-group-vertical-example [role='tab']"
        );

        await verticalTabs.nth(0).focus();
        await page.keyboard.press("ArrowDown");
        await expect(verticalTabs.nth(1)).toBeFocused();

        await page.keyboard.press("ArrowUp");
        await expect(verticalTabs.nth(0)).toBeFocused();
    });

    test("should provide accessible names for icon-only tabs", async ({
        page,
    }) => {
        await Helpers.prepareBrowser("tabgroup", page);

        const tabs = page.locator(
            "nui-tab-heading-group-with-icons-example [role='tab']"
        );
        const accessibleNames = [
            "Settings",
            "Statistics",
            "Acknowledgements",
            "Add tab",
        ];

        await expect(tabs).toHaveCount(accessibleNames.length);
        for (let index = 0; index < accessibleNames.length; index++) {
            await expect(tabs.nth(index)).toHaveAccessibleName(
                accessibleNames[index]
            );
        }
    });

    test("should relate every routed tab to the shared panel", async ({
        page,
    }) => {
        const routes = ["tab-settings", "tab-statistics", "tab-about"];

        for (const route of routes) {
            await Helpers.prepareBrowser(`tabgroup/${route}`, page);

            const routerExample = page.locator(
                "nui-tab-heading-group-with-router-example"
            );
            const tabs = routerExample.locator("[role='tab']");
            const panel = routerExample.locator("[role='tabpanel']");

            await expect(tabs).toHaveCount(3);
            await expect(tabs.nth(0)).toHaveAccessibleName("Settings");
            await expect(tabs.nth(1)).toHaveAttribute(
                "aria-controls",
                "tabgroup-router-panel"
            );
            await expect(tabs.nth(2)).toHaveAttribute(
                "aria-controls",
                "tabgroup-router-panel"
            );
            await expect(panel).toHaveCount(1);
            await expect(panel).toHaveAttribute("id", "tabgroup-router-panel");
            await expect(panel).toHaveAttribute(
                "aria-labelledby",
                `tab-${route}`
            );
        }
    });

    test("should provide accessible names for switches in routed content", async ({
        page,
    }) => {
        await Helpers.prepareBrowser("tabgroup/tab-settings", page);

        const routerExample = page.locator(
            "nui-tab-heading-group-with-router-example"
        );
        const statisticsTab = routerExample.locator("[role='tab']").nth(1);
        await statisticsTab.focus();
        await page.keyboard.press("Enter");

        await expect(page).toHaveURL(/\/#\/tabgroup\/tab-statistics$/);

        const switches = page.locator(
            "nui-content-statistics-example [role='checkbox']"
        );
        await expect(switches.nth(0)).toHaveAccessibleName("Enable Statistics");
        await expect(switches.nth(1)).toHaveAccessibleName("Enable Thresholds");
        await expect(switches.nth(2)).toHaveAccessibleName(
            "Activate Superpower"
        );
    });

    test("should update the routed panel relationship when switching tabs", async ({
        page,
    }) => {
        await Helpers.prepareBrowser("tabgroup/tab-settings", page);

        const routerExample = page.locator(
            "nui-tab-heading-group-with-router-example"
        );
        const statisticsTab = routerExample.locator("[role='tab']").nth(1);
        await statisticsTab.focus();
        await page.keyboard.press("Enter");

        await expect(page).toHaveURL(/\/\#\/tabgroup\/tab-statistics$/);

        const tabs = routerExample.locator("[role='tab']");
        const panel = routerExample.locator("[role='tabpanel']");

        await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
        await expect(panel).toHaveAttribute("id", "tabgroup-router-panel");
        await expect(panel).toHaveAttribute(
            "aria-labelledby",
            "tab-tab-statistics"
        );
        await expect(tabs).toHaveCount(3);
        for (let index = 0; index < 3; index++) {
            await expect(tabs.nth(index)).toHaveAttribute(
                "aria-controls",
                "tabgroup-router-panel"
            );
        }
        await expect(
            routerExample.locator("[role='tab'][tabindex='0']")
        ).toHaveCount(1);
        await expect(
            routerExample.locator("[role='tab'][tabindex='-1']")
        ).toHaveCount(2);
    });
});
