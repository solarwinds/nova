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

import { NgModule } from "@angular/core";

import { WizardFooterActionDirective } from "./wizard-footer-action.directive";
import { WizardStepComponent } from "./wizard-step.component";
import { WizardComponent } from "./wizard.component";
import { NuiCommonModule } from "../../common/common.module";
import { NuiBusyModule } from "../busy/busy.module";
import { NuiButtonModule } from "../button/button.module";
import { NuiIconModule } from "../icon/icon.module";
import { NuiSpinnerModule } from "../spinner/spinner.module";

/**
 * @ignore
 */
@NgModule({
    imports: [
        WizardFooterActionDirective,
        NuiCommonModule,
        NuiButtonModule,
        NuiBusyModule,
        NuiIconModule,
        NuiSpinnerModule,
    ],
    declarations: [WizardComponent, WizardStepComponent],
    exports: [
        WizardComponent,
        WizardStepComponent,
        WizardFooterActionDirective,
    ],
    providers: [],
})
export class NuiWizardModule {}
