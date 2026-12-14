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

import { ComponentFixture, TestBed } from "@angular/core/testing";

import { ListGroupItemComponent } from "./list-group-item.component";
import { NuiDashboardsModule } from "../../../../dashboards.module";

describe("ListGroupItemComponent", () => {
    let fixture: ComponentFixture<ListGroupItemComponent>;

    const render = (canNavigate: boolean): HTMLElement => {
        fixture.componentRef.setInput("label", "Nodes");
        fixture.componentRef.setInput("statuses", [
            { key: "status_up", value: 3 },
            { key: "status_down", value: 1 },
        ]);
        fixture.componentRef.setInput("canNavigate", canNavigate);
        fixture.detectChanges();
        return fixture.nativeElement;
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [NuiDashboardsModule],
        }).compileComponents();
        fixture = TestBed.createComponent(ListGroupItemComponent);
    });

    it("should expose each status icon with a name next to its count", () => {
        const icons = Array.from(
            render(false).querySelectorAll(".status-column nui-icon")
        ) as HTMLElement[];

        expect(icons.map(i => i.getAttribute("aria-label"))).toEqual([
            "Up",
            "Down",
        ]);
        expect(icons.map(i => i.getAttribute("aria-hidden"))).toEqual([
            null,
            null,
        ]);
    });

    it("should keep the navigation caret hidden from assistive technology", () => {
        const caret = render(true).querySelector(
            ".list-group-item__statuses > nui-icon"
        );

        expect(caret?.getAttribute("aria-hidden")).toBe("true");
    });
});
