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

import { CommonModule } from "@angular/common";
import { NO_ERRORS_SCHEMA } from "@angular/core";
import { ComponentFixture, TestBed } from "@angular/core/testing";

import { WizardStepComponent } from "./wizard-step.component";

describe("components >", () => {
    describe("wizard-step >", () => {
        let subject: WizardStepComponent;

        beforeEach(() => {
            subject = new WizardStepComponent();
        });

        it("should run enterStep and change active, visited and icon params", () => {
            expect(subject.active).toBeFalsy();
            expect(subject.visited).toBeFalsy();
            expect(subject.icon).toBe("step");
            subject.enterStep();
            expect(subject.active).toBeFalsy();
            expect(subject.visited).toBeFalsy();
            expect(subject.icon).toBe("step");
            subject.applyEnteringStep();
            expect(subject.active).toBeTruthy();
            expect(subject.visited).toBeFalsy();
            expect(subject.icon).toBe("step-active");
        });

        it("should run exitStep and change active and icon params", () => {
            subject.applyEnteringStep();
            expect(subject.active).toBeTruthy();
            expect(subject.icon).toBe("step-active");
            subject.exitStep();
            expect(subject.active).toBeTruthy();
            expect(subject.icon).toBe("step-active");
            subject.applyExitingStep();
            expect(subject.active).toBeFalsy();
            expect(subject.icon).toBe("step-complete");
        });
    });

    describe("WizardStepComponent title", () => {
        let fixture: ComponentFixture<WizardStepComponent>;

        beforeEach(() => {
            TestBed.configureTestingModule({
                imports: [CommonModule],
                declarations: [WizardStepComponent],
                schemas: [NO_ERRORS_SCHEMA],
            });
            fixture = TestBed.createComponent(WizardStepComponent);
        });

        it("exposes a heading only when the step title is non-empty", () => {
            const getHeading = (): HTMLElement | null =>
                fixture.nativeElement.querySelector(
                    "h2.nui-wizard__step-title"
                );

            fixture.detectChanges();
            expect(getHeading()).toBeNull();

            fixture.componentInstance.title = "  ";
            fixture.detectChanges();
            expect(getHeading()).toBeNull();

            fixture.componentInstance.title = "Select nodes";
            fixture.detectChanges();
            expect(getHeading()?.textContent?.trim()).toBe("Select nodes");

            fixture.componentInstance.title = "";
            fixture.detectChanges();
            expect(getHeading()).toBeNull();
        });
    });
});
