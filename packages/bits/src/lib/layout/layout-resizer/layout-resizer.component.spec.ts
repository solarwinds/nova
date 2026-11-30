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

import { AfterViewInit, Component, ElementRef } from "@angular/core";
import { ComponentFixture, TestBed } from "@angular/core/testing";

import { LayoutResizerComponent } from "./layout-resizer.component";
import { ResizerDirective } from "../../../common/directives";
import {
    ResizeDirection,
    ResizeUnit,
} from "../../../common/directives/resizer/public-api";

@Component({
    template: `<div>Loren Ipsum</div>`,
    standalone: false,
})
class LayoutResizerTestingComponent implements AfterViewInit {
    constructor(public elRef: ElementRef) {}
    public ngAfterViewInit(): void {
        // parentElement is read-only on DOM nodes; use Object.defineProperty to mock it
        const mockParent = document.createElement("div");
        Object.defineProperty(this.elRef.nativeElement, "parentElement", {
            get: () => mockParent,
            configurable: true,
        });
    }
}

describe("Components >", () => {
    describe("layoutResizer", () => {
        let testFixture: ComponentFixture<LayoutResizerTestingComponent>;
        let testComponent: LayoutResizerTestingComponent;

        let fixture: ComponentFixture<LayoutResizerComponent>;
        let resizerComponent: LayoutResizerComponent;

        beforeEach(() => {
            TestBed.configureTestingModule({
                declarations: [
                    LayoutResizerTestingComponent,
                    LayoutResizerComponent,
                ],
                providers: [ResizerDirective],
            });
            fixture = TestBed.createComponent(LayoutResizerComponent);
            resizerComponent = fixture.componentInstance;

            testFixture = TestBed.createComponent(
                LayoutResizerTestingComponent
            );
            testComponent = testFixture.componentInstance;

            resizerComponent.resizeElement = testComponent;
            resizerComponent.enableSeparateOffsetSize = false;
            resizerComponent.resizeUnit = ResizeUnit.pixel;
        });

        it("should have correct classes", () => {
            fixture.componentRef.setInput(
                "resizeDirection",
                ResizeDirection.right
            );
            fixture.detectChanges();
            fixture.detectChanges();
            const layoutResizer = fixture.elementRef.nativeElement;
            expect(layoutResizer.classList).toContain(
                "nui-layout-resizer--horizontal"
            );
        });
        it("should have correct classes", () => {
            fixture.componentRef.setInput(
                "resizeDirection",
                ResizeDirection.bottom
            );
            fixture.detectChanges();
            fixture.detectChanges();
            const layoutResizer = fixture.elementRef.nativeElement;
            expect(layoutResizer.classList).toContain(
                "nui-layout-resizer--vertical"
            );
        });

        it("should keep layout resizers opted out of keyboard resizing", () => {
            resizerComponent.resizeDirection = ResizeDirection.right;
            fixture.detectChanges();
            expect(fixture.elementRef.nativeElement.hasAttribute("role")).toBe(
                false
            );
            expect(
                fixture.elementRef.nativeElement.hasAttribute("tabindex")
            ).toBe(false);
        });
    });
});
