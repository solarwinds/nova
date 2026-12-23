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

import { LiveAnnouncer } from "@angular/cdk/a11y";
import { DOCUMENT } from "@angular/common";
import {
    AfterContentInit,
    AfterViewInit,
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    ElementRef,
    forwardRef,
    inject,
    Input,
    OnChanges,
    OnDestroy,
    SimpleChanges,
    TemplateRef,
    ViewEncapsulation,
} from "@angular/core";
import { NG_VALUE_ACCESSOR } from "@angular/forms";
import { merge } from "rxjs";
import { takeUntil } from "rxjs/operators";

import { NuiFormFieldControl, OptionValueType } from "../../public-api";
import { BaseSelectV2 } from "../base-select-v2";
import { NUI_SELECT_V2_OPTION_PARENT_COMPONENT } from "../constants";
import { SelectV2OptionComponent } from "../option/select-v2-option.component";
import { OptionKeyControlService } from "../option-key-control.service";

// <example-url>./../examples/index.html#/select-v2</example-url>
@Component({
    selector: "nui-select-v2",
    templateUrl: "./select-v2.component.html",
    styleUrls: ["./select-v2.component.less"],
    encapsulation: ViewEncapsulation.None,
    providers: [
        OptionKeyControlService,
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => SelectV2Component),
            multi: true,
        },
        {
            provide: NuiFormFieldControl,
            useExisting: forwardRef(() => SelectV2Component),
            multi: true,
        },
        {
            provide: NUI_SELECT_V2_OPTION_PARENT_COMPONENT,
            useExisting: SelectV2Component,
        },
    ],
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: "nui-select-v2",
        role: "none",
    },
    standalone: false,
})

// Will be renamed in scope of the NUI-5797
export class SelectV2Component
    extends BaseSelectV2
    implements AfterContentInit, AfterViewInit, OnDestroy, OnChanges
{
    /**
     * Custom template for displaying the selected value in the select trigger.
     * Custom display must provide a named, keyboard-operable trigger.
     * Set ariaLabel or a form-field caption to name its listbox; the custom
     * trigger must be named separately.
     */
    @Input() public displayValueTemplate?: TemplateRef<any>;

    /** Value of the selected Option that derives in the Select */
    public displayText: string;

    private readonly document = inject(DOCUMENT);
    private popupMouseDownTarget: Node | null = null;

    constructor(
        elRef: ElementRef<HTMLElement>,
        optionKeyControlService: OptionKeyControlService<SelectV2OptionComponent>,
        cdRef: ChangeDetectorRef,
        public liveAnnouncer: LiveAnnouncer
    ) {
        super(optionKeyControlService, cdRef, elRef, liveAnnouncer);
    }

    public ngOnChanges(changes: SimpleChanges): void {
        super.ngOnChanges(changes);
    }

    public ngAfterContentInit(): void {
        // applying changes to content immediately after it was initialized (checked)
        // causes "Expression has changed after it was checked" error
        setTimeout(() => {
            super.ngAfterContentInit();

            if (!this.multiselect) {
                this.defineDisplayText();
            }

            this.cdRef.markForCheck();
        });

        // options may be received after value changes, that's why
        // we check "selectedOptions" and "valueChanged" to be set per "value" again in "handleValueChange"
        merge(
            this.optionsChanged(),
            this.valueChanged.pipe(takeUntil(this.destroy$))
        ).subscribe(() => {
            if (!this.multiselect) {
                this.defineDisplayText();
            }
            this.cdRef.markForCheck();
        });
    }

    public override ngAfterViewInit(): void {
        super.ngAfterViewInit();

        this.dropdown.show$.pipe(takeUntil(this.destroy$)).subscribe(() => {
            this.document.addEventListener(
                "mousedown",
                this.onMouseDownInPopup,
                true
            );
            this.document.addEventListener(
                "mouseup",
                this.clearPopupMouseDown,
                true
            );
            // Close before the next select opens and announces its options.
            this.document.addEventListener(
                "focusin",
                this.closeOnFocusOutside,
                true
            );
        });
        this.dropdown.hide$
            .pipe(takeUntil(this.destroy$))
            .subscribe(() => this.removeDropdownListeners());
    }

    /** Selects specific Option and set its value to the model */
    public selectOption(option: SelectV2OptionComponent): void {
        if (option.outfiltered || option.isDisabled) {
            return;
        }

        super.selectOption(option);
        if (!this.multiselect) {
            this.defineDisplayText();
        }
        this.cdRef.markForCheck();
    }

    /** Sets value to the model */
    public writeValue(value: OptionValueType | OptionValueType[]): void {
        super.writeValue(value);
        this.defineDisplayText();
        this.cdRef.markForCheck();
    }

    /** Checks whether value of the Select is empty */
    public get isEmpty(): boolean {
        return !this.getLastSelectedOption();
    }

    /**
     * Calls to ngOnDestroy do not automatically get propagated to base classes.
     * This can lead to memory leaks.
     * This is a safe guard for preventing memory leaks in derived classes.
     */
    public ngOnDestroy(): void {
        this.removeDropdownListeners();
        super.ngOnDestroy();
    }

    private removeDropdownListeners(): void {
        this.document.removeEventListener(
            "focusin",
            this.closeOnFocusOutside,
            true
        );
        this.document.removeEventListener(
            "mousedown",
            this.onMouseDownInPopup,
            true
        );
        this.document.removeEventListener(
            "mouseup",
            this.clearPopupMouseDown,
            true
        );
        this.clearPopupMouseDown();
    }

    private readonly onMouseDownInPopup = (event: MouseEvent): void => {
        const target = event.target;
        this.popupMouseDownTarget =
            !this.manualDropdownControl &&
            event.button === 0 &&
            target instanceof Node &&
            this.dropdown.getOverlayRef()?.overlayElement.contains(target)
                ? target
                : null;
    };

    private readonly clearPopupMouseDown = (): void => {
        this.popupMouseDownTarget = null;
    };

    private readonly closeOnFocusOutside = (event: FocusEvent): void => {
        const target = event.target;
        const popupMouseDownTarget = this.popupMouseDownTarget;
        this.clearPopupMouseDown();
        if (
            this.manualDropdownControl ||
            !this.dropdown.showing ||
            !(target instanceof Node) ||
            this.elRef.nativeElement.contains(target) ||
            this.dropdown.getOverlayRef()?.overlayElement.contains(target)
        ) {
            return;
        }

        // A popup press can focus its scrollable ancestor before the option's click.
        if (popupMouseDownTarget && target.contains(popupMouseDownTarget)) {
            return;
        }

        this.hideDropdown();
    };

    private defineDisplayText() {
        this.displayText = this.selectedOptions[0]?.viewValue || "";
    }
}
