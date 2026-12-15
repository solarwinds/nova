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

import { CheckboxGroupAtom } from "./checkbox-group.atom";
import { expect, Helpers, test } from "../../setup";

test.describe("a11y: checkbox-group", () => {
    // disabling the rule until NUI-6015 is addressed
    const rulesToDisable: string[] = [
        "aria-toggle-field-name",
        "aria-required-attr",
    ];

    test.beforeEach(async ({ page }) => {
        await Helpers.prepareBrowser(
            "checkbox-group/checkbox-group-visual-test",
            page
        );
    });

    test("should verify a11y of checkbox group", async ({
        page,
        runA11yScan,
    }) => {
        const basic = page.locator("#nui-demo-checkbox-group-basic");
        for (const name of ["Cabbage", "Potato", "Tomato", "Carrot"]) {
            await expect(
                basic.getByRole("checkbox", { name, exact: true })
            ).toHaveCount(1);
        }
        const mixed = page
            .locator("#nui-demo-checkbox-group-in-form-disabled-checkboxes")
            .getByRole("checkbox");
        await expect(mixed).toHaveCount(4);
        await expect(mixed.nth(0)).toBeDisabled();
        await expect(mixed.nth(1)).toBeEnabled();
        await expect(mixed.nth(2)).toBeDisabled();
        await expect(mixed.nth(3)).toBeEnabled();

        const disabled = page
            .locator("#nui-demo-checkbox-group-in-form")
            .getByRole("checkbox");
        await expect(disabled).toHaveCount(4);
        for (let index = 0; index < 4; index++) {
            await expect(disabled.nth(index)).toBeDisabled();
        }
        await runA11yScan(CheckboxGroupAtom, rulesToDisable);
    });
});
