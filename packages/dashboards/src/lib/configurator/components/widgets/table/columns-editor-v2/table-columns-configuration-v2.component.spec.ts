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
import { ComponentFixture, TestBed, waitForAsync } from "@angular/core/testing";
import { FormArray, FormControl } from "@angular/forms";
import { Subject } from "rxjs";

import { EventBus } from "@nova-ui/bits";

import { TableColumnsConfigurationV2Component } from "./table-columns-configuration-v2.component";
import { getAriaLabels } from "../../../../../../spec-helpers/a11y";
import { NuiDashboardsModule } from "../../../../../dashboards.module";
import { PizzagnaService } from "../../../../../pizzagna/services/pizzagna.service";
import { PIZZAGNA_EVENT_BUS } from "../../../../../types";
import { ConfiguratorDataSourceManagerService } from "../../../../services/configurator-data-source-manager.service";

describe("TableColumnsConfigurationV2Component", () => {
    let fixture: ComponentFixture<TableColumnsConfigurationV2Component>;

    beforeEach(waitForAsync(() => {
        TestBed.configureTestingModule({
            imports: [NuiDashboardsModule],
            providers: [
                { provide: PizzagnaService, useValue: {} },
                {
                    provide: ConfiguratorDataSourceManagerService,
                    useValue: { error$: new Subject() },
                },
                { provide: PIZZAGNA_EVENT_BUS, useClass: EventBus },
            ],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(TableColumnsConfigurationV2Component);
        fixture.detectChanges();
    });

    it("should name the icon-only remove button of every column", () => {
        const component = fixture.componentInstance;
        component.dataSourceFields = [{ id: "name" } as any];
        const columns = component.form.controls["columns"] as FormArray;
        ["first", "second"].forEach(id =>
            columns.push(new FormControl({ id, label: id, isActive: true }))
        );
        fixture.debugElement.injector.get(ChangeDetectorRef).markForCheck();
        fixture.detectChanges();

        expect(
            getAriaLabels(fixture.nativeElement, "button[icon='delete']")
        ).toEqual(["Remove column", "Remove column"]);
    });
});
