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

import { ComponentFixture, TestBed } from "@angular/core/testing";

import { DialogHeaderComponent } from "./dialog-header.component";
import { ButtonComponent, IconComponent } from "../../public_api";
import { LoggerService } from "../../services/log-service";
import { getA11yState } from "../../spec-helpers/a11y";

describe("components >", () => {
    describe("Dialog header >", () => {
        let fixture: ComponentFixture<DialogHeaderComponent>;
        let subject: DialogHeaderComponent;

        beforeEach(() => {
            TestBed.configureTestingModule({
                imports: [IconComponent],
                declarations: [DialogHeaderComponent, ButtonComponent],
                providers: [LoggerService],
            });

            fixture = TestBed.createComponent(DialogHeaderComponent);
            subject = fixture.componentInstance;
        });

        it("should set severityClass and severityIcon", () => {
            subject.severity = "critical";
            subject.ngOnInit();

            expect(subject.severityClass).toBe(
                `dialog-header-${subject.severity}`
            );
            expect(subject.severityIcon).toBe(`severity_${subject.severity}`);
        });

        it("uses the requested heading level for the dialog title", () => {
            subject.title = "Dialog title";
            fixture.detectChanges();

            expect(fixture.nativeElement.querySelector("h1").textContent).toBe(
                "Dialog title"
            );

            subject.headingLevel = 2;
            fixture.detectChanges();

            expect(fixture.nativeElement.querySelector("h1")).toBeNull();
            const heading: HTMLElement =
                fixture.nativeElement.querySelector("h2");
            expect(heading.textContent).toBe("Dialog title");

            subject.headingLevel = 1;
            fixture.detectChanges();

            expect(fixture.nativeElement.querySelector("h2")).toBeNull();
            expect(fixture.nativeElement.querySelector("h1").textContent).toBe(
                "Dialog title"
            );
        });

        it("should expose severity icon as meaningful img with localized label", () => {
            fixture.componentRef.setInput("severity", "critical");
            fixture.detectChanges();

            const iconEl: HTMLElement | null =
                fixture.nativeElement.querySelector("nui-icon");
            expect(getA11yState(iconEl)).toEqual({
                role: "img",
                ariaHidden: null,
                ariaLabel: "Critical",
            });
            expect(fixture.nativeElement.querySelector("h1")).toBeTruthy();

            fixture.componentRef.setInput("headingLevel", 2);
            fixture.detectChanges();

            expect(fixture.nativeElement.querySelector("h2")).toBeTruthy();
            expect(getA11yState(iconEl)).toEqual({
                role: "img",
                ariaHidden: null,
                ariaLabel: "Critical",
            });
        });

        it("should emit event outside from dialog header", () => {
            spyOn(subject.closed, "emit");
            const event = { event: {} as MouseEvent };
            subject.innerClose(event);

            expect(subject.closed.emit).toHaveBeenCalledWith(event);
        });
    });
});
