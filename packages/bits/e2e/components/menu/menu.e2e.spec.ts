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

import { MenuAtom } from "./menu.atom";
import { Atom } from "../../atom";
import { test, expect, Helpers } from "../../setup";

test.describe("USERCONTROL Menu", () => {
    let menu: MenuAtom;
    let appendToBody: MenuAtom;

    test.beforeEach(async ({ page }) => {
        await Helpers.prepareBrowser("menu/menu-test", page);
        menu = Atom.find<MenuAtom>(
            MenuAtom,
            "nui-demo-e2e-menu-variants",
            true
        ) as MenuAtom;
        appendToBody = Atom.find<MenuAtom>(
            MenuAtom,
            "nui-demo-e2e-menu-append-to-body",
            true
        ) as MenuAtom;
        appendToBody.menuContentId = "nui-demo-e2e-menu-append-to-body-content";
        await menu.toBeVisible();
    });

    test.describe("> menu group", () => {
        test("should not close when clicked on header or divider", async () => {
            await menu.toggleMenu();
            await menu.clickHeaderByIndex(0);
            await menu.clickDividerByIndex(0);
            await menu.isMenuOpened();
            await menu.toggleMenu();
        });
    });

    test.describe("> multi-selection menu", () => {
        test("should select items", async () => {
            await menu.toggleMenu();
            const option1 = menu.getMenuItemByContainingText("Menu Item1");
            await option1.getLocator().scrollIntoViewIfNeeded();
            await option1.toBeVisible();
            const option2 = menu.getMenuItemByContainingText("Menu Item2");
            await option1.clickItem();
            await expect(menu.getSelectedCheckboxElements()).toHaveCount(1);
            await option2.clickItem();
            await expect(menu.getSelectedCheckboxElements()).toHaveCount(2);
            await option2.clickItem();
            await expect(menu.getSelectedCheckboxElements()).toHaveCount(1);
            // Return to initial state
            await option1.clickItem();
            await expect(menu.getSelectedCheckboxElements()).toHaveCount(0);
        });

        test("keeps a visible, accessible focus and keyboard control after selecting an option", async ({
            page,
        }) => {
            const actions: string[] = [];
            page.on("console", message => {
                if (message.text() === "Action Done") {
                    actions.push(message.text());
                }
            });
            await menu.toggleMenu();
            const option = menu
                .getMenuItemByContainingText("Menu Item1")
                .getLocator();
            const nextOption = menu
                .getMenuItemByContainingText("Menu Item2")
                .getLocator();
            const label = option.locator(".nui-checkbox__label");
            const input = option.locator("input[type=checkbox]");

            await option.scrollIntoViewIfNeeded();
            await option.click();
            await nextOption.hover();
            await expect(option).toBeFocused();
            await expect(option).toHaveRole("menuitemcheckbox");
            await expect(option).toHaveAccessibleName("Menu Item1");
            await expect(option).toHaveAttribute("aria-checked", "true");
            await expect(input).toBeHidden();
            await expect(option.getByRole("checkbox")).toHaveCount(0);
            await expect(label).not.toHaveCSS("box-shadow", "none");

            await Helpers.pressKey("Space");
            await expect(option).toHaveAttribute("aria-checked", "false");
            await Helpers.pressKey("Enter");
            await expect(option).toHaveAttribute("aria-checked", "true");
            await expect(menu.getSelectedCheckboxElements()).toHaveCount(1);
            expect(actions).toHaveLength(3);
            await menu.isMenuOpened();

            await Helpers.pressKey("ArrowDown");
            await expect(nextOption).toContainClass("nui-menu-item--active");
            await expect(menu.getMenuButton().getLocator()).toBeFocused();
            await Helpers.pressKey("Escape");
            await menu.isMenuClosed();
            await expect(menu.getMenuButton().getLocator()).toBeFocused();
        });

        test("keeps disabled options unchanged when clicked", async () => {
            await menu.toggleMenu();
            const option = menu
                .getMenuItemByContainingText("Disabled option")
                .getLocator();
            await option.scrollIntoViewIfNeeded();
            await option.click();
            await expect(option).toHaveAttribute("aria-checked", "false");
            await expect(menu.getSelectedCheckboxElements()).toHaveCount(0);
            await menu.isMenuOpened();
        });

        for (const key of ["Escape", "Tab", "Shift+Tab"]) {
            test(`closes after ${key} on a mouse-focused option`, async () => {
                await menu.toggleMenu();
                const option = menu
                    .getMenuItemByContainingText("Menu Item1")
                    .getLocator();
                await option.click();
                await expect(option).toBeFocused();
                await Helpers.pressKey(key);
                await menu.isMenuClosed();
                if (key === "Escape") {
                    await expect(
                        menu.getMenuButton().getLocator()
                    ).toBeFocused();
                } else if (key === "Tab") {
                    await expect(
                        appendToBody.getMenuButton().getLocator()
                    ).toBeFocused();
                } else {
                    expect(
                        await Helpers.page.evaluate(
                            () => document.activeElement === document.body
                        )
                    ).toBe(true);
                }
            });
        }
    });

    test.describe("accessibility", () => {
        test("should have correct aria attributes", async () => {
            const button = menu.getMenuButton().getLocator();
            await expect(button).toHaveAttribute("aria-haspopup", "menu");
            await expect(button).toHaveAttribute("aria-expanded", "false");

            await menu.toggleMenu();
            await expect(button).toHaveAttribute("aria-expanded", "true");

            // Check aria-controls
            await expect(button).toHaveAttribute("aria-controls", /\S+/);
            const ariaControlsId = await button.getAttribute("aria-controls");
            expect(ariaControlsId).toBeTruthy();

            // Verify the content exists
            const content = Helpers.page.locator(`#${ariaControlsId}`);
            await expect(content).toBeVisible();

            await menu.toggleMenu();
            await expect(button).toHaveAttribute("aria-expanded", "false");
        });
    });

    test.describe("> key navigation", () => {
        test.describe("> basic", () => {
            test("should NOT open menu when focused by TAB key", async () => {
                // Focus the menu button using TAB - should only move focus, not open menu
                await Helpers.pressKey("Tab");
                await menu.isMenuClosed();
            });

            test("should close menu when navigating from it by TAB key", async () => {
                await menu.toggleMenu();
                await menu.isMenuOpened();
                await Helpers.pressKey("Tab");
                await menu.isMenuClosed();
            });

            test("should open menu and focus first item by ENTER key", async () => {
                // Focus the toggle first
                await Helpers.pressKey("Tab");
                await Helpers.pressKey("Enter");
                await menu.isMenuOpened();
                // First menu item should be active
                await expect(
                    menu.getMenuItemByIndex(0).getLocator()
                ).toContainClass("nui-menu-item--active");
                // ENTER on active menu item should close menu
                await Helpers.pressKey("Enter");
                await menu.isMenuClosed();
            });

            test("should open menu and focus first item by SPACE key", async () => {
                // Focus the toggle first
                await Helpers.pressKey("Tab");
                await Helpers.pressKey("Space");
                await menu.isMenuOpened();
                // First menu item should be active
                await expect(
                    menu.getMenuItemByIndex(0).getLocator()
                ).toContainClass("nui-menu-item--active");
                // SPACE on active menu item should close menu
                await Helpers.pressKey("Space");
                await menu.isMenuClosed();
            });

            test("should open menu and focus first item by ARROW_DOWN key", async () => {
                // Focus the toggle first
                await menu.getMenuButton().getLocator().focus();
                await Helpers.pressKey("ArrowDown");
                await menu.isMenuOpened();
                // First menu item should be active
                await expect(
                    menu.getMenuItemByIndex(0).getLocator()
                ).toContainClass("nui-menu-item--active");
                await menu.toggleMenu(); // cleanup
            });

            test("should open menu and focus last item by ARROW_UP key", async () => {
                // Focus the toggle first
                await menu.getMenuButton().getLocator().focus();
                await Helpers.pressKey("ArrowUp");
                await menu.isMenuOpened();
                // Last menu item should be active
                const itemCount = await menu.getAllMenuItems().count();
                await expect(
                    menu.getMenuItemByIndex(itemCount - 1).getLocator()
                ).toContainClass("nui-menu-item--active");
                await menu.toggleMenu(); // cleanup
            });

            test("should open and NOT close menu by Shift + DOWN-ARROW key if focused on toggle", async () => {
                await menu.toggleMenu();
                await Helpers.page.keyboard.down("Shift");
                await Helpers.pressKey("ArrowDown");
                await Helpers.page.keyboard.up("Shift");
                await menu.isMenuOpened();
                await Helpers.page.keyboard.down("Shift");
                await Helpers.pressKey("ArrowDown");
                await Helpers.page.keyboard.up("Shift");
                await menu.isMenuOpened();
            });

            test("should close menu on ESC key and return focus to button", async () => {
                await menu.toggleMenu();
                await menu.isMenuOpened();
                await Helpers.pressKey("Escape");
                await menu.isMenuClosed();
                // Focus should return to the menu button
                await expect(menu.getMenuButton().getLocator()).toBeFocused();
            });

            test.describe("arrow navigation and menu item types >", async () => {
                const moveDownKeyboardInputs = [
                    "PageDown",
                    "End",
                    "Meta+ArrowDown",
                ];

                const moveUpKeyboardInputs = ["PageUp", "Home", "Meta+ArrowUp"];

                test.beforeEach(async () => {
                    await menu.toggleMenu();
                });

                test("should check and uncheck menu-switch using Enter", async () => {
                    await menu.isMenuOpened();
                    await Helpers.pressKey("ArrowDown");
                    await expect(
                        menu.getMenuItemByIndex(0).getLocator()
                    ).toContainClass("nui-menu-item--active");
                    await Helpers.pressKey("ArrowDown", 2);
                    await expect(menu.getSelectedSwitchElements()).toHaveCount(
                        1
                    );

                    await Helpers.pressKey("Enter");
                    await expect(menu.getSelectedSwitchElements()).toHaveCount(
                        0
                    );

                    await Helpers.pressKey("Enter");
                    await Helpers.pressKey("ArrowDown");
                    await Helpers.pressKey("Enter");
                    await expect(menu.getSelectedSwitchElements()).toHaveCount(
                        2
                    );
                    // Return to initial state
                    await Helpers.pressKey("Enter");
                    await Helpers.pressKey("ArrowUp");
                    await Helpers.pressKey("Enter");
                    await expect(menu.getSelectedSwitchElements()).toHaveCount(
                        0
                    );
                });

                test("should select and close menu when selecting menu action item", async () => {
                    await menu.isMenuOpened();
                    await Helpers.pressKey("ArrowDown");
                    await expect(
                        menu.getMenuItemByIndex(0).getLocator()
                    ).toContainClass("nui-menu-item--active");
                    await Helpers.pressKey("Enter");
                    await menu.isMenuClosed();
                });

                test("should check and uncheck checkbox and properly handle disabled menu items", async () => {
                    await menu.isMenuOpened();
                    await Helpers.pressKey("ArrowDown");
                    await expect(
                        menu.getMenuItemByIndex(0).getLocator()
                    ).toContainClass("nui-menu-item--active");
                    await Helpers.pressKey("ArrowDown", 4);
                    await Helpers.pressKey("Enter");
                    await menu.isMenuOpened();
                    await expect(
                        menu.getSelectedCheckboxElements()
                    ).toHaveCount(1);
                    await Helpers.pressKey("Enter");
                    await menu.isMenuOpened();
                    await expect(
                        menu.getSelectedCheckboxElements()
                    ).toHaveCount(0);
                });

                test("should close menu when clicking TAB from active menu item", async () => {
                    await Helpers.pressKey("ArrowDown");
                    await Helpers.pressKey("Tab");
                    await menu.isMenuClosed();
                });

                test("should jump to the last item on END, PAGE_DOWN, or Command + ARROW_DOWN key chords", async () => {
                    await assertStartAndEndKeyboardShortcuts(
                        moveDownKeyboardInputs,
                        menu,
                        "last"
                    );
                });

                test("should jump to the last item on HOME, PAGE_UP, or Command + ARROW_UP key chords", async () => {
                    await assertStartAndEndKeyboardShortcuts(
                        moveUpKeyboardInputs,
                        menu,
                        "first"
                    );
                });
            });
        });

        test.describe("> append-to-body", () => {
            test("keeps projected options accessible and keyboard-operable after a click", async () => {
                await appendToBody.toggleMenu();
                const content = appendToBody.getAppendToBodyMenu();
                const option = content.getByRole("menuitemcheckbox", {
                    name: "First from second group",
                });
                const nextOption = content.getByRole("menuitemcheckbox", {
                    name: "Another menu item",
                });
                await option.scrollIntoViewIfNeeded();
                await option.click();
                await nextOption.hover();
                await expect(option).toBeFocused();
                await expect(option).toHaveAttribute("aria-checked", "true");
                await expect(option.getByRole("checkbox")).toHaveCount(0);
                await Helpers.switchDarkTheme("on");
                await expect(
                    option.locator(".nui-checkbox__label")
                ).not.toHaveCSS("box-shadow", "none");

                await Helpers.pressKey("Space");
                await expect(option).toHaveAttribute("aria-checked", "false");
                await Helpers.pressKey("ArrowDown");
                await expect(nextOption).toContainClass(
                    "nui-menu-item--active"
                );
                await Helpers.pressKey("Escape");
                await appendToBody.isMenuClosed();
                await expect(
                    appendToBody.getMenuButton().getLocator()
                ).toBeFocused();
            });

            test("should check and uncheck checkbox in menu item", async () => {
                await appendToBody.toggleMenu();
                // Find the first checkbox in the appendToBody menu
                const menuLocator = appendToBody
                    .getPopupBox()
                    .getPopupBoxDetachedArea();
                const checkboxes = menuLocator.locator("nui-checkbox");
                const firstCheckbox = checkboxes.first();
                await expect(menuLocator).toBeVisible();
                await Helpers.pressKey("ArrowDown");
                await expect(firstCheckbox).not.toHaveClass(
                    /\bnui-checkbox--checked\b/
                );
                await Helpers.pressKey("Enter");
                await expect(firstCheckbox).toHaveClass(
                    /\bnui-checkbox--checked\b/
                );
                // Return to initial state
                await Helpers.pressKey("Enter");
                await expect(firstCheckbox).not.toHaveClass(
                    /\bnui-checkbox--checked\b/
                );
            });
        });
    });
});

async function assertStartAndEndKeyboardShortcuts(
    keys: Array<string>,
    menu: MenuAtom,
    position: "first" | "last"
) {
    for (const key of keys) {
        await menu.isMenuOpened();
        // Use instance method to get menu items
        const itemsLocator = menu.getAllMenuItems();
        await expect(itemsLocator).not.toHaveCount(0);
        const itemCount = await itemsLocator.count();
        const targetIndex = position === "first" ? 0 : itemCount - 1;
        const targetItem = menu.getMenuItemByIndex(targetIndex);
        // Move to start/end using key
        await Helpers.pressKey(position === "first" ? "End" : "Home");
        await Helpers.pressKey(key);
        // Check if the item is active (assume MenuItemAtom has isActiveItem method)
        await expect(targetItem.getLocator()).toContainClass(
            "nui-menu-item--active"
        );
    }
}
