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
    AfterContentChecked,
    AfterContentInit,
    ChangeDetectorRef,
    Component,
    ContentChild,
    ContentChildren,
    ElementRef,
    forwardRef,
    inject,
    Input,
    OnDestroy,
    QueryList,
    TemplateRef,
    ViewEncapsulation,
} from "@angular/core";
import { AbstractControl, FormGroup } from "@angular/forms";
import _forOwn from "lodash/forOwn";
import _isNull from "lodash/isNull";
import { mergeWith } from "rxjs/operators";

import { NuiFormFieldControl } from "./public-api";
import { extractTouchedChanges } from "./touched-changes-helper";
import { ValidationMessageComponent } from "../validation-message/validation-message.component";

// <example-url>./../examples/index.html#/form-field</example-url>
@Component({
    selector: "nui-form-field",
    templateUrl: "./form-field.component.html",
    styleUrls: ["./form-field.component.less"],
    encapsulation: ViewEncapsulation.None,
    standalone: false,
})
export class FormFieldComponent
    implements AfterContentInit, AfterContentChecked, OnDestroy
{
    private static nextUniqueId = 0;
    private namedControl: NuiFormFieldControl | undefined;
    private originalControlLabel: string | undefined;
    private lastCaption: string | undefined;
    private appliedCaption: string | undefined;
    private appliedDescription: string | undefined;
    private controlUpdateTimeout: ReturnType<typeof setTimeout> | undefined;
    private readonly changeDetector = inject(ChangeDetectorRef);

    /**
     * Form control obtained from the parent reactive form
     */
    @Input() control: AbstractControl;
    /**
     * Text for a Form Field label
     */
    @Input() caption: string;
    /**
     * Text to be passed to a popover for info icon
     */
    @Input() info: string;
    /**
     * Template to use in info's popover
     */
    @Input() infoTemplate: TemplateRef<any>;
    /**
     * Text for a Form Field hint
     */
    @Input() hint: string;
    /**
     * Template for a Form Field hint
     */
    @Input() hintTemplate: TemplateRef<unknown>;
    /**
     * Value for width css property for the form field
     */
    @Input() customBoxWidth: string;
    /**
     * Ability to hide optional text (optional) near label if needed
     * @type {boolean}
     */
    @Input() showOptionalText = true;

    @ContentChildren(ValidationMessageComponent)
    validationMessages: QueryList<ValidationMessageComponent>;

    @ContentChild(forwardRef(() => NuiFormFieldControl))
    nuiFormControl: NuiFormFieldControl;

    @ContentChild(forwardRef(() => NuiFormFieldControl), { read: ElementRef })
    private nuiFormControlElement?: ElementRef<HTMLElement>;

    public controlIsOptional: boolean = false;

    public labelId = `nui-form-field-label-${FormFieldComponent.nextUniqueId++}`;
    public helpId = `${this.labelId}-help`;

    public ngAfterContentChecked(): void {
        this.controlIsOptional =
            this.showOptionalText && !this.hasRequiredField(this.control);

        if (this.namedControl && this.namedControl !== this.nuiFormControl) {
            this.namedControl.setFormFieldDescription?.(undefined);
            this.namedControl.setFormFieldLabel?.(undefined);
            this.namedControl.setFormFieldControlId?.(undefined);
            this.namedControl = undefined;
            clearTimeout(this.controlUpdateTimeout);
        }
        if (
            this.nuiFormControl &&
            (this.nuiFormControl !== this.namedControl ||
                this.caption !== this.lastCaption ||
                (this.nuiFormControl.setFormFieldControlId &&
                    this.nuiFormControl.nativeControlId !==
                        this.getNativeControlId(this.nuiFormControl)) ||
                (this.nuiFormControl.setFormFieldDescription
                    ? this.appliedDescription !== this.getFieldDescription()
                    : this.nuiFormControl.ariaDescribedby !==
                      this.getControlDescription(this.nuiFormControl)))
        ) {
            if (this.nuiFormControl !== this.namedControl) {
                this.namedControl = this.nuiFormControl;
                this.originalControlLabel = this.nuiFormControl.ariaLabel;
                this.appliedCaption = undefined;
                this.appliedDescription = undefined;
            }
            this.lastCaption = this.caption;
            this.updateControlName();
        }
    }

    public ngAfterContentInit(): void {
        if (this.control) {
            this.control.valueChanges
                .pipe(
                    mergeWith(
                        this.control.statusChanges,
                        extractTouchedChanges(this.control)
                    )
                )
                .subscribe(() => {
                    this.validationMessages.forEach(message => {
                        if (_isNull(this.control.errors)) {
                            message.show = false;
                        } else {
                            message.show = !!this.control.errors[message.for];
                        }
                    });

                    if (this.nuiFormControl) {
                        this.nuiFormControl.isInErrorState =
                            this.control.invalid;
                    }
                });
        }
    }

    public ngOnDestroy(): void {
        clearTimeout(this.controlUpdateTimeout);
    }

    public getWidth(): string {
        return this.customBoxWidth || "100%";
    }

    private updateControlName(): void {
        clearTimeout(this.controlUpdateTimeout);
        const control = this.nuiFormControl;
        // using setTimeout to prevent "expression changed after it has been checked" error
        this.controlUpdateTimeout = setTimeout(() => {
            if (this.nuiFormControl !== control) {
                return;
            }
            if (control.setFormFieldLabel) {
                control.setFormFieldLabel(
                    this.caption ? this.labelId : undefined,
                    this.caption || undefined
                );
            } else if (this.caption) {
                control.ariaLabel = this.caption;
            } else if (
                this.appliedCaption &&
                control.ariaLabel === this.appliedCaption
            ) {
                control.ariaLabel = this.originalControlLabel;
            }
            this.appliedCaption = this.caption;
            if (control.setFormFieldDescription) {
                this.appliedDescription = this.getFieldDescription();
                control.setFormFieldDescription(this.appliedDescription);
            } else {
                control.ariaDescribedby = this.getControlDescription(control);
            }
            if (!control.id) {
                control.id = `${this.labelId}-control`;
            }
            if (control.setFormFieldControlId) {
                const id = this.getNativeControlId(control);
                control.setFormFieldControlId(
                    id !== control.id ? id : undefined
                );
            }
            this.changeDetector.markForCheck();
        });
    }

    private getNativeControlId(
        control: NuiFormFieldControl
    ): string | undefined {
        if (
            control.id &&
            this.nuiFormControlElement?.nativeElement.id === control.id
        ) {
            const generatedId = `${this.labelId}-control`;
            return generatedId === control.id
                ? `${generatedId}-native`
                : generatedId;
        }
        return control.id;
    }

    private getControlDescription(
        control: NuiFormFieldControl
    ): string | undefined {
        const references = (control.ariaDescribedby || "")
            .split(/\s+/)
            .filter(reference => reference && reference !== this.helpId);
        if (this.getFieldDescription()) {
            references.push(this.helpId);
        }
        return references.length
            ? Array.from(new Set(references)).join(" ")
            : undefined;
    }

    private getFieldDescription(): string | undefined {
        return this.hint ||
            this.hintTemplate ||
            this.validationMessages?.some(message => message.show)
            ? this.helpId
            : undefined;
    }

    private hasRequiredField(abstractControl: AbstractControl): boolean {
        if (!abstractControl) {
            return false;
        }

        // There is no way in Angular to understand if certain control has some validator
        // (not a certain error at this moment, but a validator even there are no errors).
        // Only way is to get validator function from the control, fire it and check the result.
        // Works for form group as well.
        // Credits: https://stackoverflow.com/questions/39819123/angular2-find-out-if-formcontrol-has-required-validator
        if (abstractControl.validator) {
            const validator = abstractControl.validator({} as AbstractControl);
            if (validator && validator.required) {
                return true;
            }
        }
        // This also works for a form Group
        if ((abstractControl as FormGroup)["controls"]) {
            _forOwn(
                (abstractControl as FormGroup)["controls"],
                (control: AbstractControl) => {
                    if (control && this.hasRequiredField(control)) {
                        return true;
                    }
                }
            );
        }
        return false;
    }
}
