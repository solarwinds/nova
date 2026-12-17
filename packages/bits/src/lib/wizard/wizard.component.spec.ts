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

import { Component, NO_ERRORS_SCHEMA } from "@angular/core";
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { By } from "@angular/platform-browser";

import { IWizardSelectionEvent } from "./public-api";
import { WizardFooterActionDirective } from "./wizard-footer-action.directive";
import { WizardStepComponent } from "./wizard-step.component";
import { WizardComponent } from "./wizard.component";
import { ButtonComponent } from "../../lib/button/button.component";
import { IconComponent } from "../../lib/icon/icon.component";
import { IconService } from "../../lib/icon/icon.service";
import { LoggerService } from "../../services/log-service";

@Component({
    selector: "nui-test-cmp",
    template: ` <nui-wizard #wizard finishText="Finish">
        <nui-wizard-step [title]="'step1'"></nui-wizard-step>
        <nui-wizard-step
            [title]="'step2'"
            [stepTemplate]="removableStep"></nui-wizard-step>
        <nui-wizard-step [title]="'step3'"></nui-wizard-step>
    </nui-wizard>
    <ng-template #removableStep>
        <button type="button" (click)="wizard.removeStep(1)">
            Remove active step
        </button>
    </ng-template>`,
    standalone: false,
})
class TestWrapperComponent {}

@Component({
    selector: "nui-wizard-footer-test",
    template: `
        <nui-wizard finishText="Finish">
            <nui-wizard-step
                title="First"
                [stepTemplate]="firstStep"></nui-wizard-step>
            <nui-wizard-step
                title="Middle"
                [stepTemplate]="middleStep"></nui-wizard-step>
            <nui-wizard-step
                title="Last"
                [stepTemplate]="lastStep"></nui-wizard-step>
            @if (showHelp) {
            <button nui-button nuiWizardFooterAction type="button">Help</button>
            }
            <button nui-button type="button">Legacy action</button>
            <button
                nui-button
                nuiWizardFooterAction
                type="button"
                disabled>
                Disabled custom
            </button>
        </nui-wizard>
        <ng-template #firstStep>
            <button type="button" id="wizard-body-first">
                First step content
            </button>
        </ng-template>
        <ng-template #middleStep>
            <button type="button">Middle step content</button>
        </ng-template>
        <ng-template #lastStep>
            <button type="button">Last step content</button>
        </ng-template>
    `,
    standalone: false,
})
class WizardFooterTestComponent {
    public showHelp = true;
}

describe("components >", () => {
    describe("wizard >", () => {
        let component: WizardComponent;
        let fixture: ComponentFixture<TestWrapperComponent>;
        beforeEach(() => {
            TestBed.configureTestingModule({
                imports: [IconComponent, WizardFooterActionDirective],
                declarations: [
                    TestWrapperComponent,
                    WizardFooterTestComponent,
                    ButtonComponent,
                    WizardComponent,
                    WizardStepComponent,
                ],
                schemas: [NO_ERRORS_SCHEMA],
                providers: [IconService, LoggerService],
            });
        });

        beforeEach(() => {
            fixture = TestBed.createComponent(TestWrapperComponent);
            component = fixture.debugElement.children[0].componentInstance;
            fixture.detectChanges();
        });

        describe("footer actions >", () => {
            let footerFixture: ComponentFixture<WizardFooterTestComponent>;
            let footerTestComponent: WizardFooterTestComponent;
            let footerWizard: WizardComponent;

            function createFooterFixture(): void {
                footerFixture = TestBed.createComponent(
                    WizardFooterTestComponent
                );
                footerTestComponent = footerFixture.componentInstance;
                footerFixture.detectChanges();
                footerWizard = footerFixture.debugElement.query(
                    By.directive(WizardComponent)
                ).componentInstance;
            }

            const footerButtons = (): HTMLButtonElement[] =>
                Array.from(
                    footerFixture.nativeElement.querySelectorAll(
                        ".nui-wizard__footer button"
                    )
                );

            const tabbableFooterButtonNames = (): string[] =>
                footerButtons()
                    .filter(button => !button.disabled && button.tabIndex >= 0)
                    .map(button => button.textContent!.trim());

            const footerButtonNames = (): string[] =>
                footerButtons().map(button => button.textContent!.trim());

            const sendTabKey = (
                button: HTMLButtonElement,
                shiftKey = false
            ): KeyboardEvent => {
                const event = new KeyboardEvent("keydown", {
                    key: "Tab",
                    code: "Tab",
                    shiftKey,
                    bubbles: true,
                    cancelable: true,
                });
                button.dispatchEvent(event);
                return event;
            };

            beforeEach(() => createFooterFixture());

            it("orders custom actions before Cancel on the first, middle, and last steps", () => {
                expect(footerButtonNames()).toEqual([
                    "Help",
                    "Legacy action",
                    "Disabled custom",
                    "Cancel",
                    "Next",
                ]);
                expect(tabbableFooterButtonNames()).toEqual([
                    "Help",
                    "Legacy action",
                    "Cancel",
                    "Next",
                ]);

                footerWizard.onNextClick();
                footerFixture.detectChanges();
                expect(footerButtonNames()).toEqual([
                    "Help",
                    "Legacy action",
                    "Disabled custom",
                    "Cancel",
                    "Back",
                    "Next",
                ]);
                expect(tabbableFooterButtonNames()).toEqual([
                    "Help",
                    "Legacy action",
                    "Cancel",
                    "Back",
                    "Next",
                ]);

                footerWizard.onNextClick();
                footerFixture.detectChanges();
                expect(footerButtonNames()).toEqual([
                    "Help",
                    "Legacy action",
                    "Disabled custom",
                    "Cancel",
                    "Back",
                    "Finish",
                ]);
                expect(tabbableFooterButtonNames()).toEqual([
                    "Help",
                    "Legacy action",
                    "Cancel",
                    "Back",
                    "Finish",
                ]);

                expect(
                    footerButtons().some(button => button.tabIndex > 0)
                ).toBeFalse();
            });

            it("updates the footer tab order when a custom action is shown or hidden", () => {
                footerTestComponent.showHelp = false;
                footerFixture.detectChanges();
                expect(tabbableFooterButtonNames()).toEqual([
                    "Legacy action",
                    "Cancel",
                    "Next",
                ]);

                footerTestComponent.showHelp = true;
                footerFixture.detectChanges();
                expect(tabbableFooterButtonNames()).toEqual([
                    "Help",
                    "Legacy action",
                    "Cancel",
                    "Next",
                ]);
            });

            it("skips disabled custom actions and busy navigation actions", () => {
                expect(tabbableFooterButtonNames()).toEqual([
                    "Help",
                    "Legacy action",
                    "Cancel",
                    "Next",
                ]);
                expect(
                    footerButtons().find(button =>
                        button.textContent?.includes("Disabled custom")
                    )?.disabled
                ).toBeTrue();

                for (let stepIndex = 0; stepIndex < 3; stepIndex++) {
                    footerWizard.navigationControl.next({
                        busyState: { busy: true },
                        allowStepChange: false,
                    });
                    footerFixture.detectChanges();

                    expect(tabbableFooterButtonNames()).toEqual([
                        "Help",
                        "Legacy action",
                        "Cancel",
                    ]);
                    expect(
                        footerButtons()
                            .filter(button =>
                                ["Back", "Next", "Finish"].includes(
                                    button.textContent!.trim()
                                )
                            )
                            .every(button => button.tabIndex === -1)
                    ).toBeTrue();

                    footerWizard.navigationControl.next({
                        busyState: { busy: false },
                        allowStepChange: true,
                    });
                    if (stepIndex < 2) {
                        footerWizard.onNextClick();
                    }
                    footerFixture.detectChanges();
                }
            });

            it("does not trap Tab or Shift+Tab in the footer", () => {
                const buttons = footerButtons();
                const helpButton = buttons.find(button =>
                    button.textContent?.includes("Help")
                )!;
                const nextButton = buttons.find(button =>
                    button.textContent?.includes("Next")
                )!;
                const bodyButton = footerFixture.nativeElement.querySelector(
                    "#wizard-body-first"
                ) as HTMLButtonElement;

                expect(tabbableFooterButtonNames().reverse()).toEqual([
                    "Next",
                    "Cancel",
                    "Legacy action",
                    "Help",
                ]);
                expect(bodyButton.compareDocumentPosition(helpButton)).toBe(
                    Node.DOCUMENT_POSITION_FOLLOWING
                );
                expect(
                    sendTabKey(helpButton, true).defaultPrevented
                ).toBeFalse();
                expect(sendTabKey(nextButton).defaultPrevented).toBeFalse();
            });
        });

        it("should preserve external focus during initial rendering", () => {
            const opener = document.createElement("button");
            document.body.appendChild(opener);
            opener.focus();
            const initialFixture =
                TestBed.createComponent(TestWrapperComponent);

            try {
                initialFixture.detectChanges();

                expect(document.activeElement).toBe(opener);
            } finally {
                initialFixture.destroy();
                opener.remove();
            }
        });

        describe("selectionChange >", () => {
            it("should notify with updated IWizardSelectionEvent", () => {
                spyOn(component.selectionChange, "emit");
                const selectEventMock = {
                    selectedIndex: 0,
                    selectedStep: component.steps.toArray()[0],
                    previouslySelectedStep: component.steps.toArray()[0],
                    previouslySelectedIndex: 0,
                } as IWizardSelectionEvent;

                component.selectStep(component.steps.toArray()[0]);
                expect(component.selectionChange.emit).toHaveBeenCalledWith(
                    selectEventMock
                );
            });
        });

        describe("selectStep >", () => {
            it("should select wizard step", () => {
                component.onNextClick();
                component.selectStep(component.steps.toArray()[0]);
                expect(component.steps.toArray()[0].active).toBeTruthy();
            });
        });

        describe("addStepDynamic >", () => {
            it("should add wizard step to wizard", () => {
                component.addStepDynamic(component.steps.toArray()[0], 1);
                expect(component.steps.toArray().length).toBe(4);
            });
        });

        describe("disableStep >", () => {
            it("should disable wizard step", () => {
                component.disableStep(component.steps.toArray()[0]);
                expect(component.steps.toArray()[0].disabled).toBeTruthy();
            });
        });

        describe("enableStep >", () => {
            it("should enable wizard step", () => {
                component.hideStep(component.steps.toArray()[0]);
                expect(component.steps.toArray()[0].disabled).toBeFalsy();
            });
        });

        describe("hideStep >", () => {
            it("keeps the active panel named when its header is hidden and restores the reference", () => {
                const step = component.steps.toArray()[0];
                expect(component.currentStep).toBe(step);
                component.hideStep(step);
                fixture.detectChanges();

                const panel: HTMLElement =
                    fixture.nativeElement.querySelector("[role=tabpanel]");
                expect(component.currentStep).toBe(step);
                expect(
                    fixture.nativeElement.querySelector(`[id="${step.stepId}"]`)
                ).toBeNull();
                expect(panel.getAttribute("aria-labelledby")).toBeNull();
                expect(panel.getAttribute("aria-label")).toBe(step.title);

                component.showStep(step);
                fixture.detectChanges();

                expect(panel.getAttribute("aria-label")).toBeNull();
                expect(panel.getAttribute("aria-labelledby")).toBe(step.stepId);
                expect(
                    fixture.nativeElement.querySelector(`[id="${step.stepId}"]`)
                ).not.toBeNull();
            });

            it("should exclude the whole hidden header and restore its relationships", () => {
                const step = component.steps.toArray()[1];
                const originalId = step.stepId;

                component.hideStep(step);
                fixture.detectChanges();

                expect(
                    fixture.nativeElement.querySelectorAll("[role=tab]").length
                ).toBe(2);
                expect(
                    fixture.nativeElement.querySelector(`[id="${originalId}"]`)
                ).toBeNull();
                expect(component.steps.toArray()[1]).toBe(step);
                expect(component.steps.length).toBe(3);

                component.showStep(step);
                fixture.detectChanges();

                const header: HTMLElement = fixture.nativeElement.querySelector(
                    `[id="${originalId}"]`
                );
                expect(
                    fixture.nativeElement.querySelectorAll("[role=tab]").length
                ).toBe(3);
                expect(header.textContent).toContain("step2");
                expect(header.getAttribute("aria-controls")).toBe(step.panelId);
                expect(component.steps.toArray()[1]).toBe(step);
            });

            it("should hide wizard step", () => {
                component.hideStep(component.steps.toArray()[0]);
                expect(component.steps.toArray()[0].hidden).toBeTruthy();
            });
        });

        describe("showStep >", () => {
            it("should make wizard step is visible", () => {
                component.showStep(component.steps.toArray()[0]);
                expect(component.steps.toArray()[0].hidden).toBeFalsy();
            });
        });

        describe("goToStep >", () => {
            it("should go to wizard step which pass as parameter", () => {
                component.goToStep(1);
                expect(component.steps.toArray()[1].active).toBeTruthy();
            });
        });

        describe("next >", () => {
            it("should notify on Next button click", () => {
                spyOn(component.next, "emit");

                component.onNextClick();
                expect(component.next.emit).toHaveBeenCalled();
            });

            it("should move to next wizard step", () => {
                const nextButton: HTMLButtonElement =
                    fixture.nativeElement.querySelector(
                        ".nui-wizard__next-button"
                    );
                nextButton.focus();
                component.onNextClick();
                fixture.detectChanges();
                expect(component.currentStep).toBe(
                    component.steps.toArray()[1]
                );
                expect(document.activeElement).toBe(
                    fixture.nativeElement.querySelector(
                        "[role='tab'][aria-selected='true']"
                    )
                );
            });

            it("should move to next step only after delay (simulating long action on exit step)", () => {
                const nextButton: HTMLButtonElement =
                    fixture.nativeElement.querySelector(
                        ".nui-wizard__next-button"
                    );
                nextButton.focus();
                component.navigationControl.next({
                    busyState: { busy: false },
                    allowStepChange: false,
                });
                component.onNextClick();
                fixture.detectChanges();
                expect(component.currentStep).toBe(
                    component.steps.toArray()[0]
                );
                expect(document.activeElement).toBe(nextButton);
                component.navigationControl.next({
                    busyState: { busy: false },
                    allowStepChange: true,
                });
                fixture.detectChanges();
                expect(component.currentStep).toBe(
                    component.steps.toArray()[1]
                );
                expect(document.activeElement).toBe(
                    fixture.nativeElement.querySelector(
                        "[role='tab'][aria-selected='true']"
                    )
                );
            });

            it("should preserve external focus handed off by a selectionChange subscriber", () => {
                const outside = document.createElement("button");
                document.body.appendChild(outside);
                const subscription = component.selectionChange.subscribe(() =>
                    outside.focus()
                );

                try {
                    fixture.nativeElement
                        .querySelector(".nui-wizard__next-button")
                        .focus();
                    component.onNextClick();
                    expect(document.activeElement).toBe(outside);
                    fixture.detectChanges();

                    expect(component.currentStep).toBe(
                        component.steps.toArray()[1]
                    );
                    expect(document.activeElement).toBe(outside);
                } finally {
                    subscription.unsubscribe();
                    outside.remove();
                }
            });

            it("should leave focus alone when the step changes while focus is outside the wizard", () => {
                const outside = document.createElement("button");
                document.body.appendChild(outside);

                try {
                    outside.focus();
                    component.onNextClick();
                    fixture.detectChanges();

                    expect(component.currentStep).toBe(
                        component.steps.toArray()[1]
                    );
                    expect(document.activeElement).toBe(outside);
                } finally {
                    outside.remove();
                }
            });

            it("should expose visually-hidden Completed text on completed inactive steps", () => {
                component.steps.toArray()[0].complete = true;
                component.onNextClick();
                fixture.detectChanges();

                const stepTabs: NodeListOf<HTMLElement> =
                    fixture.nativeElement.querySelectorAll(
                        ".nui-wizard__header-step"
                    );
                expect(
                    stepTabs[0]
                        .querySelector(".cdk-visually-hidden")
                        ?.textContent?.trim()
                ).toBe("Completed");
                expect(
                    stepTabs[1].querySelector(".cdk-visually-hidden")
                ).toBeNull();

                component.steps.toArray()[1].complete = true;
                fixture.detectChanges();
                expect(
                    stepTabs[1].querySelector(".cdk-visually-hidden")
                ).toBeNull();
            });
        });

        describe("cancel >", () => {
            it("should notify on Cancel button click", () => {
                spyOn(component.cancel, "emit");

                component.onCancelClick();
                expect(component.cancel.emit).toHaveBeenCalled();
            });
        });

        describe("finish >", () => {
            it("should notify on Finish button click", () => {
                spyOn(component.finish, "emit");

                component.onFinishClick();
                expect(component.finish.emit).toHaveBeenCalled();
            });
        });

        describe("onBackClick >", () => {
            it("should move to previous wizard step", () => {
                component.onNextClick();
                fixture.detectChanges();
                const backButton: HTMLButtonElement =
                    fixture.nativeElement.querySelector(
                        ".nui-wizard__back-button"
                    );
                backButton.focus();

                component.onBackClick();
                fixture.detectChanges();
                expect(component.currentStep).toBe(
                    component.steps.toArray()[0]
                );
                expect(document.activeElement).toBe(
                    fixture.nativeElement.querySelector(
                        "[role='tab'][aria-selected='true']"
                    )
                );
            });

            it("should notify on Back button click", () => {
                spyOn(component.back, "emit");

                component.onNextClick();
                component.onBackClick();
                expect(component.back.emit).toHaveBeenCalled();
            });
        });

        describe("constant height >", () => {
            it("should set height of wizard body container to 200px", () => {
                component.bodyContainerHeight = "200px";
                fixture.detectChanges();
                const wizardBodyContainer = fixture.debugElement.query(
                    By.css(".nui-wizard__container")
                ).nativeElement;
                expect(wizardBodyContainer.style.height).toEqual("200px");
            });

            it("should apply show-scroll class", () => {
                component.enableScroll = true;
                fixture.detectChanges();
                const wizardBodyContainer = fixture.debugElement.query(
                    By.css(".nui-wizard__container")
                ).nativeElement;
                expect(wizardBodyContainer.classList).toContain("show-scroll");
            });

            it("should dynamically change height when input changes", () => {
                component.bodyContainerHeight = "200px";
                fixture.detectChanges();
                const wizardBodyContainer = fixture.debugElement.query(
                    By.css(".nui-wizard__container")
                ).nativeElement;
                expect(wizardBodyContainer.style.height).toEqual("200px");
                component.bodyContainerHeight = "300px";
                fixture.detectChanges();
                expect(wizardBodyContainer.style.height).toEqual("300px");
            });

            it("should accept different CSS units", () => {
                component.bodyContainerHeight = "5vh";
                fixture.detectChanges();
                const wizardBodyContainer = fixture.debugElement.query(
                    By.css(".nui-wizard__container")
                ).nativeElement;
                expect(wizardBodyContainer.style.height).toEqual("5vh");
                component.bodyContainerHeight = "10%";
                fixture.detectChanges();
                expect(wizardBodyContainer.style.height).toEqual("10%");
            });
        });

        describe("remove step >", () => {
            function removeFocusedStepWhilePaused(): void {
                component.addStepDynamic(component.steps.toArray()[1], 1);
                const dynamicStep = component.steps.toArray()[1];
                component.selectStep(dynamicStep);
                fixture.detectChanges();
                const removeButton: HTMLButtonElement = fixture.debugElement
                    .queryAll(By.directive(WizardStepComponent))
                    .find(step => step.componentInstance === dynamicStep)!
                    .nativeElement.querySelector("button");
                removeButton.focus();
                component.navigationControl.next({
                    busyState: { busy: false },
                    allowStepChange: false,
                });

                removeButton.click();
                fixture.detectChanges();

                expect(removeButton.isConnected).toBeFalse();
                expect(document.activeElement).toBe(document.body);
                expect(component.currentStep).toBe(dynamicStep);
            }

            it("should not remove step if index less 1", () => {
                const length = component.steps.toArray().length;

                component.removeStep(0);
                expect(component.steps.toArray().length).toEqual(length);
            });

            it("should remove step by index", () => {
                const length = component.steps.toArray().length;

                component.removeStep(2);
                expect(component.steps.toArray().length).toEqual(length - 1);
            });

            it("should call steps reset method", () => {
                const spy = spyOn(component.steps, "reset");

                component.removeStep(2);
                expect(spy).toHaveBeenCalled();
            });

            it("should call onBackClick method when remove selected", () => {
                const index = 1;
                const spy = spyOn(component, "onBackClick");
                const toSelectStep = component.steps.toArray()[index];

                component.selectStep(toSelectStep);
                component.removeStep(index);
                expect(spy).toHaveBeenCalled();
            });

            it("should move focus to the selected step header when the active step is removed", () => {
                component.selectStep(component.steps.toArray()[1]);
                fixture.detectChanges();
                const backButton: HTMLButtonElement =
                    fixture.nativeElement.querySelector(
                        ".nui-wizard__back-button"
                    );
                backButton.focus();

                component.removeStep(1);
                fixture.detectChanges();

                expect(component.currentStep).toBe(
                    component.steps.toArray()[0]
                );
                expect(document.activeElement).toBe(
                    fixture.nativeElement.querySelector(
                        "[role='tab'][aria-selected='true']"
                    )
                );
            });

            it("should restore header focus after paused navigation removes the focused step content", () => {
                removeFocusedStepWhilePaused();

                component.navigationControl.next({
                    busyState: { busy: false },
                    allowStepChange: true,
                });
                fixture.detectChanges();

                expect(component.currentStep).toBe(component.steps.first);
                expect(document.activeElement).toBe(
                    fixture.nativeElement.querySelector(
                        "[role='tab'][aria-selected='true']"
                    )
                );
            });

            it("should preserve focus moved outside after the paused step is removed", () => {
                removeFocusedStepWhilePaused();
                const outside = document.createElement("button");
                document.body.appendChild(outside);

                try {
                    outside.focus();
                    component.navigationControl.next({
                        busyState: { busy: false },
                        allowStepChange: true,
                    });
                    fixture.detectChanges();

                    expect(component.currentStep).toBe(component.steps.first);
                    expect(document.activeElement).toBe(outside);
                } finally {
                    outside.remove();
                }
            });

            it("should discard removal focus recovery when pending navigation is superseded", () => {
                removeFocusedStepWhilePaused();
                const otherStep = component.steps.toArray()[1];
                otherStep.disabled = false;
                component.selectStep(otherStep);
                component.selectStep(component.steps.first);

                component.navigationControl.next({
                    busyState: { busy: false },
                    allowStepChange: true,
                });
                fixture.detectChanges();

                expect(component.currentStep).toBe(component.steps.first);
                expect(document.activeElement).toBe(document.body);
            });

            it("should restore header focus when the focused remove button is destroyed with the active step content", () => {
                const dynamicStep = component.addStepDynamic(
                    component.steps.toArray()[1],
                    1
                );
                component.selectStep(component.steps.toArray()[1]);
                fixture.detectChanges();
                const removeButton: HTMLButtonElement = fixture.debugElement
                    .queryAll(By.directive(WizardStepComponent))
                    .find(step => step.componentInstance === dynamicStep)!
                    .nativeElement.querySelector("button");
                removeButton.focus();
                expect(document.activeElement).toBe(removeButton);

                removeButton.click();
                fixture.detectChanges();

                expect(removeButton.isConnected).toBeFalse();
                expect(document.activeElement).toBe(
                    fixture.nativeElement.querySelector(
                        "[role='tab'][aria-selected='true']"
                    )
                );
            });
        });

        describe("reset resetStep >", () => {
            it("should reset step statuses", () => {
                const firstStep = component.steps.get(0) as WizardStepComponent;
                const stepToReset = component.steps.get(
                    1
                ) as WizardStepComponent;

                component.selectStep(stepToReset);
                component.selectStep(firstStep);
                component.resetStep(stepToReset);

                expect(stepToReset.visited).toBeFalse();
                expect(stepToReset.complete).toBeFalse();
                expect(stepToReset.icon).toEqual("step");
            });

            it("should reset 'complete' status for previous step", () => {
                const firstStep = component.steps.get(0) as WizardStepComponent;
                const stepToReset = component.steps.get(
                    1
                ) as WizardStepComponent;

                component.selectStep(stepToReset);
                component.selectStep(firstStep);
                component.resetStep(stepToReset);

                expect(firstStep.complete).toBeFalse();
            });

            it("should reset step statuses for next step", () => {
                const firstStep = component.steps.get(0) as WizardStepComponent;
                const stepToReset = component.steps.get(
                    1
                ) as WizardStepComponent;
                const nextStep = component.steps.get(2) as WizardStepComponent;

                component.selectStep(stepToReset);
                component.selectStep(firstStep);
                component.selectStep(nextStep);
                component.resetStep(stepToReset);

                expect(nextStep.visited).toBeFalse();
                expect(nextStep.complete).toBeFalse();
                expect(nextStep.icon).toEqual("step");
            });
        });
    });
});
