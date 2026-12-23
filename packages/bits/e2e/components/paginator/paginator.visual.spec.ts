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

import { Atom } from "../../atom";
import { Animations, expect, Helpers, test } from "../../setup";
import { Camera } from "../../virtual-camera/Camera";
import { ButtonAtom } from "../button/button.atom";
import { PaginatorAtom } from "../paginator/paginator.atom";
import { SelectV2Atom } from "../select-v2/select-v2.atom";

const name: string = "Paginator";

test.describe(`Visual tests: ${name}`, () => {
    let camera: Camera;
    let basicPaginator: PaginatorAtom;
    let adjacentPaginator: PaginatorAtom;
    let customPaginator: PaginatorAtom;
    let customStylingPaginator: PaginatorAtom;
    let virtualScrollPaginator: PaginatorAtom;
    let selectBasicPaginator: SelectV2Atom;
    let selectCustomPaginator: SelectV2Atom;
    let virtualScrollPaginatorSelect: SelectV2Atom;
    let dotsBasicButton: ButtonAtom;
    let dotsCustomStylingButton: ButtonAtom;

    test.beforeEach(async ({ page }) => {
        await Helpers.prepareBrowser("paginator/paginator-visual-test", page);
        await Helpers.disableCSSAnimations(Animations.ALL);
        basicPaginator = Atom.find<PaginatorAtom>(
            PaginatorAtom,
            "nui-visual-test-basic-paginator"
        );
        adjacentPaginator = Atom.find<PaginatorAtom>(
            PaginatorAtom,
            "nui-visual-test-adjacent-paginator"
        );
        customPaginator = Atom.find<PaginatorAtom>(
            PaginatorAtom,
            "nui-visual-test-custom-page-set-paginator"
        );
        customStylingPaginator = Atom.find<PaginatorAtom>(
            PaginatorAtom,
            "nui-visual-test-paginator-styling"
        );
        virtualScrollPaginator = Atom.find<PaginatorAtom>(
            PaginatorAtom,
            "nui-demo-custom-page-size-set-paginator"
        );
        selectBasicPaginator = Atom.findIn<SelectV2Atom>(
            SelectV2Atom,
            basicPaginator.getLocator()
        );
        selectCustomPaginator = Atom.findIn<SelectV2Atom>(
            SelectV2Atom,
            customPaginator.getLocator()
        );
        virtualScrollPaginatorSelect = Atom.findIn<SelectV2Atom>(
            SelectV2Atom,
            virtualScrollPaginator.getLocator()
        );
        dotsBasicButton = ButtonAtom.findIn<ButtonAtom>(
            ButtonAtom,
            customPaginator.ellipsisLink(0)
        );
        dotsCustomStylingButton = ButtonAtom.findIn<ButtonAtom>(
            ButtonAtom,
            customStylingPaginator.ellipsisLink(1)
        );

        camera = new Camera().loadFilm(page, name, "Bits");
    });

    test(`${name} visual test`, async () => {
        await camera.turn.on();
        await camera.say.cheese(`Default`);

        await adjacentPaginator.ellipsisLink(0).click();
        await adjacentPaginator.ellipsedPageLinkClick(35);
        await selectBasicPaginator.toggle();
        await dotsBasicButton.hover();
        await camera.say.cheese(`Menu is toggled and button is hovered`);

        await selectCustomPaginator.toggle();
        await dotsCustomStylingButton.hover();
        await camera.say.cheese(
            `Menu with custom pageSizeSet is toggled and button is hovered`
        );

        await customStylingPaginator.ellipsisLink(1).click();
        await camera.say.cheese(`Paginator's ellipsis-pages are shown`);
        await selectBasicPaginator.toggle();
        const selectTriggerId = await selectBasicPaginator
            .getLocator()
            .locator(".nui-select-v2__container")
            .getAttribute("id");
        await expect(
            Helpers.page.locator(
                `.nui-overlay[role="listbox"][data-nui-overlay-owner="${selectTriggerId}"]`
            )
        ).toBeVisible();

        await virtualScrollPaginator.ellipsisLink(1).click();
        await camera.say.cheese(`Paginator with virtual scroll is shown`);
        await virtualScrollPaginatorSelect.toggle();

        await Helpers.switchDarkTheme("on");
        await camera.say.cheese(`Dark theme`);

        await camera.turn.off();
    });
});
