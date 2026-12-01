import { expect, Helpers, test } from "@nova-ui/bits/sdk/atoms-playwright";

test.describe("Remove widget icon", () => {
    test.beforeEach(async ({ page }) => {
        await Helpers.prepareBrowser("test/kpi/error", page);
        await page.locator("#edit-mode").click();
    });

    for (const [theme, criticalColor] of [
        ["light", "rgb(221, 44, 0)"],
        ["dark", "rgb(255, 63, 15)"],
    ]) {
        test(`should render the remove menu trigger icon in the critical color in ${theme} theme`, async ({
            page,
        }) => {
            await page.evaluate(
                dark =>
                    document.documentElement.classList.toggle(
                        "dark-nova-theme",
                        dark
                    ),
                theme === "dark"
            );
            const trigger = page
                .getByRole("button", { name: "Remove widget", exact: true })
                .first();
            await expect(
                trigger.locator("nui-icon svg path").first()
            ).toHaveCSS("fill", criticalColor);
        });
    }
});

test.describe("Remove widget menu", () => {
    test.beforeEach(async ({ page }) => {
        await Helpers.prepareBrowser("docs/widget-types/timeseries", page);
        const editMode = page
            .getByRole("checkbox", { name: "Edit Mode", exact: true })
            .first();
        if ((await editMode.getAttribute("aria-checked")) !== "true") {
            await editMode.click();
        }
    });

    test("should restore keyboard focus to the adjacent widget after removal", async ({
        page,
    }) => {
        const triggers = page.locator(
            ".nui-widget-header__action-remove button"
        );
        await expect.poll(async () => triggers.count()).toBeGreaterThan(1);
        const trigger = triggers.first();
        const nextId = await triggers.nth(1).getAttribute("id");
        expect(nextId).toBeTruthy();
        const nextTrigger = page.locator(`#${nextId}`);
        const widget = trigger.locator("xpath=ancestor::nui-widget");
        const originalWidget = await widget.elementHandle();

        await trigger.focus();
        await page.keyboard.press("Enter");
        await expect(trigger).toHaveAttribute("aria-expanded", "true");
        await page.keyboard.press("Enter");

        await expect
            .poll(async () =>
                originalWidget!.evaluate(element => element.isConnected)
            )
            .toBe(false);
        await expect(nextTrigger).toBeFocused();
        await originalWidget!.dispose();
    });

    for (const key of ["Enter", "Space", "ArrowDown"]) {
        test(`should open with ${key} and remove only after confirmation`, async ({
            page,
        }) => {
            const widget = page
                .locator("nui-widget")
                .filter({
                    has: page.locator(".nui-widget-header__action-remove"),
                })
                .first();
            const trigger = widget.locator(
                ".nui-widget-header__action-remove button"
            );
            const originalWidget = await widget.elementHandle();
            await trigger.focus();
            await page.keyboard.press(key);
            await expect(trigger).toHaveAttribute("aria-expanded", "true");
            const menuId = await trigger.getAttribute("aria-controls");
            expect(menuId).toBeTruthy();
            const menu = page.locator(`#${menuId}`);
            await expect(menu).toBeFocused();
            const action = menu.getByRole("menuitem", {
                name: "Remove Widget",
                exact: true,
            });
            await expect(action).toBeVisible();
            await expect
                .poll(() =>
                    originalWidget!.evaluate(element => element.isConnected)
                )
                .toBe(true);
            const actionId = await action.getAttribute("id");
            expect(actionId).toBeTruthy();
            await expect(menu).toHaveAttribute(
                "aria-activedescendant",
                actionId!
            );
            await page.keyboard.press("Enter");
            await expect
                .poll(() =>
                    originalWidget!.evaluate(element => element.isConnected)
                )
                .toBe(false);
            await expect(action).toHaveCount(0);
            await originalWidget!.dispose();
        });
    }

    for (const key of ["Tab", "Shift+Tab", "Escape"]) {
        test(`should close with ${key} without removing the widget`, async ({
            page,
        }) => {
            const trigger = page
                .locator(".nui-widget-header__action-remove button")
                .first();
            await trigger.focus();
            await page.keyboard.press("Enter");
            await expect(
                page.getByRole("menuitem", {
                    name: "Remove Widget",
                    exact: true,
                })
            ).toBeVisible();
            await page.keyboard.press(key);
            await expect(trigger).toHaveAttribute("aria-expanded", "false");
            await expect(
                page.getByRole("menuitem", {
                    name: "Remove Widget",
                    exact: true,
                })
            ).toHaveCount(0);
            if (key === "Escape") {
                await expect(trigger).toBeFocused();
            }
        });
    }

    test("should close when focus moves outside and preserve mouse confirmation", async ({
        page,
    }) => {
        const trigger = page
            .locator(".nui-widget-header__action-remove button")
            .first();
        await trigger.click();
        const action = page.getByRole("menuitem", {
            name: "Remove Widget",
            exact: true,
        });
        await expect(action).toBeVisible();
        await page
            .locator("button.nui-widget-header__action-edit")
            .first()
            .focus();
        await expect(trigger).toHaveAttribute("aria-expanded", "false");
        await expect(action).toHaveCount(0);
        const widget = trigger.locator("xpath=ancestor::nui-widget");
        const originalWidget = await widget.elementHandle();
        const nextTrigger = page
            .locator(".nui-widget-header__action-remove button")
            .first();
        await trigger.click();
        await action.click();
        await expect
            .poll(() =>
                originalWidget!.evaluate(element => element.isConnected)
            )
            .toBe(false);
        await expect(nextTrigger).not.toBeFocused();
        await originalWidget!.dispose();
    });
});
