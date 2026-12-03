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
    afterEveryRender,
    ApplicationRef,
    ComponentFactoryResolver,
    ComponentRef,
    Injectable,
    Injector,
    OnDestroy,
    Optional,
    Renderer2,
    RendererFactory2,
} from "@angular/core";
import { NavigationEnd, Router } from "@angular/router";
import { CompactType } from "angular-gridster2";
import cloneDeep from "lodash/cloneDeep";
import isFunction from "lodash/isFunction";
import { EMPTY, Observable, of, Subject, Subscription, timer } from "rxjs";
import { catchError, filter, switchMap, takeUntil } from "rxjs/operators";

import { LoggerService, uuid } from "@nova-ui/bits";

import { IConfigurator, IConfiguratorSource } from "./types";
import { DashboardComponent } from "../../components/dashboard/dashboard.component";
import { IWidget } from "../../components/widget/types";
import { WidgetUpdateOperation } from "../../configurator/services/types";
import { WidgetTypesService } from "../../services/widget-types.service";
import { ConfiguratorComponent } from "../components/configurator/configurator.component";

@Injectable()
export class ConfiguratorService implements OnDestroy {
    private static readonly focusRestoreTimeoutMs = 1000;
    private renderer: Renderer2;
    private componentRef?: ComponentRef<ConfiguratorComponent>;
    private close$: Subject<void> = new Subject<void>();
    private restoreFocus?: () => boolean;
    private pendingFocus?: Subscription;

    constructor(
        private componentFactoryResolver: ComponentFactoryResolver,
        private widgetTypesService: WidgetTypesService,
        private injector: Injector,
        private appRef: ApplicationRef,
        private logger: LoggerService,
        rendererFactory: RendererFactory2,
        @Optional() private router: Router
    ) {
        this.renderer = rendererFactory.createRenderer(null, null);
    }

    public open(configurator: IConfigurator): Observable<void> {
        this.cancelFocusRestore();
        this.restoreFocus = undefined;
        const trigger = document.activeElement;
        if (trigger instanceof HTMLElement && trigger !== document.body) {
            const dashboard = trigger.closest("nui-dashboard");
            const widgetId = trigger
                .closest("nui-widget")
                ?.getAttribute("widget-id");
            const isEditButton = trigger.matches(
                ".nui-widget-header__action-edit"
            );
            this.restoreFocus = () => {
                if (dashboard && !dashboard.isConnected) {
                    return true;
                }
                if (trigger.isConnected) {
                    trigger.focus({ preventScroll: true });
                    return true;
                } else if (isEditButton && dashboard?.isConnected && widgetId) {
                    const replacement = Array.from(
                        dashboard.querySelectorAll("nui-widget")
                    )
                        .find(
                            widget =>
                                widget.getAttribute("widget-id") === widgetId
                        )
                        ?.querySelector<HTMLElement>(
                            ".nui-widget-header__action-edit"
                        );
                    replacement?.focus({ preventScroll: true });
                    return document.activeElement === replacement;
                }
                return true;
            };
        }
        const source: IConfiguratorSource = {
            dashboardComponent: configurator.dashboardComponent,
            previewPizzagnaComponent: configurator.previewPizzagnaComponent,
            widget: cloneDeep(configurator.widget),
        };

        this.componentRef = this.appendComponentToBody();
        const component: ConfiguratorComponent = this.componentRef.instance;

        // TODO: Handle the case when portalBundle is undefined
        // @ts-ignore
        component.formPortal = configurator.portalBundle.portal;
        // TODO: Handle the case when widget is undefined
        // @ts-ignore
        component.previewWidget = cloneDeep(configurator.widget);
        if (configurator.portalBundle?.attached) {
            component.formPortalAttached
                .pipe(takeUntil(this.close$))
                .subscribe(e => {
                    if (configurator?.portalBundle?.attached) {
                        configurator?.portalBundle?.attached(e);
                    }
                });
        }

        component.changeDetector.detectChanges();

        return (
            component.result
                .asObservable()
                // TODO: Handle the case when trySubmit is undefined
                // @ts-ignore
                .pipe(this.handleSubmit(source, configurator.trySubmit))
        );
    }

    public close(restoreFocus = true): void {
        const editor = this.componentRef;
        if (!editor) {
            return;
        }

        const host: HTMLElement = editor.location.nativeElement;
        const hadEditorFocus = this.canRestoreFocus(host);
        const restore = this.restoreFocus;
        this.restoreFocus = undefined;
        this.componentRef = undefined;
        this.close$.next();
        this.renderer.removeChild(document.body, host);
        this.appRef.detachView(editor.hostView);
        editor.destroy();

        if (!this.componentRef) {
            this.renderer.removeStyle(document.body, "overflow");
            if (restoreFocus && hadEditorFocus && this.canRestoreFocus(host)) {
                restore?.();
            }
        }
    }

    public ngOnDestroy(): void {
        this.cancelFocusRestore();
    }

    private canRestoreFocus(host: HTMLElement): boolean {
        return (
            document.activeElement === document.body ||
            host.contains(document.activeElement)
        );
    }

    private cancelFocusRestore(): void {
        this.pendingFocus?.unsubscribe();
        this.pendingFocus = undefined;
    }

    private prepareFocusRestore(host: HTMLElement): (() => void) | undefined {
        const restore = this.restoreFocus;
        if (!restore || !this.canRestoreFocus(host)) {
            return undefined;
        }

        this.cancelFocusRestore();
        const pending = new Subscription();
        this.pendingFocus = pending;
        pending.add(() => {
            if (this.pendingFocus === pending) {
                this.pendingFocus = undefined;
            }
        });
        const onFocusIn = (event: FocusEvent) => {
            if (event.target instanceof Node && !host.contains(event.target)) {
                pending.unsubscribe();
            }
        };
        document.addEventListener("focusin", onFocusIn, true);
        pending.add(() =>
            document.removeEventListener("focusin", onFocusIn, true)
        );
        if (this.router) {
            pending.add(
                this.router.events
                    .pipe(filter(event => event instanceof NavigationEnd))
                    .subscribe(() => pending.unsubscribe())
            );
        }
        // A widget can be removed or never render an edit button.
        pending.add(
            timer(ConfiguratorService.focusRestoreTimeoutMs).subscribe(() =>
                pending.unsubscribe()
            )
        );

        return () => {
            if (pending.closed) {
                return;
            }
            const renderRef = afterEveryRender(
                () => {
                    if (!this.canRestoreFocus(host) || restore()) {
                        pending.unsubscribe();
                    }
                },
                { injector: this.injector }
            );
            pending.add(() => renderRef.destroy());
        };
    }

    public handleSubmit =
        (confSource: IConfiguratorSource, trySubmit: WidgetUpdateOperation) =>
        (source: Observable<IWidget>): Observable<void> => {
            const editor = this.componentRef;
            return source.pipe(
                this.trySubmit(trySubmit, confSource, editor),
                this.updateDashboard(confSource.dashboardComponent, editor)
            );
        };

    private trySubmit =
        (
            trySubmit: WidgetUpdateOperation,
            confSource: IConfigurator,
            editor: ComponentRef<ConfiguratorComponent> | undefined
        ) =>
        (source: Observable<IWidget>) =>
            source.pipe(
                // eslint-disable-next-line import/no-deprecated
                switchMap((widget: IWidget) => {
                    if (widget && isFunction(trySubmit)) {
                        return trySubmit(widget, confSource).pipe(
                            catchError((err: any) => {
                                this.logger.error(err);
                                if (editor && editor === this.componentRef) {
                                    editor.instance.handleSubmitError();
                                }
                                return EMPTY;
                            })
                        );
                    } else {
                        return of(widget);
                    }
                })
            );

    private updateDashboard =
        (
            dashboardComponent: DashboardComponent,
            editor: ComponentRef<ConfiguratorComponent> | undefined
        ) =>
        (source: Observable<IWidget>) =>
            new Observable<void>(observer =>
                source.subscribe((widget: IWidget) => {
                    if (widget) {
                        const restoreAfterRender =
                            editor && editor === this.componentRef
                                ? this.prepareFocusRestore(
                                      editor.location.nativeElement
                                  )
                                : undefined;
                        widget.id = widget.id || uuid();

                        let widgetToSet: IWidget;
                        const dashboardWidget =
                            dashboardComponent.dashboard.widgets[widget.id];

                        if (dashboardWidget) {
                            widgetToSet = {
                                ...widget,
                                pizzagna: {
                                    ...this.widgetTypesService.getWidgetType(
                                        widget.type,
                                        widget.version
                                    ).widget,
                                    configuration:
                                        widget.pizzagna.configuration,
                                },
                            };
                        } else {
                            widgetToSet = widget;
                        }

                        // keeping original CompactType and setting it to None to prevent gridster realign widgets after update
                        const originalCompactType =
                            dashboardComponent.gridsterConfig.compactType;
                        dashboardComponent.gridsterConfig = {
                            ...dashboardComponent.gridsterConfig,
                            compactType: CompactType.None,
                        };
                        // first we remove the widget so that we can recreate it from scratch
                        dashboardComponent.removeWidget(
                            widgetToSet.id,
                            false /* this is set to preserve the widget location */
                        );

                        // then we wait for the removal to take effect and we create the widget again
                        setTimeout(() => {
                            dashboardComponent.updateWidget(widgetToSet);
                            setTimeout(() => {
                                // returning original CompactType after update
                                dashboardComponent.gridsterConfig = {
                                    ...dashboardComponent.gridsterConfig,
                                    compactType: originalCompactType,
                                };
                            });
                            restoreAfterRender?.();
                        });
                    }

                    if (editor === this.componentRef) {
                        this.close(!widget);
                    }
                    observer.next();
                })
            );

    private appendComponentToBody(): ComponentRef<ConfiguratorComponent> {
        const factory = this.componentFactoryResolver.resolveComponentFactory(
            ConfiguratorComponent
        );
        const componentRef: ComponentRef<ConfiguratorComponent> =
            factory.create(this.injector);

        this.appRef.attachView(componentRef.hostView);
        this.renderer.appendChild(
            document.body,
            componentRef.location.nativeElement
        );
        this.renderer.setStyle(document.body, "overflow", "hidden");
        if (this.router) {
            this.router.events
                .pipe(
                    filter(event => event instanceof NavigationEnd),
                    takeUntil(this.close$)
                )
                .subscribe(() => this.close(false));
        }
        return componentRef;
    }
}
