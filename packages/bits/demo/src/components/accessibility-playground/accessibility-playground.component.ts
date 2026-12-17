import { Component, inject, TemplateRef } from "@angular/core";

import {
    DialogService,
    NuiButtonModule,
    NuiDialogModule,
    NuiFormFieldModule,
    NuiPanelModule,
    NuiSearchModule,
    NuiSelectV2Module,
    NuiWizardModule,
} from "@nova-ui/bits";

@Component({
    selector: "nui-accessibility-playground",
    standalone: true,
    imports: [
        NuiButtonModule,
        NuiDialogModule,
        NuiFormFieldModule,
        NuiPanelModule,
        NuiSearchModule,
        NuiSelectV2Module,
        NuiWizardModule,
    ],
    templateUrl: "./accessibility-playground.component.html",
})
export class AccessibilityPlaygroundComponent {
    private readonly dialogService = inject(DialogService);
    public wizardTitle = "Select nodes";
    public dialogHeadingLevel: 1 | 2 = 1;
    public panelHeadingLevel: 2 | 4 = 4;
    public landmarkLabel = "Alerts table search";
    public selectCaption = "Icon";
    public selectLabel = "";

    public openDialog(content: TemplateRef<unknown>): void {
        this.dialogService.open(content);
    }
}
