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
import { By } from "@angular/platform-browser";

import { BackgroundColorRulesConfigurationComponent } from "./background-color-rules-configuration.component";
import { getAriaLabels } from "../../../../../../spec-helpers/a11y";
import { NuiDashboardsModule } from "../../../../../dashboards.module";
import { WidgetEditorAccordionComponent } from "../../../widget-editor-accordion/widget-editor-accordion.component";

describe("BackgroundColorRulesConfigurationComponent", () => {
    let fixture: ComponentFixture<BackgroundColorRulesConfigurationComponent>;

    const openAccordion = (): void => {
        const accordion = fixture.debugElement.query(
            By.directive(WidgetEditorAccordionComponent)
        );
        accordion.componentInstance.open = true;
        accordion.injector.get(ChangeDetectorRef).markForCheck();
        fixture.detectChanges();
    };

    beforeEach(waitForAsync(() => {
        TestBed.configureTestingModule({
            imports: [NuiDashboardsModule],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(
            BackgroundColorRulesConfigurationComponent
        );
        fixture.componentRef.setInput("backgroundColors", []);
        fixture.detectChanges();
    });

    it("should name the icon-only remove button of every rule", () => {
        fixture.componentInstance.addRule();
        fixture.componentInstance.addRule();
        fixture.componentInstance.changeDetector.markForCheck();
        openAccordion();

        expect(
            getAriaLabels(fixture.nativeElement, "button[icon='delete']")
        ).toEqual(["Remove rule", "Remove rule"]);
    });
});
