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

import { DatepickerAtom } from "./datepicker.atom";
import { Atom } from "../../atom";
import { test, Helpers, Animations, expect } from "../../setup";
import { Camera } from "../../virtual-camera/Camera";

const name: string = "DatePicker";

test.describe(`Visual tests: ${name}`, () => {
    let camera: Camera;
    let datepickerBasic: DatepickerAtom;

    test.beforeEach(async ({ page }) => {
        await Helpers.prepareBrowser(
            "date-picker/date-picker-visual-test",
            page
        );
        await Helpers.disableCSSAnimations(
            Animations.TRANSITIONS_AND_ANIMATIONS
        );
        datepickerBasic = Atom.find<DatepickerAtom>(
            DatepickerAtom,
            "nui-basic-usage-datepicker"
        );
        camera = new Camera().loadFilm(page, name, "Bits");
    });

    test(`${name} visual test`, async ({ page }) => {
        await camera.turn.on();

        await expect(datepickerBasic.getLocator()).toBeVisible();
        await expect(datepickerBasic.getInput).toBeVisible();
        await expect(datepickerBasic.getInput).toHaveValue("23 Dec 2017");

        const inlineDatePickers = page.locator(
            "nui-date-picker.nui-datepicker--inline"
        );
        const inlineCalendarGrids = inlineDatePickers.locator("[role='grid']");
        await expect(inlineDatePickers).toHaveCount(7);
        await expect(inlineCalendarGrids).toHaveCount(7);
        for (let index = 0; index < 7; index++) {
            await expect(inlineCalendarGrids.nth(index)).toBeVisible();
        }

        const inlineDayPicker = page.locator("#nui-inline-state-datepicker");
        await expect(inlineDayPicker.locator(".change-mode-button")).toHaveText(
            "December 2017"
        );
        const selectedDay = inlineDayPicker.locator(".day .selected");
        await expect(selectedDay).toHaveCount(1);
        await expect(selectedDay).toHaveText("23");

        await camera.say.cheese(`Default`);

        await datepickerBasic.hover();
        await camera.say.cheese(`Hover state`);

        await datepickerBasic.toggle();
        await datepickerBasic.hover(datepickerBasic.getActiveDay);
        await camera.say.cheese(`Opened state`);

        await Helpers.switchDarkTheme("on");
        await camera.say.cheese(`Dark theme`);
        await Helpers.switchDarkTheme("off");

        await camera.turn.off();
    });
});
