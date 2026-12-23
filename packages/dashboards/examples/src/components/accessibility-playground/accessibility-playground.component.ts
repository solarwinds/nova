import { DatePipe } from "@angular/common";
import { Component, inject, Injectable, Input } from "@angular/core";
import { BehaviorSubject } from "rxjs";

import {
    ClientSideDataSource,
    DataSourceFeatures,
    EventBus,
    IDataField,
    SearchService,
    VirtualViewportManager,
} from "@nova-ui/bits";
import {
    DATA_SOURCE,
    DynamicComponentCreator,
    ITableWidgetConfig,
    NuiDashboardsModule,
    PIZZAGNA_EVENT_BUS,
    PizzagnaService,
    ProviderRegistryService,
    WidgetConfigurationService,
} from "@nova-ui/dashboards";

@Injectable()
class PlaygroundDataSource extends ClientSideDataSource<{ name: string }> {
    public busy = new BehaviorSubject(false);
    public features = new DataSourceFeatures({ search: { enabled: true } });

    constructor() {
        super(inject(SearchService));
        this.setData([{ name: "Alpha" }, { name: "Beta" }]);
        this.setSearchProperties(["name"]);
    }
}

@Component({
    selector: "nui-playground-table-widget",
    standalone: true,
    imports: [NuiDashboardsModule],
    providers: [
        DatePipe,
        DynamicComponentCreator,
        PizzagnaService,
        ProviderRegistryService,
        VirtualViewportManager,
        WidgetConfigurationService,
        { provide: PIZZAGNA_EVENT_BUS, useClass: EventBus },
        { provide: DATA_SOURCE, useClass: PlaygroundDataSource },
    ],
    template: `
        <nui-widget-header
            [title]="title"
            [url]="linked ? '#/accessibility-playground' : ''"
            [editMode]="editMode"
            [editable]="false"
            [removable]="false"
            [hideMenu]="true"></nui-widget-header>
        <div style="height: 150px">
            <nui-table-widget
                componentId="qa-table"
                [configuration]="configuration"
                [widgetData]="data"
                [dataFields]="dataFields"
                [totalItems]="data.length"
                [range]="data.length"
                [sortable]="false"></nui-table-widget>
        </div>
    `,
})
export class PlaygroundTableWidgetComponent {
    @Input() public title = "";
    @Input() public linked = false;
    @Input() public editMode = false;

    public readonly data = [{ name: "Alpha" }, { name: "Beta" }];
    public readonly dataFields: IDataField[] = [
        { id: "name", label: "Name", dataType: "string" },
    ];
    public readonly configuration: ITableWidgetConfig = {
        columns: [
            {
                id: "name",
                label: "Name",
                isActive: true,
                formatter: {
                    componentType: "RawFormatterComponent",
                    properties: { dataFieldIds: { value: "name" } },
                },
            },
        ],
        sorterConfiguration: { sortBy: "name", descendantSorting: false },
        searchConfiguration: { enabled: true },
    };
}

@Component({
    selector: "nui-accessibility-playground",
    standalone: true,
    imports: [PlaygroundTableWidgetComponent],
    templateUrl: "./accessibility-playground.component.html",
})
export class AccessibilityPlaygroundComponent {
    public firstTitle = "Active nodes";
    public firstLinked = false;
    public editMode = false;
}
