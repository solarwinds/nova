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
    Input,
    NO_ERRORS_SCHEMA,
    TRANSLATIONS,
    TRANSLATIONS_FORMAT,
} from "@angular/core";
import { By } from "@angular/platform-browser";
import noop from "lodash/noop";
import {
    ComponentFixture,
    fakeAsync,
    flush,
    TestBed,
} from "@angular/core/testing";

import { IToolbarSelectionState, ToolbarItemType } from "./public-api";
import { ToolbarGroupComponent } from "./toolbar-group.component";
import { ToolbarItemComponent } from "./toolbar-item.component";
import { ToolbarKeyboardService } from "./toolbar-keyboard.service";
import { ToolbarSplitterComponent } from "./toolbar-splitter.component";
import { ToolbarComponent } from "./toolbar.component";
import { KEYBOARD_CODE } from "../../constants/keycode.constants";
import { ButtonComponent } from "../../lib/button/button.component";
import { IconComponent } from "../../lib/icon/icon.component";
import { IconService } from "../../lib/icon/icon.service";
import { LoggerService } from "../../services/log-service";
import { MenuComponent } from "../menu";

@Component({
    selector: "nui-test-cmp",
    template: `
        <nui-toolbar [ariaLabel]="ariaLabel" [ariaLabelledBy]="ariaLabelledBy" [ariaOrientation]="ariaOrientation">
            <nui-toolbar-group title="g1">
                <nui-toolbar-item
                    type="primary"
                    icon="edit"
                    title="edit"
                    [disabled]="firstItemDisabled"
                >
                </nui-toolbar-item>
                <nui-toolbar-item
                    type="primary"
                    icon="edit"
                    title="edit"
                    [disabled]="otherVisibleItemsDisabled"
                >
                </nui-toolbar-item>
                <nui-toolbar-item
                    type="primary"
                    icon="edit"
                    title="edit"
                    [disabled]="otherVisibleItemsDisabled"
                >
                </nui-toolbar-item>
            </nui-toolbar-group>
            <nui-toolbar-group title="g2">
                <nui-toolbar-item
                    type="primary"
                    icon="add"
                    title="add"
                    [disabled]="otherVisibleItemsDisabled"
                >
                </nui-toolbar-item>
                <nui-toolbar-item
                    type="secondary"
                    icon="add"
                    title="add"
                    [disabled]="menuItemDisabled"
                >
                </nui-toolbar-item>
                <nui-toolbar-item type="secondary" icon="add" title="add">
                </nui-toolbar-item>
            </nui-toolbar-group>
        </nui-toolbar>
    `,
    standalone: false,
})
class TestWrapperComponent {
    @Input() public ariaLabel = "";
    @Input() public ariaLabelledBy = "";
    @Input() public ariaOrientation = "";

    public firstItemDisabled = false;
    public otherVisibleItemsDisabled = false;
    public menuItemDisabled = false;
}

describe("components >", () => {
    describe("toolbar >", () => {
        let component: ToolbarComponent;
        let fixture: ComponentFixture<TestWrapperComponent>;
        beforeEach(() => {
            TestBed.configureTestingModule({
                imports: [IconComponent],
                declarations: [
                    TestWrapperComponent,
                    ButtonComponent,
                    ToolbarComponent,
                    ToolbarItemComponent,
                    ToolbarGroupComponent,
                    ToolbarSplitterComponent,
                    MenuComponent,
                ],
                schemas: [NO_ERRORS_SCHEMA],
                providers: [
                    IconService,
                    LoggerService,
                    { provide: TRANSLATIONS_FORMAT, useValue: "xlf" },
                    { provide: TRANSLATIONS, useValue: "" },
                    ToolbarKeyboardService,
                ],
            });
        });

        beforeEach(fakeAsync(() => {
            fixture = TestBed.createComponent(TestWrapperComponent);
            component = fixture.debugElement.children[0].componentInstance;
            // Double detectChanges to fully settle ngAfterContentInit's splitToolbarItems()
            // and ngAfterViewInit's deferred overflow recalculation before each test.
            fixture.detectChanges();
            fixture.detectChanges();
            flush();
        }));

        describe("ngAfterViewInit >", () => {
            it("should add visible group to commandGroups array", fakeAsync(() => {
                spyOn(component, "moveToolbarItems").and.callFake(noop);
                component.ngAfterViewInit();
                flush();
                expect(component.commandGroups.length).toBe(2);
                expect(component.moveToolbarItems).toHaveBeenCalled();
            }));

            it("should visible group contain 3 items", fakeAsync(() => {
                spyOn(component, "moveToolbarItems").and.callFake(noop);
                component.ngAfterViewInit();
                flush();
                expect(component.commandGroups[0].items.length).toBe(3);
                expect(component.moveToolbarItems).toHaveBeenCalled();
            }));
        });
        describe("splitToolbarItems >", () => {
            it("should split items", () => {
                component.commandGroups = [];
                component.menuGroups = [];
                component.splitToolbarItems();
                const allVisibleItems: number =
                    component.commandGroups[0].items.length +
                    component.commandGroups[1].items.length;
                expect(component.menuGroups[0].items.length).toBe(2);
                expect(allVisibleItems).toBe(4);
                expect(component.showMenu).toBeTruthy();
            });
        });
        describe("moveToolbarItems >", () => {
            it("should call splitToolbarItems method", () => {
                spyOn(component, "splitToolbarItems").and.callThrough();
                component.moveToolbarItems();
                expect(component.splitToolbarItems).toHaveBeenCalled();
                expect(component.commandGroups.length).toBe(2);
                expect(component.commandGroups[0].items.length).toBe(3);
                expect(component.menuGroups.length).toBe(1);
                expect(component.menuGroups[0].items.length).toBe(2);
            });
        });
        describe("makeAllItemsVisible >", () => {
            it("should assign true to menuHidden field of all items", () => {
                spyOn(component, "splitToolbarItems").and.callThrough();
                component.makeAllItemsVisible();
                let isAllVisible: boolean = true;
                component.groups.forEach((group: ToolbarGroupComponent) => {
                    group.items.forEach((item: ToolbarItemComponent) => {
                        if (item.type === ToolbarItemType.primary) {
                            isAllVisible = item.menuHidden === false;
                        }
                    });
                });
                expect(component.splitToolbarItems).toHaveBeenCalled();
                expect(isAllVisible).toBeTruthy();
            });
        });
        describe("handleSelectionState >", () => {
            it("should change title to '1 of 23 selected' with selection items", () => {
                component.selectionEnabled = true;
                component.selectedItems = {
                    current: 1,
                    total: 23,
                };
                expect(component.handleSelectionState()).toBe(
                    "1 of 23 selected"
                );
            });
            it("should change title to 'All selected' with selection items", () => {
                component.selectionEnabled = true;
                component.selectedItems = {
                    current: 23,
                    total: 23,
                };
                expect(component.handleSelectionState()).toBe(
                    "All 23 selected"
                );
            });
            it("should return nothing when isSelected set to false", () => {
                component.selectionEnabled = false;
                expect(component.handleSelectionState()).toBe("");
            });
            it("should return nothing when selected 0 items", () => {
                component.selectedItems = {} as IToolbarSelectionState;
                expect(component.handleSelectionState()).toBe("");
            });
        });

        describe("toolbarKeyboardService >", () => {
            const keyboardEventMock: KeyboardEvent = {
                code: KEYBOARD_CODE.ARROW_LEFT,
                preventDefault: () => {},
            } as KeyboardEvent;

            it("should call keyboardService 'onKeyDown' method", () => {
                const spy = spyOn(component["keyboardService"], "onKeyDown");

                component.onKeyDown(keyboardEventMock);

                expect(spy).toHaveBeenCalledWith(keyboardEventMock);
            });
        });

        describe("aria attributes >", () => {
            let toolbarEl: HTMLElement;

            beforeEach(() => {
                toolbarEl =
                    fixture.debugElement.nativeElement.querySelector(
                        "nui-toolbar"
                    );
            });

            it("should render aria-label when ariaLabel is set", () => {
                fixture.componentRef.setInput("ariaLabel", "Main toolbar");

                fixture.detectChanges();

                expect(toolbarEl.getAttribute("aria-label")).toBe(
                    "Main toolbar"
                );
            });

            it("should render aria-labelledby when ariaLabelledBy is set", () => {
                fixture.componentRef.setInput(
                    "ariaLabelledBy",
                    "toolbar-heading"
                );

                fixture.detectChanges();

                expect(toolbarEl.getAttribute("aria-labelledby")).toBe(
                    "toolbar-heading"
                );
            });

            it("should render aria-orientation when ariaOrientation is set", () => {
                fixture.componentRef.setInput("ariaOrientation", "vertical");

                fixture.detectChanges();

                expect(toolbarEl.getAttribute("aria-orientation")).toBe(
                    "vertical"
                );
            });

            it("should not render aria attributes when inputs are not set", () => {
                fixture.detectChanges();
                expect(toolbarEl.hasAttribute("aria-label")).toBeFalse();
                expect(toolbarEl.hasAttribute("aria-labelledby")).toBeFalse();
                expect(toolbarEl.hasAttribute("aria-orientation")).toBeFalse();
            });

            it("should sync a runtime ariaOrientation change to the keyboard service", () => {
                const spy = spyOn(
                    component["keyboardService"],
                    "setToolbarItems"
                );

                component.ariaOrientation = "vertical";

                expect(spy).toHaveBeenCalledWith(
                    jasmine.any(Array),
                    component.menu,
                    "vertical"
                );
            });
        });

        describe("isFirstFocusableItem >", () => {
            it("should return true for the first enabled item when the first item is disabled", () => {
                const disabledItem = {
                    disabled: true,
                } as ToolbarItemComponent;
                const enabledItem = {
                    disabled: false,
                } as ToolbarItemComponent;
                component.commandGroups = [
                    { items: [disabledItem, enabledItem] },
                ];

                expect(
                    component.isFirstFocusableItem(disabledItem)
                ).toBeFalse();
                expect(component.isFirstFocusableItem(enabledItem)).toBeTrue();
            });

            it("should return false for every item when all items are disabled", () => {
                const disabledItem = {
                    disabled: true,
                } as ToolbarItemComponent;
                component.commandGroups = [{ items: [disabledItem] }];

                expect(
                    component.isFirstFocusableItem(disabledItem)
                ).toBeFalse();
            });
        });

        describe("disabled items >", () => {
            it("should update the overflow menu tabindex when visible items become disabled and enabled", () => {
                const toggle = component.menu.menuToggle
                    .nativeElement as HTMLButtonElement;
                const wrapper = fixture.componentInstance;

                expect(toggle.tabIndex).toBe(-1);
                wrapper.firstItemDisabled = true;
                wrapper.otherVisibleItemsDisabled = true;
                fixture.changeDetectorRef.markForCheck();
                fixture.detectChanges();

                expect(toggle.tabIndex).toBe(0);

                wrapper.otherVisibleItemsDisabled = false;
                fixture.changeDetectorRef.markForCheck();
                fixture.detectChanges();

                expect(toggle.tabIndex).toBe(-1);
            });

            it("should assign tabindex 0 to the first enabled item when the first item is disabled", () => {
                const wrapper = fixture.componentInstance;

                wrapper.firstItemDisabled = true;
                fixture.changeDetectorRef.markForCheck();
                fixture.detectChanges();

                const buttons =
                    fixture.debugElement.nativeElement.querySelectorAll(
                        "button[nui-button]"
                    );

                expect(buttons[0].getAttribute("tabindex")).toBe("-1");
                expect(buttons[1].getAttribute("tabindex")).toBe("0");
            });

            it("should pass the disabled state of a menu item to nui-menu-action in the overflow menu", () => {
                const wrapper = fixture.componentInstance;

                wrapper.menuItemDisabled = true;
                fixture.changeDetectorRef.markForCheck();
                fixture.detectChanges();

                const menuActions = fixture.debugElement.queryAll(
                    By.css("nui-menu-action")
                );

                expect((menuActions[0].nativeElement as any).disabled).toBe(
                    true
                );
                expect((menuActions[1].nativeElement as any).disabled).toBe(
                    false
                );
            });
        });
    });
});
