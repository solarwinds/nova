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

import { NgTemplateOutlet } from "@angular/common";
import {
    ChangeDetectorRef,
    Component,
    EventEmitter,
    inject,
    Input,
    Output,
    TemplateRef,
} from "@angular/core";
import { ComponentFixture, TestBed, waitForAsync } from "@angular/core/testing";

import { ItemsDynamicComponent } from "./items-dynamic.component";
import { getAriaLabels } from "../../../../spec-helpers/a11y";
import { NuiDashboardsModule } from "../../../dashboards.module";
import { ComponentRegistryService } from "../../../pizzagna/services/component-registry.service";
import { PizzagnaService } from "../../../pizzagna/services/pizzagna.service";

@Component({
    template: `<ng-container
        *ngTemplateOutlet="headerButtonsTemplate"
    ></ng-container>`,
    imports: [NgTemplateOutlet],
})
class MockItemComponent {
    public static lateLoadKey = "MockItemComponent";

    @Input() public headerButtonsTemplate: TemplateRef<any>;
    @Input() public headerTextTemplate: TemplateRef<any>;
    @Output() public formReady = new EventEmitter();
    @Output() public formDestroy = new EventEmitter();

    public changeDetector = inject(ChangeDetectorRef);
}

describe("ItemsDynamicComponent", () => {
    let fixture: ComponentFixture<ItemsDynamicComponent>;

    beforeEach(waitForAsync(() => {
        TestBed.configureTestingModule({
            imports: [NuiDashboardsModule, MockItemComponent],
            providers: [
                {
                    provide: PizzagnaService,
                    useValue: {
                        getComponent: (id: string) => ({
                            id,
                            componentType: MockItemComponent.lateLoadKey,
                            properties: {},
                        }),
                    },
                },
            ],
        }).compileComponents();
    }));

    beforeEach(() => {
        TestBed.inject(ComponentRegistryService).registerByLateLoadKey(
            MockItemComponent
        );
        fixture = TestBed.createComponent(ItemsDynamicComponent);
        fixture.componentRef.setInput("nodes", ["first", "second"]);
        fixture.componentRef.setInput("items", [
            { id: "first" },
            { id: "second" },
        ]);
        fixture.detectChanges();
        fixture.componentInstance.changeDetector.markForCheck();
        fixture.detectChanges();
    });

    it("should name the icon-only remove button of every item", () => {
        expect(
            getAriaLabels(fixture.nativeElement, "button[icon='delete']")
        ).toEqual(["Remove item", "Remove item"]);
    });
});
