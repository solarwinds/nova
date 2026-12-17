// © 2026 SolarWinds Worldwide, LLC. All rights reserved.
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

import { ComponentFixture, TestBed, waitForAsync } from "@angular/core/testing";

import { EventBus, NuiButtonModule } from "@nova-ui/bits";

import { ListNavigationBarComponent } from "./list-navigation-bar.component";
import { getAriaLabels } from "../../../../../spec-helpers/a11y";
import { PIZZAGNA_EVENT_BUS } from "../../../../types";

describe("ListNavigationBarComponent", () => {
    let fixture: ComponentFixture<ListNavigationBarComponent>;

    beforeEach(waitForAsync(() => {
        TestBed.configureTestingModule({
            declarations: [ListNavigationBarComponent],
            imports: [NuiButtonModule],
            providers: [{ provide: PIZZAGNA_EVENT_BUS, useClass: EventBus }],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(ListNavigationBarComponent);
        fixture.componentRef.setInput("navBarConfig", {
            isRoot: false,
            label: "Group",
            buttons: { back: { disabled: true } },
        });
        fixture.detectChanges();
    });

    it("should name the icon-only Back and Home buttons", () => {
        expect(getAriaLabels(fixture.nativeElement, "button")).toEqual([
            "Back",
            "Home",
        ]);
    });
});
