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

import { ChangeDetectorRef } from "@angular/core";
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { By } from "@angular/platform-browser";

import { EventBus } from "@nova-ui/bits";

import { GroupingConfigurationComponent } from "./grouping-configuration.component";
import { NuiDashboardsModule } from "../../../../../dashboards.module";
import { PIZZAGNA_EVENT_BUS } from "../../../../../types";
import { WidgetEditorAccordionComponent } from "../../../widget-editor-accordion/widget-editor-accordion.component";

describe("GroupingConfigurationComponent", () => {
    let fixture: ComponentFixture<GroupingConfigurationComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [NuiDashboardsModule],
            providers: [{ provide: PIZZAGNA_EVENT_BUS, useClass: EventBus }],
        }).compileComponents();

        fixture = TestBed.createComponent(GroupingConfigurationComponent);
        fixture.componentRef.setInput("groups", ["status", "location"]);
        fixture.detectChanges();
    });

    it("should name the icon-only remove button of every grouping level", () => {
        fixture.componentInstance.addGrouping();
        fixture.componentInstance.addGrouping();
        fixture.componentInstance.changeDetector.markForCheck();
        const accordion = fixture.debugElement.query(
            By.directive(WidgetEditorAccordionComponent)
        );
        accordion.componentInstance.open = true;
        accordion.injector.get(ChangeDetectorRef).markForCheck();
        fixture.detectChanges();

        const labels = Array.from<HTMLElement>(
            fixture.nativeElement.querySelectorAll("button[icon='delete']")
        ).map(b => b.getAttribute("aria-label"));

        expect(labels).toEqual(["Remove grouping", "Remove grouping"]);
    });
});
