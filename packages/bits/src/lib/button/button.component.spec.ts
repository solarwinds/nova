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

import {
    Component,
    CUSTOM_ELEMENTS_SCHEMA,
    DebugElement,
    OnInit,
} from "@angular/core";
import {
    ComponentFixture,
    fakeAsync,
    TestBed,
    tick,
} from "@angular/core/testing";
import { By } from "@angular/platform-browser";

import { ButtonComponent } from "./button.component";
import { ButtonSizeType } from "./public-api";
import { buttonConstants } from "../../constants/button.constants";
import { LoggerService } from "../../services/log-service";

@Component({
    selector: "nui-button-on-button",
    template: ` <button nui-button type="button">Click me!</button> `,
    standalone: false,
})
class TestAppButtonComponent {}

@Component({
    selector: "nui-button-on-button-no-type",
    template: ` <button nui-button>Click me!</button> `,
    standalone: false,
})
class TestAppButtonNoTypeComponent {}

@Component({
    selector: "nui-button-on-div-no-type",
    template: ` <div nui-button>Click me!</div> `,
    standalone: false,
})
class TestAppButtonOnDivNoTypeComponent {}

@Component({
    selector: "nui-button-in-repeater",
    template: `
        <ul>
            <li *ngFor="let label of buttonLabels">
                <button nui-button type="button">{{ label }}</button>
            </li>
        </ul>
    `,
    standalone: false,
})
class TestAppButtonInRepeaterComponent implements OnInit {
    public buttonLabels: string[];
    public ngOnInit(): void {
        this.buttonLabels = ["testText", "testText"];
    }
}

@Component({
    selector: "nui-button-aria-label-host",
    template: `
        <button
            id="native-icon-btn"
            nui-button
            type="button"
            icon="edit"
            aria-label="Edit widget"
        ></button>
        <button
            id="bound-icon-btn"
            nui-button
            type="button"
            icon="edit"
            [attr.aria-label]="dynamicLabel"
        ></button>
        <button
            id="projected-icon-btn"
            nui-button
            type="button"
            aria-label="Clear IP addresses"
        >
            <span class="icon-only"></span>
        </button>
        <button
            id="bound-projected-btn"
            nui-button
            type="button"
            [attr.aria-label]="dynamicProjectedLabel"
        >
            <span class="icon-only"></span>
        </button>
        <button
            id="toggle-input-btn"
            nui-button
            type="button"
            icon="edit"
            [ariaLabel]="toggleInput"
            [attr.aria-label]="'Caller label'"
        ></button>
    `,
    standalone: false,
})
class TestAppButtonAriaLabelComponent {
    public dynamicLabel: string | null = "Dynamic edit";
    public dynamicProjectedLabel: string | null = "Dynamic clear";
    public toggleInput: string | undefined = "Input label";
}

describe("components >", () => {
    describe("button >", () => {
        const SIZE_LARGE = ButtonSizeType.large;

        let fixture: ComponentFixture<TestAppButtonComponent>;
        let subject: ButtonComponent;
        let de: DebugElement;
        let logger: LoggerService;

        beforeEach(() => {
            TestBed.configureTestingModule({
                declarations: [
                    ButtonComponent,
                    TestAppButtonNoTypeComponent,
                    TestAppButtonOnDivNoTypeComponent,
                    TestAppButtonInRepeaterComponent,
                    TestAppButtonAriaLabelComponent,
                    TestAppButtonComponent,
                ],
                schemas: [CUSTOM_ELEMENTS_SCHEMA],
                providers: [LoggerService],
            });
            logger = TestBed.inject(LoggerService);
        });

        describe("input handling logic >", () => {
            beforeEach(() => {
                fixture = TestBed.createComponent(TestAppButtonComponent);
                de = fixture.debugElement;
                subject = de.children[0].componentInstance;
                fixture.detectChanges();
            });
            it("should remap 'iconSize' prop depending on 'size' prop value", () => {
                subject.size = SIZE_LARGE;
                expect(subject.getIconSize()).toEqual(
                    "",
                    "size:" + SIZE_LARGE + " -> empty string"
                );
                subject.size = ButtonSizeType.default;
                expect(subject.getIconSize()).toEqual(
                    "",
                    "size: empty -> empty string"
                );
            });

            it(`should map 'iconColor' to '' if iconColor is not set`, () => {
                expect(subject.iconColor).toEqual("");
            });

            it("should apply only the class for the selected display style", () => {
                const button = fixture.nativeElement.querySelector("button");
                expect(button.classList.contains("btn-default")).toBe(true);
                const displayStyles = [
                    { value: "default", className: "btn-default" },
                    { value: "primary", className: "btn-primary" },
                    { value: "action", className: "btn-action" },
                    { value: "destructive", className: "btn-destructive" },
                    { value: "link", className: "btn-link" },
                ];
                const styleClasses = [
                    "btn-default",
                    "btn-primary",
                    "btn-action",
                    "btn-destructive",
                    "btn-link",
                ];

                displayStyles.forEach(({ value, className }) => {
                    subject.displayStyle = value;
                    fixture.detectChanges();

                    expect(button.classList.contains(className)).toBe(true);
                    expect(
                        styleClasses.filter(styleClass =>
                            button.classList.contains(styleClass)
                        )
                    ).toEqual([className]);
                });
            });
        });

        describe("logging >", () => {
            beforeEach(() => {
                logger = TestBed.inject(LoggerService);
            });
            it(`should log an error for buttons without a type attribute`, () => {
                const errorSpy = jasmine.createSpy("error");
                spyOnProperty(logger, "error", "get").and.returnValue(errorSpy);
                const noTypeFixture = TestBed.createComponent(
                    TestAppButtonNoTypeComponent
                );
                expect(errorSpy).toHaveBeenCalledOnceWith(
                    jasmine.stringMatching(
                        /^No type specified for button element\./
                    ),
                    noTypeFixture.nativeElement.querySelector("button")
                );
            });
            it(`should not log an error for non-buttons without a type attribute`, () => {
                const errorSpy = spyOnProperty(
                    logger,
                    "error",
                    "get"
                ).and.callThrough();
                TestBed.createComponent(TestAppButtonOnDivNoTypeComponent);
                expect(errorSpy).not.toHaveBeenCalled();
            });
            it(`should not log an error for buttons with a type attribute`, () => {
                const errorSpy = spyOnProperty(
                    logger,
                    "error",
                    "get"
                ).and.callThrough();
                fixture = TestBed.createComponent(TestAppButtonComponent);
                expect(errorSpy).not.toHaveBeenCalled();
            });
        });

        describe("inside repeater >", () => {
            beforeEach(() => {
                de = TestBed.createComponent(
                    TestAppButtonInRepeaterComponent
                ).debugElement;
            });
            it(`should have text content`, () => {
                de.queryAll(By.css(".nui-button__content")).forEach(
                    debugElement => {
                        expect(debugElement.nativeElement.textContent).toEqual(
                            "testText"
                        );
                    }
                );
            });
        });

        describe("repeatable >", () => {
            let buttonFixture: ComponentFixture<TestAppButtonComponent>;
            let element: HTMLButtonElement;

            beforeEach(() => {
                buttonFixture = TestBed.createComponent(TestAppButtonComponent);
                const button = buttonFixture.debugElement.query(
                    By.directive(ButtonComponent)
                );
                subject = button.componentInstance;
                subject.isRepeat = true;
                buttonFixture.detectChanges();

                element = button.nativeElement;
            });

            it("stops emitting click after element becomes disabled", fakeAsync(() => {
                const click = spyOn(element, "click").and.callThrough();

                expect(click).not.toHaveBeenCalled();
                element.dispatchEvent(new MouseEvent("mousedown"));

                expect(click).toHaveBeenCalledTimes(0);

                tick(buttonConstants.repeatDelay);
                expect(click).toHaveBeenCalledTimes(1);

                tick(buttonConstants.repeatInterval);
                expect(click).toHaveBeenCalledTimes(2);

                element.disabled = true;
                tick(buttonConstants.repeatInterval);
                expect(click).toHaveBeenCalledTimes(2);
            }));
        });

        describe("accessible label handling >", () => {
            let hostFixture: ComponentFixture<TestAppButtonAriaLabelComponent>;

            const getLabel = (id: string): string | null | undefined =>
                (hostFixture.nativeElement as HTMLElement)
                    .querySelector(id)
                    ?.getAttribute("aria-label");

            beforeEach(() => {
                hostFixture = TestBed.createComponent(
                    TestAppButtonAriaLabelComponent
                );
                hostFixture.detectChanges();
            });

            it("should preserve a static aria-label on icon and projected-icon buttons", () => {
                expect(getLabel("#native-icon-btn")).toBe("Edit widget");
                expect(getLabel("#projected-icon-btn")).toBe(
                    "Clear IP addresses"
                );
            });

            it("should preserve a bound [attr.aria-label] on icon and projected-icon buttons", () => {
                expect(getLabel("#bound-icon-btn")).toBe("Dynamic edit");
                expect(getLabel("#bound-projected-btn")).toBe("Dynamic clear");
            });

            it("should follow changes of a bound [attr.aria-label]", () => {
                hostFixture.componentInstance.dynamicLabel = "Updated edit";
                hostFixture.detectChanges();

                expect(getLabel("#bound-icon-btn")).toBe("Updated edit");
            });

            it("should remove a bound label that becomes null on a projected-icon button", () => {
                hostFixture.componentInstance.dynamicProjectedLabel = null;
                hostFixture.detectChanges();

                expect(getLabel("#bound-projected-btn")).toBeNull();
            });

            it("should restore the caller's label when [ariaLabel] is cleared and re-apply it when set again", () => {
                expect(getLabel("#toggle-input-btn")).toBe("Input label");

                hostFixture.componentInstance.toggleInput = undefined;
                hostFixture.detectChanges();
                expect(getLabel("#toggle-input-btn")).toBe("Caller label");

                hostFixture.componentInstance.toggleInput = "Input again";
                hostFixture.detectChanges();
                expect(getLabel("#toggle-input-btn")).toBe("Input again");
            });

            it("should fall back to the icon name when a bound label becomes blank or null", () => {
                hostFixture.componentInstance.dynamicLabel = "   ";
                hostFixture.detectChanges();
                expect(getLabel("#bound-icon-btn")).toBe("edit");

                hostFixture.componentInstance.dynamicLabel = null;
                hostFixture.detectChanges();
                expect(getLabel("#bound-icon-btn")).toBe("edit");
            });
        });
    });
});
