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

import { A11yModule } from "@angular/cdk/a11y";
import { ComponentPortal, PortalModule } from "@angular/cdk/portal";
import {
    ApplicationRef,
    ComponentFactory,
    ComponentFactoryResolver,
    ComponentRef,
    ElementRef,
    Injector,
    Renderer2,
    RendererFactory2,
} from "@angular/core";
import {
    ComponentFixture,
    fakeAsync,
    flush,
    TestBed,
    tick,
} from "@angular/core/testing";
import { NavigationEnd, Router } from "@angular/router";
import { RouterTestingModule } from "@angular/router/testing";
import { CompactType, Gridster, GridsterItem } from "angular-gridster2";
import { of, Subject } from "rxjs";

import { NuiPanelModule } from "@nova-ui/bits";

import { ConfiguratorService } from "./configurator.service";
import { IConfigurator } from "./types";
import { PreviewOverlayComponent } from "../../common/components/preview-overlay/preview-overlay.component";
import { DashboardComponent } from "../../components/dashboard/dashboard.component";
import { DEFAULT_GRIDSTER_CONFIG } from "../../components/dashboard/default-gridster-config";
import { WidgetComponent } from "../../components/widget/widget.component";
import { GridsterItemWidgetIdDirective } from "../../directives/gridster-item-widget-id/gridster-item-widget-id.directive";
import { mockLoggerService } from "../../mocks.spec";
import { PizzagnaComponent } from "../../pizzagna/components/pizzagna/pizzagna.component";
import { ComponentPortalDirective } from "../../pizzagna/directives/component-portal/component-portal.directive";
import { WidgetTypesService } from "../../services/widget-types.service";
import { proportional } from "../../widget-types/proportional/proportional";
import { table } from "../../widget-types/table/table";
import { ConfiguratorComponent } from "../components/configurator/configurator.component";

class MockComponentFactoryResolver {
    constructor(
        private configuratorComponentRef: ComponentRef<ConfiguratorComponent>
    ) {}

    public resolveComponentFactory<T>(): Partial<ComponentFactory<T>> {
        const componentRef = this.configuratorComponentRef;
        return {
            create(): ComponentRef<any> {
                componentRef.instance.changeDetector.detectChanges = () => {};
                return componentRef;
            },
        };
    }
}

class MockRenderer implements Partial<Renderer2> {
    public appendChild(): void {}

    public setStyle(): void {}

    public removeStyle(): void {}

    public removeChild(): void {}
}

class MockRendererFactory {
    public createRenderer(): Partial<Renderer2> {
        return new MockRenderer();
    }

    public begin(): void {}

    public end(): void {}

    public async whenRenderingDone?(): Promise<any> {
        return Promise.resolve(null);
    }
}

const getOriginalWidget = () => ({
    id: "id",
    type: "proportional",
    pizzagna: {
        structure: {
            structureComponent: {
                id: "structureComponent",
                componentType: "StructureComponentType",
            },
        },
        configuration: {
            configurationComponent: {
                id: "configurationComponent",
                componentType: "ConfigurationComponentType",
            },
        },
        data: {
            dataComponent: {
                id: "dataComponent",
                componentType: "DataComponentType",
            },
        },
    },
    version: 1,
});

const getUpdatedWidget = () => ({
    id: "id",
    type: "table",
    pizzagna: {
        structure: {
            structureComponent: {
                id: "structureComponent2",
                componentType: "StructureComponentType2",
            },
        },
        configuration: {
            configurationComponent: {
                id: "configurationComponent2",
                componentType: "ConfigurationComponentType2",
            },
        },
        data: {
            dataComponent: {
                id: "dataComponent2",
                componentType: "DataComponentType2",
            },
        },
    },
    version: 2,
});

describe("ConfiguratorService > ", () => {
    let service: ConfiguratorService;
    let dashboardComponent: DashboardComponent;
    let dashboardFixture: ComponentFixture<DashboardComponent>;
    let configuratorArgs: IConfigurator;
    let widgetTypesService: WidgetTypesService;
    let configuratorHostElement: HTMLElement;
    let configuratorComponentRef: ComponentRef<ConfiguratorComponent>;
    let triggerButton: HTMLButtonElement | undefined;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [
                A11yModule,
                Gridster,
                GridsterItem,
                PortalModule,
                NuiPanelModule,
                RouterTestingModule.withRoutes([]),
            ],
            declarations: [
                GridsterItemWidgetIdDirective,
                ComponentPortalDirective,
                ConfiguratorComponent,
                DashboardComponent,
                PizzagnaComponent,
                PreviewOverlayComponent,
                WidgetComponent,
            ],
            providers: [WidgetTypesService],
        });
        dashboardFixture = TestBed.createComponent(DashboardComponent, {
            inferTagName: true,
        });
        dashboardComponent = dashboardFixture.componentInstance;
        dashboardComponent.dashboard = { widgets: {}, positions: {} };
        dashboardComponent.gridsterConfig = { ...DEFAULT_GRIDSTER_CONFIG };
        dashboardFixture.detectChanges();
        const appRef = TestBed.inject(ApplicationRef) as ApplicationRef;
        const router = TestBed.inject(Router);
        spyOn(appRef, "attachView");
        spyOn(appRef, "detachView");

        configuratorHostElement = document.createElement("div");
        configuratorComponentRef = {
            instance: {
                changeDetector: {
                    detectChanges: () => {},
                },
                result: new Subject<any>(),
                formPortalAttached: new Subject<any>(),
                handleSubmitError: () => {},
            } as ConfiguratorComponent,
            location: new ElementRef(configuratorHostElement),
            destroy: () => {},
        } as ComponentRef<ConfiguratorComponent>;

        widgetTypesService = TestBed.inject(WidgetTypesService);
        widgetTypesService.registerWidgetType("table", 2, table);
        widgetTypesService.registerWidgetType("proportional", 1, proportional);

        service = new ConfiguratorService(
            new MockComponentFactoryResolver(
                configuratorComponentRef
            ) as ComponentFactoryResolver,
            widgetTypesService,
            TestBed.inject(Injector),
            appRef,
            mockLoggerService,
            new MockRendererFactory() as RendererFactory2,
            router
        );

        configuratorArgs = {
            dashboardComponent,
            portalBundle: {
                portal: {} as ComponentPortal<any>,
            },
        };
    });

    afterEach(() => {
        service.ngOnDestroy();
        dashboardFixture.destroy();
        if (document.body.contains(configuratorHostElement)) {
            document.body.removeChild(configuratorHostElement);
        }
        triggerButton?.remove();
        triggerButton = undefined;
    });

    describe("open > ", () => {
        it("should append the configurator to the document body", () => {
            const spy = spyOn(
                <any>service,
                "appendComponentToBody"
            ).and.callThrough();
            service.open(configuratorArgs);
            expect(spy).toHaveBeenCalled();
        });

        it("should restore focus to the connected trigger when closed", () => {
            triggerButton = document.createElement("button");
            document.body.appendChild(triggerButton);
            triggerButton.focus();

            service.open(configuratorArgs);
            triggerButton.blur();
            expect(document.activeElement).not.toBe(triggerButton);
            service.close();

            expect(triggerButton.isConnected).toBe(true);
            expect(document.activeElement).toBe(triggerButton);
        });

        it("should not restore focus when navigation closes the configurator", () => {
            const router = TestBed.inject(Router);
            const navigationEvents = new Subject<NavigationEnd>();
            spyOnProperty(router, "events", "get").and.returnValue(
                navigationEvents.asObservable()
            );

            triggerButton = document.createElement("button");
            document.body.appendChild(triggerButton);
            triggerButton.focus();
            const triggerFocusSpy = spyOn(
                triggerButton,
                "focus"
            ).and.callThrough();
            const closeSpy = spyOn(service, "close").and.callThrough();

            service.open(configuratorArgs);
            triggerFocusSpy.calls.reset();
            navigationEvents.next(new NavigationEnd(1, "/next", "/next"));

            expect(closeSpy).toHaveBeenCalledWith(false);
            expect(triggerFocusSpy).not.toHaveBeenCalled();
        });

        it("should keep focus on an external control when closing", () => {
            triggerButton = document.createElement("button");
            const external = document.createElement("button");
            dashboardFixture.nativeElement.append(triggerButton, external);
            triggerButton.focus();

            service.open(configuratorArgs);
            external.focus();
            service.close();

            expect(document.activeElement).toBe(external);
        });

        for (const scenario of [
            "restore",
            "new editor",
            "external focus",
            "destroyed",
            "expired",
        ] as const) {
            it(`should ${
                scenario === "restore"
                    ? "restore focus after replacing the widget"
                    : `cancel focus restoration: ${scenario}`
            }`, fakeAsync(() => {
                const widget = document.createElement("nui-widget");
                const updated = getUpdatedWidget();
                spyOn(dashboardComponent, "updateWidget");
                widget.setAttribute("widget-id", updated.id);
                triggerButton = document.createElement("button");
                triggerButton.className = "nui-widget-header__action-edit";
                widget.appendChild(triggerButton);
                dashboardFixture.nativeElement.appendChild(widget);
                triggerButton.focus();
                expect(document.activeElement).toBe(triggerButton);

                service.open(configuratorArgs).subscribe();
                triggerButton.remove();
                configuratorComponentRef.instance.result.next(updated);
                const external = document.createElement("button");
                if (scenario === "new editor") {
                    service.open(configuratorArgs);
                } else if (scenario === "external focus") {
                    dashboardFixture.nativeElement.appendChild(external);
                    external.focus();
                    external.blur();
                } else if (scenario === "destroyed") {
                    service.ngOnDestroy();
                }

                tick(0);
                if (scenario === "expired") {
                    tick(1000);
                }

                const replacement = document.createElement("button");
                replacement.className = "nui-widget-header__action-edit";
                widget.appendChild(replacement);
                dashboardFixture.changeDetectorRef.markForCheck();
                dashboardFixture.detectChanges();

                expect(document.activeElement).toBe(
                    scenario === "restore" ? replacement : document.body
                );
                flush();
            }));
        }
    });

    describe("handleSubmit >", () => {
        it("should update widget on dashboard", fakeAsync(() => {
            const originalWidget = getOriginalWidget();
            const newWidget = getUpdatedWidget();

            dashboardComponent.dashboard = {
                positions: {
                    [originalWidget.id]: {
                        x: 0,
                        y: 0,
                        rows: 1,
                        cols: 1,
                    },
                },
                widgets: {
                    [originalWidget.id]: originalWidget,
                },
            };
            dashboardComponent.gridsterConfig = { ...DEFAULT_GRIDSTER_CONFIG };

            // we don't want anything to happen here
            service.close = () => {};

            const removeWidgetSpy = spyOn(
                dashboardComponent,
                "removeWidget"
            ).and.callThrough();

            of(newWidget)
                .pipe(
                    service.handleSubmit(
                        {
                            widget: originalWidget,
                            dashboardComponent: dashboardComponent,
                        },
                        // @ts-ignore: Suppressed for test purposes
                        undefined
                    )
                )
                .subscribe();

            flush();

            expect(removeWidgetSpy).toHaveBeenCalledWith("id", false);

            const dashboardWidget = dashboardComponent.dashboard.widgets["id"];

            expect(dashboardWidget.type).toBe(newWidget.type);
            expect(dashboardWidget.version).toBe(newWidget.version);

            expect(dashboardWidget.pizzagna.data).toBeUndefined(
                "data to be erased"
            );

            expect(dashboardWidget.pizzagna.configuration).toBe(
                newWidget.pizzagna.configuration,
                "configuration to be taken from the updated widget"
            );

            expect(dashboardWidget.pizzagna.structure).toBe(
                widgetTypesService.getWidgetType(
                    newWidget.type,
                    newWidget.version
                ).widget.structure,
                "structure to be taken from the new widget's type"
            );
        }));

        it("should temporarily disable compacting and then restore the original compactType", fakeAsync(() => {
            const originalWidget = getOriginalWidget();
            const newWidget = getUpdatedWidget();

            dashboardComponent.dashboard = {
                positions: {
                    [originalWidget.id]: {
                        x: 0,
                        y: 0,
                        rows: 1,
                        cols: 1,
                    },
                },
                widgets: {
                    [originalWidget.id]: originalWidget,
                },
            };
            dashboardComponent.gridsterConfig = {
                ...DEFAULT_GRIDSTER_CONFIG,
                compactType: CompactType.CompactLeft,
            };

            service.close = () => {};

            const removeWidgetSpy = spyOn(
                dashboardComponent,
                "removeWidget"
            ).and.callThrough();
            const updateWidgetSpy = spyOn(
                dashboardComponent,
                "updateWidget"
            ).and.callThrough();

            of(newWidget)
                .pipe(
                    service.handleSubmit(
                        {
                            widget: originalWidget,
                            dashboardComponent,
                        },
                        // @ts-ignore: Suppressed for test purposes
                        undefined
                    )
                )
                .subscribe();

            expect(removeWidgetSpy).toHaveBeenCalledWith("id", false);
            expect(dashboardComponent.gridsterConfig.compactType).toBe(
                CompactType.None
            );

            tick(0, { processNewMacroTasksSynchronously: false });

            expect(updateWidgetSpy).toHaveBeenCalledWith(
                jasmine.objectContaining({
                    id: newWidget.id,
                })
            );
            expect(dashboardComponent.gridsterConfig.compactType).toBe(
                CompactType.None
            );

            tick();

            expect(dashboardComponent.gridsterConfig.compactType).toBe(
                CompactType.CompactLeft
            );
        }));

        it("should preserve other gridsterConfig fields while toggling compactType", fakeAsync(() => {
            const originalWidget = getOriginalWidget();
            const newWidget = getUpdatedWidget();
            const draggable = {
                enabled: true,
                ignoreContent: false,
                dragHandleClass: "drag-handle",
            };

            dashboardComponent.dashboard = {
                positions: {
                    [originalWidget.id]: {
                        x: 0,
                        y: 0,
                        rows: 1,
                        cols: 1,
                    },
                },
                widgets: {
                    [originalWidget.id]: originalWidget,
                },
            };
            dashboardComponent.gridsterConfig = {
                ...DEFAULT_GRIDSTER_CONFIG,
                compactType: CompactType.CompactUp,
                margin: 24,
                draggable,
            };

            service.close = () => {};

            of(newWidget)
                .pipe(
                    service.handleSubmit(
                        {
                            widget: originalWidget,
                            dashboardComponent,
                        },
                        // @ts-ignore: Suppressed for test purposes
                        undefined
                    )
                )
                .subscribe();

            expect(dashboardComponent.gridsterConfig.margin).toBe(24);
            expect(dashboardComponent.gridsterConfig.draggable).toBe(draggable);
            expect(dashboardComponent.gridsterConfig.compactType).toBe(
                CompactType.None
            );

            flush();

            expect(dashboardComponent.gridsterConfig.margin).toBe(24);
            expect(dashboardComponent.gridsterConfig.draggable).toBe(draggable);
            expect(dashboardComponent.gridsterConfig.compactType).toBe(
                CompactType.CompactUp
            );
        }));
    });
});
