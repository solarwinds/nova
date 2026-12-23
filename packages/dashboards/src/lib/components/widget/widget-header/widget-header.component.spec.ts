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
    ComponentFixture,
    fakeAsync,
    TestBed,
    tick,
    waitForAsync,
} from "@angular/core/testing";

import { EventBus } from "@nova-ui/bits";
import { IHeaderLinkProvider } from "@nova-ui/dashboards";

import { WidgetHeaderComponent } from "./widget-header.component";
import { NuiDashboardsModule } from "../../../dashboards.module";
import { DynamicComponentCreator } from "../../../pizzagna/services/dynamic-component-creator.service";
import { PizzagnaService } from "../../../pizzagna/services/pizzagna.service";
import { REFRESH, WIDGET_EDIT, WIDGET_REMOVE } from "../../../services/types";
import { WidgetConfigurationService } from "../../../services/widget-configuration.service";
import { WidgetToDashboardEventProxyService } from "../../../services/widget-to-dashboard-event-proxy.service";
import { HEADER_LINK_PROVIDER, PIZZAGNA_EVENT_BUS } from "../../../types";

class TestHeaderLinkProviderService implements IHeaderLinkProvider {
    getLink(template: string): string {
        return template + "toe";
    }
}

const widgetHeaderProviders = [
    PizzagnaService,
    DynamicComponentCreator,
    WidgetToDashboardEventProxyService,
    {
        provide: PIZZAGNA_EVENT_BUS,
        useClass: EventBus,
    },
    {
        provide: HEADER_LINK_PROVIDER,
        useClass: TestHeaderLinkProviderService,
    },
];

describe("WidgetHeaderComponent", () => {
    let component: WidgetHeaderComponent;
    let fixture: ComponentFixture<WidgetHeaderComponent>;
    let pizzagnaService: PizzagnaService;
    let bannerElement: HTMLElement;

    beforeEach(waitForAsync(() => {
        TestBed.configureTestingModule({
            imports: [NuiDashboardsModule],
            providers: widgetHeaderProviders,
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(WidgetHeaderComponent);
        component = fixture.componentInstance;
        pizzagnaService = component.pizzagnaService;
        fixture.detectChanges();
        bannerElement = fixture.nativeElement;
    });

    it("should create", () => {
        expect(component).toBeTruthy();
    });

    describe("removable configuration >", () => {
        it("should close the remove menu on external focus without closing for its own controls", fakeAsync(() => {
            const menu = component.removeMenu!;
            menu.popup.isOpen = true;
            fixture.detectChanges();
            tick();
            const close = spyOn(menu.popup, "closePopup");
            menu.menuToggle.nativeElement.dispatchEvent(
                new FocusEvent("focusin", { bubbles: true })
            );
            expect(close).not.toHaveBeenCalled();
            menu.popup.popupAreaContent.nativeElement.dispatchEvent(
                new FocusEvent("focusin", { bubbles: true })
            );
            expect(close).not.toHaveBeenCalled();
            document.body.dispatchEvent(
                new FocusEvent("focusin", { bubbles: true })
            );
            expect(close).toHaveBeenCalledTimes(1);
            close.and.callThrough();
            menu.popup.closePopup();
            tick();
        }));

        [true, false].forEach(removable => {
            it(`is removable button shown ${removable}`, () => {
                component.removable = removable;
                fixture.detectChanges();
                const removeEl = bannerElement.querySelector(
                    ".nui-widget-header__action-remove"
                );
                expect(!!removeEl).toBe(removable);
            });
        });

        it("should show the remove button by default", () => {
            const removeEl = bannerElement.querySelector(
                ".nui-widget-header__action-remove"
            );
            expect(removeEl).toBeTruthy();
        });
    });

    describe("editable configuration > ", () => {
        [true, false].forEach(editable => {
            it(`is edit button shown ${editable}`, () => {
                component.editable = editable;
                fixture.detectChanges();
                const pencilEl = bannerElement.querySelector(
                    ".nui-widget-header__action-edit"
                );
                expect(!!pencilEl).toBe(editable);
            });
        });

        it("should show the edit button by default", () => {
            const pencilEl = bannerElement.querySelector(
                ".nui-widget-header__action-edit"
            );
            expect(pencilEl).toBeTruthy();
        });
    });

    describe("link configuration > ", () => {
        const getLink = (): HTMLElement => {
            component.url = "http://example.com";
            component.editMode = false;
            fixture.changeDetectorRef.markForCheck();
            fixture.detectChanges();

            return bannerElement.querySelector(
                ".nui-widget-header__action-link"
            ) as HTMLElement;
        };

        it("includes the widget title in the aria-label of the link", () => {
            component.title = "CPU usage";

            expect(getLink().getAttribute("aria-label")).toBe(
                "Explore CPU usage"
            );
            expect(
                bannerElement.querySelector("h2 a")?.textContent?.trim()
            ).toBe("CPU usage");
        });

        ["", " "].forEach(title => {
            it(`renders only the Explore link with its fallback label for title ${JSON.stringify(
                title
            )}`, () => {
                component.title = title;

                expect(getLink().getAttribute("aria-label")).toBe(
                    component.linkTooltip
                );
                expect(bannerElement.querySelector("h2 a")).toBeNull();
            });
        });
    });

    describe("title", () => {
        it("exposes a heading only when the title has text", () => {
            const getHeading = (): HTMLElement | null =>
                bannerElement.querySelector(
                    "h2.nui-widget__header__content-title"
                );

            component.title = "  ";
            fixture.changeDetectorRef.markForCheck();
            fixture.detectChanges();
            expect(getHeading()).toBeNull();

            component.title = "CPU usage";
            fixture.changeDetectorRef.markForCheck();
            fixture.detectChanges();
            expect(getHeading()?.textContent?.trim()).toBe("CPU usage");

            component.title = "";
            fixture.changeDetectorRef.markForCheck();
            fixture.detectChanges();
            expect(getHeading()).toBeNull();
        });
    });

    describe("title icon", () => {
        it("shows the title icon on the right side of the title when provided", () => {
            component.title = "Widget title";
            component.titleIcon = "clock_off";
            component.titleIconTooltip =
                "Not affected by dashboard time filter";

            fixture.changeDetectorRef.markForCheck();
            fixture.detectChanges();

            const titleIcon = bannerElement.querySelector(
                ".nui-widget__header__content-title-icon"
            ) as HTMLElement;

            expect(titleIcon).toBeTruthy();
            expect(titleIcon.getAttribute("title")).toBe(
                "Not affected by dashboard time filter"
            );
            expect(titleIcon.getAttribute("aria-label")).toBe(
                "Not affected by dashboard time filter"
            );
        });

        it("does not render the title icon when no icon is provided", () => {
            component.title = "Widget title";

            fixture.changeDetectorRef.markForCheck();
            fixture.detectChanges();

            expect(
                bannerElement.querySelector(
                    ".nui-widget__header__content-title-icon"
                )
            ).toBeNull();
        });
    });

    describe("ngOnInit > ", () => {
        it("should not collapse the header if collapsible is false", () => {
            component.collapsible = false;
            component.ngOnInit();
            expect(component.collapsed).toEqual(false);
        });

        it("should collapse the header if collapsible is true", () => {
            const spy = spyOn(pizzagnaService, "setProperty");

            component.collapsible = true;
            component.ngOnInit();
            expect(spy).toHaveBeenCalledWith(
                jasmine.objectContaining({
                    propertyPath: ["isCollapsed"],
                }),
                true
            );
        });

        it("should not set the state to 'collapsed' if collapsible is false", () => {
            component.collapsed = false;
            component.ngOnInit();
            expect(component.state).toEqual("expanded");
        });

        it("should set the state to 'collapsed' if collapsible is true", () => {
            component.collapsible = true;
            component.collapsed = true;
            component.ngOnInit();
            expect(component.state).toEqual("collapsed");
        });
    });

    describe("removeWidget > ", () => {
        it("should invoke next on the event bus REMOVE stream", () => {
            spyOn((<any>component).eventBus.getStream(WIDGET_REMOVE), "next");
            component.removeWidget();
            expect(
                (<any>component).eventBus.getStream(WIDGET_REMOVE).next
            ).toHaveBeenCalled();
        });
    });

    describe("toggleCollapsed > ", () => {
        it("should toggle collapsed and state", () => {
            const spy = spyOn(pizzagnaService, "setProperty");

            component.collapsed = false;
            component.toggleCollapsed();
            expect(spy).toHaveBeenCalledWith(
                jasmine.objectContaining({
                    propertyPath: ["collapsed"],
                }),
                true
            );
        });
    });

    describe("onWidgetEdit > ", () => {
        it("should invoke next on the event bus WIDGET_EDIT stream", () => {
            spyOn((<any>component).eventBus.getStream(WIDGET_EDIT), "next");
            component.onEditWidget();
            expect(
                (<any>component).eventBus.getStream(WIDGET_EDIT).next
            ).toHaveBeenCalled();
        });
    });

    describe("onReloadData > ", () => {
        it("should invoke next on the event bus REFRESH stream", () => {
            component.reloadable = true;
            spyOn((<any>component).eventBus.getStream(REFRESH), "next");
            component.onReloadData();
            expect(
                (<any>component).eventBus.getStream(REFRESH).next
            ).toHaveBeenCalled();
        });

        it("should throw an error if widget is not reloadable", () => {
            component.reloadable = false;
            spyOn((<any>component).eventBus.getStream(REFRESH), "next");
            expect(() => {
                component.onReloadData();
            }).toThrow();
            expect(
                (<any>component).eventBus.getStream(REFRESH).next
            ).not.toHaveBeenCalled();
        });
    });

    describe("prepareLink", () => {
        it("updates the link", () => {
            const element = document.createElement("div");

            const event = {
                target: element,
            };

            component.url = "mistle";
            component.prepareLink(event as any);
            expect(element.attributes.getNamedItem("href")?.value).toEqual(
                "mistletoe"
            );

            component.url = "tictac";
            component.prepareLink(event as any);
            expect(element.attributes.getNamedItem("href")?.value).toEqual(
                "tictactoe"
            );
        });
    });

    describe("titleId without WidgetConfigurationService", () => {
        it("returns null", () => {
            component.title = "Widget title";
            fixture.detectChanges();

            expect(component.titleId).toBeNull();
        });
    });

    describe("accessible button labels >", () => {
        it("sets descriptive aria-label on Edit widget and Collapse header buttons", () => {
            component.editable = true;
            component.editMode = true;
            fixture.changeDetectorRef.markForCheck();
            fixture.detectChanges();

            const editBtn: HTMLElement | null =
                fixture.nativeElement.querySelector(
                    ".nui-widget-header__action-edit"
                );
            expect(editBtn?.getAttribute("aria-label")).toBe("Edit widget");

            component.editMode = false;
            component.collapsible = true;
            fixture.changeDetectorRef.markForCheck();
            fixture.detectChanges();

            const collapseBtn: HTMLElement | null =
                fixture.nativeElement.querySelector(
                    ".nui-widget-header__action-toggle-collapsed"
                );
            expect(collapseBtn?.getAttribute("aria-label")).toBe(
                "Collapse header"
            );
        });
    });
});

describe("WidgetHeaderComponent titleId", () => {
    let component: WidgetHeaderComponent;
    let fixture: ComponentFixture<WidgetHeaderComponent>;
    let widgetConfigurationService: WidgetConfigurationService;

    beforeEach(waitForAsync(() => {
        TestBed.configureTestingModule({
            imports: [NuiDashboardsModule],
            providers: [...widgetHeaderProviders, WidgetConfigurationService],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(WidgetHeaderComponent);
        component = fixture.componentInstance;
        widgetConfigurationService = TestBed.inject(WidgetConfigurationService);
    });

    it("sets the rendered h2 id from WidgetConfigurationService when titled", () => {
        component.title = "Widget title";
        fixture.detectChanges();

        const titleElement = fixture.nativeElement.querySelector("h2");

        expect(component.titleId).toBe(widgetConfigurationService.titleId);
        expect(titleElement.getAttribute("id")).toBe(
            widgetConfigurationService.titleId
        );
    });

    it("preserves the title id when the title is empty", () => {
        component.title = "";
        fixture.detectChanges();

        const titleElement = fixture.nativeElement.querySelector(
            ".nui-widget__header__content-title"
        );

        expect(component.titleId).toBe(widgetConfigurationService.titleId);
        expect(titleElement.getAttribute("id")).toBe(
            widgetConfigurationService.titleId
        );
    });

    it("preserves the title id for a whitespace-only title", () => {
        component.title = " ";
        fixture.detectChanges();

        const titleElement = fixture.nativeElement.querySelector(
            ".nui-widget__header__content-title"
        );

        expect(titleElement.getAttribute("id")).toBe(
            widgetConfigurationService.titleId
        );
    });

    it("preserves a hidden title target when a linked widget has no title", () => {
        component.title = "";
        component.url = "https://example.com";
        component.editMode = false;
        fixture.detectChanges();

        const titleElement = fixture.nativeElement.querySelector(
            `#${widgetConfigurationService.titleId}`
        ) as HTMLElement;

        expect(titleElement).toBeTruthy();
        expect(titleElement.hidden).toBeTrue();
        expect(titleElement.textContent?.trim()).toBe("");
    });
});
