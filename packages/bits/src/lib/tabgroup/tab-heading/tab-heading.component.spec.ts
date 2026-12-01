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

import { TabHeadingComponent } from "./tab-heading.component";

describe("components >", () => {
    describe("tab heading >", () => {
        let componentFixture: ComponentFixture<TabHeadingComponent>;
        let subject: TabHeadingComponent;

        beforeEach(() => {
            TestBed.configureTestingModule({
                declarations: [TabHeadingComponent],
            });
            componentFixture = TestBed.createComponent(TabHeadingComponent);
            subject = componentFixture.componentInstance;
        });

        it("should prove the component instance is created", () => {
            expect(subject).toBeTruthy();
        });

        it("should emit event on calling selectTab()", () => {
            spyOn(subject.selected, "emit");
            subject.selectTab();
            expect(subject.selected.emit).toHaveBeenCalled();
        });

        it("should emit one event when activated with Enter or Space", () => {
            spyOn(subject.selected, "emit");
            componentFixture.detectChanges();

            const tab =
                componentFixture.nativeElement.querySelector("[role='tab']");

            const enterEvent = new KeyboardEvent("keydown", {
                key: "Enter",
                code: "Enter",
                bubbles: true,
                cancelable: true,
            });
            const spaceEvent = new KeyboardEvent("keydown", {
                key: " ",
                code: "Space",
                bubbles: true,
                cancelable: true,
            });
            tab.dispatchEvent(enterEvent);
            tab.dispatchEvent(spaceEvent);

            expect(subject.selected.emit).toHaveBeenCalledTimes(2);
            expect(enterEvent.defaultPrevented).toBeTrue();
            expect(spaceEvent.defaultPrevented).toBeTrue();
        });

        it("should not emit for unrelated or disabled keyboard input", () => {
            spyOn(subject.selected, "emit");
            componentFixture.detectChanges();

            const tab =
                componentFixture.nativeElement.querySelector("[role='tab']");
            tab.dispatchEvent(
                new KeyboardEvent("keydown", {
                    key: "ArrowRight",
                    code: "ArrowRight",
                    bubbles: true,
                })
            );
            componentFixture.componentRef.setInput("disabled", true);
            componentFixture.detectChanges();
            tab.dispatchEvent(
                new KeyboardEvent("keydown", {
                    key: "Enter",
                    code: "Enter",
                    bubbles: true,
                })
            );

            expect(subject.selected.emit).not.toHaveBeenCalled();
        });

        it("should expose the disabled state to assistive technology", () => {
            // setInput() marks the view dirty. Assigning subject.disabled
            // directly would leave the root view clean under Angular 21's
            // zoneless fixtures, so the class.disabled host binding changing
            // between renders would throw NG0100.
            componentFixture.componentRef.setInput("disabled", true);
            componentFixture.detectChanges();

            const tab =
                componentFixture.nativeElement.querySelector("[role='tab']");
            expect(tab.getAttribute("aria-disabled")).toBe("true");

            componentFixture.componentRef.setInput("disabled", false);
            componentFixture.detectChanges();
            expect(tab.getAttribute("aria-disabled")).toBeNull();
        });

        it("should expose an explicit id without assuming a controlled panel", () => {
            subject.tabId = "overview";
            componentFixture.detectChanges();

            const tab =
                componentFixture.nativeElement.querySelector("[role='tab']");
            expect(tab.id).toBe("tab-overview");
            expect(tab.getAttribute("aria-controls")).toBeNull();
        });

        it("should expose an explicitly provided controlled panel", () => {
            subject.tabId = "overview";
            subject.ariaControls = subject.panelId;
            componentFixture.detectChanges();

            const tab =
                componentFixture.nativeElement.querySelector("[role='tab']");
            expect(tab.id).toBe("tab-overview");
            expect(tab.getAttribute("aria-controls")).toBe("panel-overview");
        });

        it("should expose an accessible name when provided", () => {
            subject.ariaLabel = "Settings";
            componentFixture.detectChanges();

            const tab =
                componentFixture.nativeElement.querySelector("[role='tab']");
            expect(tab.getAttribute("aria-label")).toBe("Settings");
        });
    });
});
