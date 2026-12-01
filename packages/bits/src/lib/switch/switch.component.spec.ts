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

import { ChangeDetectorRef, Component } from "@angular/core";
import {
    ComponentFixture,
    fakeAsync,
    TestBed,
    tick,
} from "@angular/core/testing";

import { SwitchComponent } from "./switch.component";
import { NuiSwitchModule } from "./switch.module";
import { NuiFormFieldModule } from "../form-field/form-field.module";

import createSpy = jasmine.createSpy;
import Spy = jasmine.Spy;

@Component({
    template: `<nui-switch id="public-switch-id" [tabIndex]="tabIndex" [disabled]="disabled"
        >Refresh widget</nui-switch
    >`,
    imports: [NuiSwitchModule],
})
class SwitchHostComponent {
    public tabIndex = 0;
    public disabled = false;
}

@Component({
    template: `
        <nui-form-field [caption]="caption">
            <nui-switch [ariaLabel]="label">{{ content }}</nui-switch>
        </nui-form-field>
    `,
    // eslint-disable-next-line @angular-eslint/prefer-standalone -- TestBed declares this host component in an NgModule.
    standalone: false,
})
class SwitchFormFieldHostComponent {
    public caption = "Notifications";
    public content = "Email alerts";
    public label = "";
}

describe("switch in a form field", () => {
    it("references matching caption and projected text only once", fakeAsync(() => {
        TestBed.configureTestingModule({
            declarations: [SwitchComponent, SwitchFormFieldHostComponent],
            imports: [NuiFormFieldModule],
        });
        const fixture = TestBed.createComponent(SwitchFormFieldHostComponent);
        const host = fixture.componentInstance;
        host.caption = "  EMAIL   ALERTS\n";
        host.content = "Email alerts ";
        fixture.detectChanges();
        tick();
        fixture.detectChanges();

        const bar = fixture.nativeElement.querySelector(
            ".nui-switch__bar"
        ) as HTMLElement;
        const caption = fixture.nativeElement.querySelector(
            ".nui-form-field__control-label"
        ) as HTMLLabelElement;
        const label = fixture.nativeElement.querySelector(
            ".nui-switch__label"
        ) as HTMLElement;
        const bothIds = `${caption.id} ${label.id}`;
        expect(bar.getAttribute("aria-labelledby")).toBe(label.id);

        host.caption = "Notifications";
        fixture.changeDetectorRef.markForCheck();
        fixture.detectChanges();
        tick();
        fixture.detectChanges();
        expect(bar.getAttribute("aria-labelledby")).toBe(bothIds);

        host.caption = "\t email alerts ";
        fixture.changeDetectorRef.markForCheck();
        fixture.detectChanges();
        tick();
        fixture.detectChanges();
        expect(bar.getAttribute("aria-labelledby")).toBe(label.id);

        host.content = "";
        fixture.changeDetectorRef.markForCheck();
        fixture.detectChanges();
        tick();
        fixture.detectChanges();
        expect(bar.getAttribute("aria-labelledby")).toBe(caption.id);

        host.content = "  EMAIL\tALERTS ";
        fixture.changeDetectorRef.markForCheck();
        fixture.detectChanges();
        tick();
        fixture.detectChanges();
        expect(bar.getAttribute("aria-labelledby")).toBe(label.id);
    }));

    it("updates the automatic name as the caption and projected text change", fakeAsync(() => {
        TestBed.configureTestingModule({
            declarations: [SwitchComponent, SwitchFormFieldHostComponent],
            imports: [NuiFormFieldModule],
        });
        const fixture = TestBed.createComponent(SwitchFormFieldHostComponent);
        fixture.detectChanges();
        tick();
        fixture.detectChanges();

        const bar = fixture.nativeElement.querySelector(
            ".nui-switch__bar"
        ) as HTMLElement;
        const caption = fixture.nativeElement.querySelector(
            ".nui-form-field__control-label"
        ) as HTMLLabelElement;
        const label = fixture.nativeElement.querySelector(
            ".nui-switch__label"
        ) as HTMLElement;
        expect(bar.getAttribute("aria-label")).toBeNull();
        expect(bar.getAttribute("aria-labelledby")).toBe(
            `${caption.id} ${label.id}`
        );

        fixture.componentInstance.content = "";
        fixture.changeDetectorRef.markForCheck();
        fixture.detectChanges();
        expect(bar.getAttribute("aria-labelledby")).toBe(caption.id);

        fixture.componentInstance.caption = "";
        fixture.changeDetectorRef.markForCheck();
        fixture.detectChanges();
        tick();
        fixture.detectChanges();
        expect(bar.getAttribute("aria-labelledby")).toBeNull();
        expect(bar.getAttribute("aria-label")).toBe("Switch");

        fixture.componentInstance.content = "Email alerts";
        fixture.changeDetectorRef.markForCheck();
        fixture.detectChanges();
        expect(bar.getAttribute("aria-label")).toBeNull();
        expect(bar.getAttribute("aria-labelledby")).toBe(label.id);
    }));

    it("lets an explicit name override the caption and projected text until cleared", fakeAsync(() => {
        TestBed.configureTestingModule({
            declarations: [SwitchComponent, SwitchFormFieldHostComponent],
            imports: [NuiFormFieldModule],
        });
        const fixture = TestBed.createComponent(SwitchFormFieldHostComponent);
        fixture.componentInstance.label = "Notifications Email alerts by email";
        fixture.detectChanges();
        tick();
        fixture.detectChanges();

        const bar = fixture.nativeElement.querySelector(
            ".nui-switch__bar"
        ) as HTMLElement;
        const caption = fixture.nativeElement.querySelector(
            ".nui-form-field__control-label"
        ) as HTMLLabelElement;
        const label = fixture.nativeElement.querySelector(
            ".nui-switch__label"
        ) as HTMLElement;
        expect(bar.getAttribute("aria-label")).toBe(
            "Notifications Email alerts by email"
        );
        expect(bar.getAttribute("aria-labelledby")).toBeNull();

        fixture.componentInstance.label = "";
        fixture.changeDetectorRef.markForCheck();
        fixture.detectChanges();
        expect(bar.getAttribute("aria-label")).toBeNull();
        expect(bar.getAttribute("aria-labelledby")).toBe(
            `${caption.id} ${label.id}`
        );

        fixture.componentInstance.label = "Notifications Email alerts custom";
        fixture.componentInstance.caption = "";
        fixture.changeDetectorRef.markForCheck();
        fixture.detectChanges();
        tick();
        fixture.detectChanges();
        expect(bar.getAttribute("aria-label")).toBe(
            "Notifications Email alerts custom"
        );
        expect(bar.getAttribute("aria-labelledby")).toBeNull();
    }));
});

describe("components >", () => {
    describe("switch >", () => {
        let switchFixture: ComponentFixture<SwitchComponent>;
        let nuiSwitch: SwitchComponent;
        let valueChange: Spy;
        let touched: Spy;

        beforeEach(() => {
            TestBed.configureTestingModule({
                imports: [NuiSwitchModule, SwitchHostComponent],
                providers: [ChangeDetectorRef],
            });

            switchFixture = TestBed.createComponent(SwitchComponent);
            nuiSwitch = switchFixture.componentInstance;

            valueChange = createSpy("valueChange");
            nuiSwitch.valueChange.subscribe(valueChange);
            touched = createSpy("touched");
            nuiSwitch.registerOnTouched(touched);
        });

        describe("toggle >", () => {
            it("should toggle", () => {
                nuiSwitch.value = true;

                nuiSwitch.toggle();
                expect(valueChange).toHaveBeenCalledWith(false);
                expect(touched).toHaveBeenCalledTimes(1);

                nuiSwitch.value = false;
                nuiSwitch.toggle();
                expect(valueChange).toHaveBeenCalledWith(true);
                expect(touched).toHaveBeenCalledTimes(2);
            });

            it("should not toggle when inactive", () => {
                nuiSwitch.value = true;
                nuiSwitch.setDisabledState(true);

                nuiSwitch.toggle();
                expect(valueChange).not.toHaveBeenCalled();
                expect(touched).not.toHaveBeenCalled();
            });
        });

        describe("accessibility >", () => {
            it("should keep a standalone switch in the tab order by default", () => {
                switchFixture.detectChanges();

                const switchBar: HTMLElement =
                    switchFixture.nativeElement.querySelector(
                        ".nui-switch__bar"
                    );
                expect(switchBar.tabIndex).toBe(0);
            });

            for (const tabIndex of [0, -1]) {
                it(`should restore tabIndex=${tabIndex} when re-enabled`, () => {
                    const hostFixture =
                        TestBed.createComponent(SwitchHostComponent);
                    hostFixture.componentInstance.tabIndex = tabIndex;
                    hostFixture.detectChanges();
                    const switchBar: HTMLElement =
                        hostFixture.nativeElement.querySelector(
                            ".nui-switch__bar"
                        );
                    expect(switchBar.tabIndex).toBe(tabIndex);

                    hostFixture.componentInstance.disabled = true;
                    hostFixture.changeDetectorRef.markForCheck();
                    hostFixture.detectChanges();
                    expect(switchBar.tabIndex).toBe(-1);

                    hostFixture.componentInstance.disabled = false;
                    hostFixture.changeDetectorRef.markForCheck();
                    hostFixture.detectChanges();
                    expect(switchBar.tabIndex).toBe(tabIndex);
                });
            }

            it("should set aria-labelledby when a projected label is provided", () => {
                const hostFixture =
                    TestBed.createComponent(SwitchHostComponent);
                hostFixture.detectChanges();

                const switchBar = hostFixture.nativeElement.querySelector(
                    ".nui-switch__bar"
                ) as HTMLElement;
                const label = hostFixture.nativeElement.querySelector(
                    ".nui-switch__label"
                ) as HTMLElement;

                expect(switchBar.getAttribute("aria-label")).toBeNull();
                expect(switchBar.getAttribute("aria-labelledby")).toBe(
                    label.getAttribute("id")
                );
                expect(label.getAttribute("id")).toContain("nui-switch-label-");
            });

            it("should set aria-label when ariaLabel is provided", () => {
                nuiSwitch.ariaLabel = "Refresh widget periodically";
                switchFixture.detectChanges();

                const switchBar = switchFixture.nativeElement.querySelector(
                    ".nui-switch__bar"
                ) as HTMLElement;

                expect(switchBar.getAttribute("aria-label")).toBe(
                    "Refresh widget periodically"
                );
                expect(switchBar.getAttribute("aria-labelledby")).toBeNull();
            });

            it("should keep the public id on the host element only", () => {
                const hostFixture =
                    TestBed.createComponent(SwitchHostComponent);
                hostFixture.detectChanges();

                const host = hostFixture.nativeElement.querySelector(
                    "nui-switch"
                ) as HTMLElement;
                const switchBar = hostFixture.nativeElement.querySelector(
                    ".nui-switch__bar"
                ) as HTMLElement;

                expect(host.id).toBe("public-switch-id");
                expect(switchBar.id).toBe("");
                expect(
                    hostFixture.nativeElement.querySelectorAll(
                        "#public-switch-id"
                    ).length
                ).toBe(1);
            });

            it("should use a fallback name without projected content", () => {
                switchFixture.detectChanges();

                const switchBar = switchFixture.nativeElement.querySelector(
                    ".nui-switch__bar"
                ) as HTMLElement;

                expect(switchBar.getAttribute("aria-label")).toBe("Switch");
                expect(switchBar.getAttribute("aria-labelledby")).toBeNull();
            });

            it("should toggle with Enter and Space", () => {
                switchFixture.detectChanges();
                const switchBar = switchFixture.nativeElement.querySelector(
                    ".nui-switch__bar"
                ) as HTMLElement;

                switchBar.dispatchEvent(
                    new KeyboardEvent("keydown", {
                        key: "Enter",
                        bubbles: true,
                    })
                );
                expect(nuiSwitch.value).toBeTrue();

                switchBar.dispatchEvent(
                    new KeyboardEvent("keydown", {
                        key: " ",
                        bubbles: true,
                    })
                );
                expect(nuiSwitch.value).toBeFalse();
            });
        });

        describe("keyboard interaction >", () => {
            let switchBar: HTMLElement;

            beforeEach(() => {
                nuiSwitch.value = false;
                switchFixture.detectChanges();
                switchBar = switchFixture.nativeElement.querySelector(
                    ".nui-switch__bar"
                ) as HTMLElement;
            });

            it("should toggle when Space is pressed (keydown)", () => {
                switchBar.dispatchEvent(
                    new KeyboardEvent("keydown", {
                        key: " ",
                        code: "Space",
                        bubbles: true,
                    })
                );
                expect(valueChange).toHaveBeenCalledWith(true);
            });

            it("should toggle when Enter is pressed (keydown)", () => {
                switchBar.dispatchEvent(
                    new KeyboardEvent("keydown", {
                        key: "Enter",
                        code: "Enter",
                        bubbles: true,
                    })
                );
                expect(valueChange).toHaveBeenCalledWith(true);
            });

            it("should NOT toggle when disabled and Space is pressed", () => {
                nuiSwitch.setDisabledState(true);
                switchBar.dispatchEvent(
                    new KeyboardEvent("keydown", {
                        key: " ",
                        code: "Space",
                        bubbles: true,
                    })
                );
                expect(valueChange).not.toHaveBeenCalled();
            });
        });
    });
});
