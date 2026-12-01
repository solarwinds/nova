// © 2026 SolarWinds Worldwide, LLC. All rights reserved.
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to
// deal in the Software without restriction, including without limitation the
// rights to use, copy, modify, merge, publish, distribute, sublicense, and/or
// sell copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in
// all copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
// THE SOFTWARE.

import { Overlay } from "@angular/cdk/overlay";
import {
    AfterRenderRef,
    afterNextRender,
    inject,
    Injectable,
    Injector,
    OnDestroy,
} from "@angular/core";

import { OVERLAY_WITH_POPUP_STYLES_CLASS } from "../../overlay/constants";
import { OverlayComponent } from "../../overlay/overlay-component/overlay.component";

@Injectable()
export class TableColumnWidthOverlayController implements OnDestroy {
    private readonly overlay = inject(Overlay);
    private readonly injector = inject(Injector);
    private pendingFocus?: AfterRenderRef;

    public open(
        popup: OverlayComponent,
        input: HTMLInputElement,
        width: number
    ): void {
        this.cancelPendingFocus();
        popup.overlayConfig = {
            width: 280,
            maxWidth: "calc(100vw - 16px)",
            panelClass: [OVERLAY_WITH_POPUP_STYLES_CLASS],
            positionStrategy: this.overlay
                .position()
                .flexibleConnectedTo(popup.toggleReference)
                .withFlexibleDimensions(false)
                .withPush(true)
                .withViewportMargin(8)
                .withPositions([
                    {
                        originX: "end",
                        originY: "bottom",
                        overlayX: "end",
                        overlayY: "top",
                    },
                    {
                        originX: "end",
                        originY: "top",
                        overlayX: "end",
                        overlayY: "bottom",
                    },
                ]),
        };
        popup.show();
        this.pendingFocus = afterNextRender(
            () => {
                this.pendingFocus = undefined;
                if (!popup.showing || !input.isConnected) {
                    return;
                }
                input.value = String(width);
                const trigger = popup.toggleReference;
                if (this.getActiveElement(trigger) === trigger) {
                    input.focus();
                    input.select();
                }
            },
            { injector: this.injector }
        );
    }

    public close(popup?: OverlayComponent, restoreFocus = true): void {
        this.cancelPendingFocus();
        if (!popup?.showing) {
            return;
        }
        const trigger = popup.toggleReference;
        const pane = popup.getOverlayRef()?.overlayElement;
        const ownsFocus =
            this.getActiveElement(trigger) === trigger ||
            (pane && pane.contains(this.getActiveElement(pane))) ||
            trigger.ownerDocument.activeElement === trigger.ownerDocument.body;
        popup.hide();
        if (restoreFocus && ownsFocus && trigger.isConnected) {
            trigger.focus();
        }
    }

    public ngOnDestroy(): void {
        this.cancelPendingFocus();
    }

    private getActiveElement(element: HTMLElement): Element | null {
        const root = element.getRootNode();
        return root instanceof Document || root instanceof ShadowRoot
            ? root.activeElement
            : null;
    }

    private cancelPendingFocus(): void {
        this.pendingFocus?.destroy();
        this.pendingFocus = undefined;
    }
}
