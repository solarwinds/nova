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

import { CdkDragDrop, CdkDragStart } from "@angular/cdk/drag-drop";
import {
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    EventEmitter,
    inject,
    Input,
    OnDestroy,
    OnInit,
    Output,
    ViewEncapsulation,
} from "@angular/core";
import { FormArray, FormBuilder, FormGroup, Validators } from "@angular/forms";
import { startWith, takeUntil } from "rxjs/operators";

import { IEvent, LoggerService } from "@nova-ui/bits";

import { BaseLayout } from "../../../components/layouts/base-layout";
import { PizzagnaService } from "../../../pizzagna/services/pizzagna.service";
import {
    IComponentConfiguration,
    IHasChangeDetector,
    IHasForm,
} from "../../../types";
import { KeyboardReorder } from "../../keyboard-reorder";
import { IItemConfiguration } from "../types";

/** @ignore */
@Component({
    selector: "nui-items-dynamic",
    templateUrl: "./items-dynamic.component.html",
    styleUrls: ["items-dynamic.component.less"],
    providers: [KeyboardReorder],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    // eslint-disable-next-line @angular-eslint/prefer-standalone -- Preserve the existing NgModule-based library API.
    standalone: false,
})
export class ItemsDynamicComponent
    extends BaseLayout
    implements IHasChangeDetector, IHasForm<FormArray>, OnInit, OnDestroy
{
    static lateLoadKey = "ItemsDynamicComponent";
    private static reorderInstructionsCounter = 0;

    @Input() items: IItemConfiguration[] = [];
    @Input() moveButtons = true;
    @Input() nodes: string[];
    @Input() headerPrefix: string;
    @Output() formReady = new EventEmitter<FormArray>();
    @Output() itemsChange = new EventEmitter();

    public form: FormArray;
    public height: number;
    public headerMap: Map<string, string> = new Map<string, string>();
    public readonly reorderInstructionsId = `nui-items-dynamic-reorder-instructions-${ItemsDynamicComponent.reorderInstructionsCounter++}`;
    public readonly reorder = inject<KeyboardReorder<string>>(KeyboardReorder);

    /* eslint-disable @angular-eslint/prefer-inject -- Preserve the public constructor signature for existing consumers. */
    constructor(
        changeDetector: ChangeDetectorRef,
        pizzagnaService: PizzagnaService,
        logger: LoggerService,
        private formBuilder: FormBuilder
    ) {
        super(changeDetector, pizzagnaService, logger);
        this.reorder.configure(
            () => this.nodes ?? [],
            (from, to) => {
                this.moveItem(from, to);
                // Render the new order before the controller restores focus and scrolls.
                this.updateNodeConfigs();
                this.changeDetector.detectChanges();
            },
            id =>
                !this.moveButtons ||
                !this.form?.at(this.nodes.indexOf(id))?.enabled,
            () => this.changeDetector.markForCheck()
        );
    }
    /* eslint-enable @angular-eslint/prefer-inject */

    public getItemForNode(
        node: IComponentConfiguration
    ): IItemConfiguration | undefined {
        return this.items.find(item => item.id === node.id);
    }

    public getNodes(): string[] {
        return this.nodes;
    }

    public ngOnInit(): void {
        this.form = this.formBuilder.array([], Validators.required);
        this.formReady.emit(this.form);
    }

    public onEvent(componentId: string, event: IEvent): void {
        // TODO: refactor
        const item = this.items.find(i => i.id === componentId);
        const index = this.items.findIndex(i => i.id === componentId);

        if (event.id === "formReady" && item) {
            this.onFormReady(item, event.payload, index);
        }

        if (event.id === "formDestroy") {
            this.onFormDestroy(event.payload);
        }
    }

    public onFormReady(
        item: IItemConfiguration,
        form: FormGroup,
        index: number
    ): void {
        const childForm = this.formBuilder.group({
            id: [item.id],
            componentType: [item.componentType],
            properties: form,
        });

        this.form.setControl(index, childForm);

        setTimeout(() => {
            const label = form.get(`${item.id}/description`)?.get("label");
            label?.valueChanges
                .pipe(startWith(label.value), takeUntil(this.destroyed$))
                .subscribe((value: string) => {
                    this.headerMap.set(item.id, value || "");
                    this.changeDetector.markForCheck();
                });
        });
    }

    public onFormDestroy(form: FormGroup): void {
        // using setTimeout to allow the change detection cycle to finish before updating the form
        setTimeout(() => {
            // remove form
            let i = 0;
            for (; i < this.form.length; i++) {
                if (this.form.at(i).get("properties") === form) {
                    break;
                }
            }

            this.form.removeAt(i);
            // triggers form change
            this.form.patchValue(this.form.value, { emitEvent: true });
        });
    }

    public trackBy(index: number, item: IItemConfiguration): string {
        return item.id;
    }

    public removeItem(
        item: IItemConfiguration | undefined,
        index: number
    ): void {
        if (!item) {
            throw new Error("Unable to remove undefined item from pizzagna");
        }
        this.reorder.cancel();

        // remove item configuration - this will cause the onFormDestroy to be called for related form after component disappears from the view
        this.itemsChange.emit(this.items.filter(it => it !== item));
        this.items.splice(index, 1);

        this.nodes.splice(index, 1);
        this.pizzagnaService.removeComponents(item.id);
    }

    public moveItem(index: number, toIndex: number): void {
        const items = [...this.items];
        const item = items.splice(index, 1);
        items.splice(toIndex, 0, ...item);

        const nodes = [...this.nodes];
        const node = nodes.splice(index, 1);
        nodes.splice(toIndex, 0, ...node);
        this.nodes = [...nodes];
        if (this.reorder.activeItem !== undefined) {
            // Keep the local input view current while consecutive keyboard moves are made.
            this.items = items;
        }

        this.moveFormValues(index, toIndex);
        this.itemsChange.emit(items);
        // triggers form change - setTimeout because we need to wait first for items to update
        setTimeout(() => {
            this.form.setValue(this.form.value, { emitEvent: true });
        });
    }

    public drop(event: CdkDragDrop<string[]>): void {
        this.moveItem(event.previousIndex, event.currentIndex);
    }

    public cdkDragStarted(event: CdkDragStart): void {
        this.reorder.finish();
        this.height = event.source.element.nativeElement.offsetHeight;
    }

    private moveFormValues(index: number, toIndex: number) {
        const oldValue = this.form.at(index);
        // Publish only the completed move; an intermediate removal deletes the tile's preview configuration.
        this.form.removeAt(index, { emitEvent: false });
        this.form.insert(toIndex, oldValue, { emitEvent: false });
    }

    public ngOnDestroy(): void {
        // Ensures that any base class observables are unsubscribed.
        super.ngOnDestroy();
    }
}
