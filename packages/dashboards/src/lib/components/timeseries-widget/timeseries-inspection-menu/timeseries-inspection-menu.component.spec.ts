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

import { TemplateRef } from "@angular/core";
import { ComponentFixture, TestBed, waitForAsync } from "@angular/core/testing";
import { By } from "@angular/platform-browser";
import { Subject } from "rxjs";

import { EventBus, PopoverComponent } from "@nova-ui/bits";
import { TimeseriesZoomPluginsSyncService } from "@nova-ui/charts";

import { TimeseriesInspectionMenuComponent } from "./timeseries-inspection-menu.component";
import { getAriaLabels } from "../../../../spec-helpers/a11y";
import { NuiDashboardsModule } from "../../../dashboards.module";
import { PIZZAGNA_EVENT_BUS } from "../../../types";

describe("TimeseriesInspectionMenuComponent", () => {
    let fixture: ComponentFixture<TimeseriesInspectionMenuComponent>;

    beforeEach(waitForAsync(() => {
        TestBed.configureTestingModule({
            imports: [NuiDashboardsModule],
            providers: [
                { provide: PIZZAGNA_EVENT_BUS, useClass: EventBus },
                {
                    provide: TimeseriesZoomPluginsSyncService,
                    useValue: {},
                },
            ],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(TimeseriesInspectionMenuComponent);
        fixture.componentInstance.plugin = {
            zoomCreated$: new Subject(),
            openPopover$: new Subject(),
            closePopover$: new Subject(),
            showPopover: () => {},
            closePopover: () => {},
            getInspectionFrame: () => ({}),
        } as any;
        fixture.componentInstance.exploringEnabled = true;
        fixture.detectChanges();
    });

    it("should name every icon-only button of the inspection menu", () => {
        const template: TemplateRef<any> = fixture.debugElement.query(
            By.directive(PopoverComponent)
        ).componentInstance.template;
        const view = template.createEmbeddedView({});
        view.detectChanges();
        const labels = getAriaLabels(view.rootNodes[0], "button");
        view.destroy();

        expect(labels).toEqual([
            "Inspect selection in the data explorer",
            "Zoom In",
            "Zoom Out",
            "Clear selection",
        ]);
    });
});
