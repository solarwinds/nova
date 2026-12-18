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

import { ButtonAtom } from "./button.atom";
import { Atom } from "../../atom";
import { Helpers, test, expect } from "../../setup";

test.describe("USERCONTROL Button >", () => {
    let primaryCompactBtn: ButtonAtom;
    let defaultLargeBtn: ButtonAtom;
    let actionCompactBtn: ButtonAtom;
    let defaultBtnWithIcon: ButtonAtom;
    let primaryLargePlusIconDisabledBtn: ButtonAtom;
    let primaryLargePlusIconBtn: ButtonAtom;
    let primaryLargePlusIconBusyBtn: ButtonAtom;
    let upBtn: ButtonAtom;
    let linkBtn: ButtonAtom;
    let disabledLinkBtn: ButtonAtom;
    let unlimitedWidthBtn: ButtonAtom;
    test.beforeEach(async ({ page }) => {
        await Helpers.prepareBrowser("button/button-test", page);
        primaryCompactBtn = Atom.find<ButtonAtom>(
            ButtonAtom,
            "nui-demo-primary-compact-btn"
        );
        defaultLargeBtn = Atom.find<ButtonAtom>(
            ButtonAtom,
            "nui-default-large-btn"
        );
        actionCompactBtn = Atom.find<ButtonAtom>(
            ButtonAtom,
            "nui-demo-action-compact-btn"
        );
        defaultBtnWithIcon = Atom.find<ButtonAtom>(
            ButtonAtom,
            "nui-demo-btn-with-icon"
        );
        primaryLargePlusIconDisabledBtn = Atom.find<ButtonAtom>(
            ButtonAtom,
            "nui-demo-primary-large-plus-icon-disabled-btn"
        );
        primaryLargePlusIconBtn = Atom.find<ButtonAtom>(
            ButtonAtom,
            "nui-demo-primary-large-plus-icon-btn"
        );
        primaryLargePlusIconBusyBtn = Atom.find<ButtonAtom>(
            ButtonAtom,
            "nui-demo-primary-large-plus-icon-busy-btn"
        );
        upBtn = Atom.find<ButtonAtom>(ButtonAtom, "nui-demo-up-btn");
        linkBtn = Atom.find<ButtonAtom>(ButtonAtom, "nui-demo-link-btn");
        disabledLinkBtn = Atom.find<ButtonAtom>(
            ButtonAtom,
            "nui-demo-disabled-link-btn"
        );
        unlimitedWidthBtn = Atom.find<ButtonAtom>(
            ButtonAtom,
            "nui-demo-long-text-btn",
            false
        );
    });

    test("should always have .nui-button class", async () => {
        await primaryCompactBtn.toContainClass("nui-button");
        await defaultLargeBtn.toContainClass("nui-button");
    });

    test("should always have .btn class", async () => {
        await primaryCompactBtn.toContainClass("btn");
        await defaultLargeBtn.toContainClass("btn");
    });

    test("should have type class based on 'size' attribute", async () => {
        await primaryCompactBtn.toContainClass("btn-xs");
        await defaultLargeBtn.toContainClass("btn-lg");
    });

    test("should have type class based on 'displayStyle' attribute", async () => {
        await primaryCompactBtn.toContainClass("btn-primary");
        await defaultLargeBtn.toContainClass("btn-default");
        await actionCompactBtn.toContainClass("btn-action");
    });

    test("should have 'btn-default' css class if 'displayStyle' prop is not defined", async () => {
        await defaultBtnWithIcon.toContainClass("btn-default");
    });

    test("should display the link style as a compact native button", async () => {
        const element = linkBtn.getLocator();
        await linkBtn.toContainClass("btn-link");
        await linkBtn.toNotContainClass("btn-default");
        await expect(element).toBeEnabled();
        await expect(element).toHaveJSProperty("tagName", "BUTTON");
        await expect(element).toHaveCSS("appearance", "none");
        await expect(element).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
        await expect(element).toHaveCSS("border-top-style", "none");
        await expect(element).toHaveCSS("border-top-width", "0px");
        await expect(element).toHaveCSS("padding", "0px");
        await expect(element).toHaveCSS("min-width", "0px");
        await expect(element).toHaveCSS("font-size", "13px");
        await expect(element).toHaveCSS("font-weight", "400");
        await expect(element).toHaveCSS("line-height", "18px");
    });

    test("should underline on hover and retain visible keyboard focus", async () => {
        const element = linkBtn.getLocator();
        const linkColor = await element.evaluate(
            button => getComputedStyle(button).color
        );
        await element.hover();
        await expect(element).toHaveCSS("text-decoration-line", "underline");
        await expect(element).toHaveCSS("color", linkColor);

        await upBtn.getLocator().focus();
        await Helpers.page.keyboard.press("Tab");
        await expect(element).toBeFocused();
        expect(
            await element.evaluate(button => button.matches(":focus-visible"))
        ).toBe(true);
        expect(
            await element.evaluate(button => getComputedStyle(button).boxShadow)
        ).not.toBe("none");

        const resultSpan = Helpers.page.locator("#nui-demo-click-results");
        const count = Number(await resultSpan.textContent());
        await Helpers.page.keyboard.press("Enter");
        await expect(resultSpan).toHaveText(String(count + 1));
    });

    test("should prevent activation and use disabled text styling", async () => {
        const element = disabledLinkBtn.getLocator();
        await expect(element).toBeDisabled();
        const enabledColor = await linkBtn
            .getLocator()
            .evaluate(button => getComputedStyle(button).color);
        const disabledColor = await element.evaluate(
            button => getComputedStyle(button).color
        );
        expect(disabledColor).not.toBe(enabledColor);

        await Helpers.switchDarkTheme("on");
        const darkEnabledColor = await linkBtn
            .getLocator()
            .evaluate(button => getComputedStyle(button).color);
        const darkDisabledColor = await element.evaluate(
            button => getComputedStyle(button).color
        );
        expect(darkEnabledColor).not.toBe(enabledColor);
        expect(darkDisabledColor).not.toBe(disabledColor);
        expect(darkDisabledColor).not.toBe(darkEnabledColor);

        const resultSpan = Helpers.page.locator("#nui-demo-click-results");
        const count = await resultSpan.textContent();
        await element.evaluate((button: HTMLButtonElement) => button.click());
        await expect(resultSpan).toHaveText(count ?? "");
    });

    test("should not override user classes in host element with its own classes", async () => {
        await defaultLargeBtn.toContainClass("testClass");
    });

    test("should be disabled with 'disabled' DOM property", async () => {
        await primaryLargePlusIconDisabledBtn.toBeDisabled();
    });

    test('should show icon with "icon" prop', async () => {
        await primaryLargePlusIconBtn.isIconShown();
        await primaryLargePlusIconDisabledBtn.isIconShown();
    });

    test("should be busy showed depending on 'isBusy' prop", async () => {
        await primaryLargePlusIconBusyBtn.isBusy();
        await primaryLargePlusIconBtn.isNotBusy();
    });

    test("should accept mouse and keyboard events", async () => {
        const resultSpan = Helpers.page.locator("#nui-demo-click-results");
        const text = await resultSpan.textContent();
        const count: number = parseInt(text ?? "", 10);
        await upBtn.click();
        await upBtn.getLocator().press("Enter");
        await expect(resultSpan).toHaveText(String(count + 2));
    });

    test('should have left/right icon css class depending on "iconRight" prop', async () => {
        await defaultLargeBtn.toContainClass("icon-left");
        await defaultLargeBtn.toNotContainClass("icon-right");

        await primaryLargePlusIconBtn.toContainClass("icon-right");
        await primaryLargePlusIconBtn.toNotContainClass("icon-left");
    });

    test("should have .is-empty class if host's innerHTML is empty", async () => {
        await upBtn.toContainClass("is-empty");
    });

    test("should not have .is-empty class if host's innerHTML is not empty", async () => {
        await primaryCompactBtn.toNotContainClass("is-empty");
    });

    test("should fire event twice when clicking twice", async () => {
        const resultSpan = Helpers.page.locator("#nui-demo-click-results");
        const text = await resultSpan.textContent();
        const count: number = parseInt(text ?? "", 10);
        await upBtn.click();
        await upBtn.click();
        await expect(resultSpan).toHaveText(String(count + 2));
    });

    test("should remove width restriction with .unlimited-width class by click", async () => {
        await unlimitedWidthBtn.toBeVisible();
        await unlimitedWidthBtn.toContainClass("unlimited-width");
        await unlimitedWidthBtn.click();
        await unlimitedWidthBtn.toNotContainClass("unlimited-width");
        await unlimitedWidthBtn.click();
        await unlimitedWidthBtn.toContainClass("unlimited-width");
    });
});
