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

import { fakeAsync, TestBed, tick } from "@angular/core/testing";

import { IToastConfig, IToastService, ToastPositionClass } from "./public-api";
import { ToastContainerService } from "./toast-container.service";
import { ToastPackage } from "./toast-package";
import { ToastRef } from "./toast-ref";
import { ToastComponent } from "./toast.component";
import { ToastService } from "./toast.service";
import { ToastServiceBase } from "./toast.servicebase";
import { IconComponent } from "../../lib/icon/icon.component";
import { NotificationService } from "../../services/notification-service";
import { getA11yState, getAriaLabels } from "../../spec-helpers/a11y";
import { NuiButtonModule } from "../button/button.module";

describe("components >", () => {
    describe("toast >", () => {
        let toastService: IToastService;
        let toastPackage: ToastPackage;
        let toastRef: ToastRef<ToastComponent>;
        const mockNgZone = jasmine.createSpyObj("mockNgZone", [
            "run",
            "runOutsideAngular",
        ]);
        mockNgZone.run.and.callFake(() => false);
        mockNgZone.runOutsideAngular.and.callFake(() => {});

        const defaultToastConfig: IToastConfig = {
            maxOpened: 2,
            autoDismiss: false,
            newestOnTop: true,
            preventDuplicates: false,
            positionClass: ToastPositionClass.TOP_RIGHT,
            progressAnimation: "decreasing",
            timeOut: 5000,
            progressBar: true,
            toastClass: "nui-toast",
            extendedTimeOut: 2000,
            closeButton: true,
            clickToDismiss: false,
            enableHtml: true,
            stickyError: false,
        };

        const setToastMetadata = () => {
            // @ts-ignore: Suppressing error for testing purposes
            toastRef = new ToastRef(null);
            toastPackage = new ToastPackage(
                1,
                defaultToastConfig,
                "Test message",
                "Test title",
                "success",
                toastRef
            );
        };

        beforeAll(() => {
            setToastMetadata();
        });

        beforeEach(() => {
            TestBed.configureTestingModule({
                imports: [IconComponent],
                providers: [
                    NotificationService,
                    ToastContainerService,
                    ToastService,
                ],
            });

            toastService = TestBed.inject(ToastService);

            setToastMetadata();
        });

        it("Title and body of a component should be set correctly", fakeAsync(() => {
            // @ts-ignore: Suppressing error for testing purposes
            const componentInstance = new ToastComponent(
                toastService,
                toastPackage,
                mockNgZone
            );
            expect(componentInstance.body).toEqual("Test message");
            expect(componentInstance.title).toEqual("Test title");
            componentInstance.remove();
            tick(10000);
        }));

        it("Class 'success' should be put on success toast", fakeAsync(() => {
            // @ts-ignore: Suppressing error for testing purposes
            const componentInstance = new ToastComponent(
                toastService,
                toastPackage,
                mockNgZone
            );
            expect(
                componentInstance.toastClasses.indexOf("success")
            ).not.toEqual(-1);
            componentInstance.remove();
            tick(10000);
        }));

        it("Class 'info' should be put on info toast", fakeAsync(() => {
            toastPackage.toastType = "info";
            // @ts-ignore: Suppressing error for testing purposes
            const componentInstance = new ToastComponent(
                toastService,
                toastPackage,
                mockNgZone
            );
            expect(componentInstance.toastClasses.indexOf("info")).not.toEqual(
                -1
            );
            componentInstance.remove();
            tick(10000);
        }));

        it("Class 'error' should be put on error toast", fakeAsync(() => {
            toastPackage.toastType = "error";
            // @ts-ignore: Suppressing error for testing purposes
            const componentInstance = new ToastComponent(
                toastService,
                toastPackage,
                mockNgZone
            );
            expect(componentInstance.toastClasses.indexOf("error")).not.toEqual(
                -1
            );
            componentInstance.remove();
            tick(10000);
        }));

        it("Class 'warning' should be put on warning toast", fakeAsync(() => {
            toastPackage.toastType = "warning";
            // @ts-ignore: Suppressing error for testing purposes
            const componentInstance = new ToastComponent(
                toastService,
                toastPackage,
                mockNgZone
            );
            expect(
                componentInstance.toastClasses.indexOf("warning")
            ).not.toEqual(-1);
            componentInstance.remove();
            tick(10000);
        }));

        it("After activation toast should be shown", fakeAsync(() => {
            // @ts-ignore: Suppressing error for testing purposes
            const componentInstance = new ToastComponent(
                toastService,
                toastPackage,
                mockNgZone
            );
            toastRef.activate();
            expect(componentInstance.display).toEqual("block");
            expect(componentInstance["state"]).toEqual("inactive");
            tick();
            expect(componentInstance["state"]).toEqual("active");
            expect(componentInstance.fadeOut).toBe(false);
            componentInstance.remove();
            tick(300);
            componentInstance.ngOnDestroy();
        }));

        it("should cancel pending activation when destroyed", fakeAsync(() => {
            // @ts-ignore: Suppressing error for testing purposes
            const componentInstance = new ToastComponent(
                toastService,
                toastPackage,
                mockNgZone
            );
            const activate = spyOn(
                componentInstance,
                "activateToast"
            ).and.callThrough();

            toastRef.activate();
            componentInstance.ngOnDestroy();
            tick();

            expect(activate).not.toHaveBeenCalled();
            expect(componentInstance["state"]).toEqual("inactive");
        }));

        it("should cancel pending activation when removed", fakeAsync(() => {
            // @ts-ignore: Suppressing error for testing purposes
            const componentInstance = new ToastComponent(
                toastService,
                toastPackage,
                mockNgZone
            );
            toastRef.activate();
            componentInstance.remove();
            tick();
            expect(componentInstance["state"]).toEqual("removed");
            tick(300);
            componentInstance.ngOnDestroy();
        }));

        it("After remove toast should be removed", fakeAsync(() => {
            // @ts-ignore: Suppressing error for testing purposes
            const componentInstance = new ToastComponent(
                toastService,
                toastPackage,
                mockNgZone
            );
            toastRef.activate();
            tick();
            expect(componentInstance["state"]).toEqual("active");
            const remove = spyOn(toastService, "remove").and.callThrough();
            componentInstance.remove();
            expect(componentInstance["state"]).toEqual("removed");
            expect(componentInstance.fadeOut).toBe(true);
            tick(299);
            expect(remove).not.toHaveBeenCalled();
            tick(1);
            expect(remove).toHaveBeenCalledOnceWith(toastPackage.toastId);
            componentInstance.ngOnDestroy();
        }));
    });

    describe("toast accessibility >", () => {
        let toastType: string;

        const render = (type: string): HTMLElement => {
            toastType = type;
            const fixture = TestBed.createComponent(ToastComponent);
            fixture.detectChanges();
            return fixture.nativeElement;
        };

        beforeEach(() => {
            TestBed.configureTestingModule({
                declarations: [ToastComponent],
                imports: [IconComponent, NuiButtonModule],
                providers: [
                    NotificationService,
                    ToastContainerService,
                    ToastService,
                    {
                        provide: ToastServiceBase,
                        useExisting: ToastService,
                    },
                    {
                        provide: ToastPackage,
                        useFactory: (container: ToastContainerService) =>
                            new ToastPackage(
                                1,
                                { closeButton: true },
                                "Body",
                                "Title",
                                toastType,
                                new ToastRef<ToastComponent>(container)
                            ),
                        deps: [ToastContainerService],
                    },
                ],
            });
        });

        it("should label the close button", () => {
            expect(getAriaLabels(render("error"), "button")).toEqual(["Close"]);
        });

        [
            { type: "error", label: "Error" },
            { type: "warning", label: "Warning" },
            { type: "info", label: "Information" },
            { type: "success", label: "Success" },
            { type: "custom", label: "Notification" },
        ].forEach(({ type, label }) => {
            it(`should expose the ${type} severity icon as "${label}"`, () => {
                expect(
                    getA11yState(
                        render(type).querySelector(".nui-toast__status-icon")
                    )
                ).toEqual({ role: "img", ariaHidden: null, ariaLabel: label });
            });
        });
    });
});
