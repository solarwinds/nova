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
    animate,
    AnimationBuilder,
    AnimationFactory,
    AnimationPlayer,
    style,
} from "@angular/animations";
import {
    afterNextRender,
    AfterRenderRef,
    AfterViewInit,
    ChangeDetectorRef,
    Component,
    ElementRef,
    EventEmitter,
    inject,
    Input,
    Injector,
    OnChanges,
    OnDestroy,
    OnInit,
    Output,
    Renderer2,
    SimpleChanges,
    ViewChild,
    ViewContainerRef,
    ViewEncapsulation,
} from "@angular/core";
import isUndefined from "lodash/isUndefined";
import uniqueId from "lodash/uniqueId";
import { Subject, Subscription } from "rxjs";
import { debounceTime } from "rxjs/operators";

import {
    PanelBackgroundColor,
    PanelModes,
    PanelStates,
    SizeParameters,
} from "./public-api";

// <example-url>./../examples/index.html#/panel</example-url>

const panelMap: any = {
    top: {
        orientation: "top",
        icon: {
            collapsed: "double-caret-down",
            opened: "double-caret-up",
        },
    },
    bottom: {
        orientation: "bottom",
        icon: {
            collapsed: "double-caret-up",
            opened: "double-caret-down",
        },
    },
    right: {
        orientation: "right",
        icon: {
            collapsed: "double-caret-left",
            opened: "double-caret-right",
        },
    },
    left: {
        orientation: "left",
        icon: {
            collapsed: "double-caret-right",
            opened: "double-caret-left",
        },
    },
};

@Component({
    selector: "nui-panel",
    templateUrl: "./panel.component.html",
    styleUrls: ["./panel.component.less"],
    encapsulation: ViewEncapsulation.None,
    standalone: false,
})
export class PanelComponent
    implements AfterViewInit, OnChanges, OnInit, OnDestroy
{
    public static ANIMATION_TIME = 300;
    public static RESIZE_DIRECTIVE_WIDTH = "8px";
    public static SIZE_VALUES: any = {
        width: {
            COLLAPSED_VALUE: "40px",
            MIN_VALUE: "150px",
            DEFAULT_VALUE: "250px",
            MAX_VALUE: "90%",
        },
        height: {
            COLLAPSED_VALUE: "40px",
            MIN_VALUE: "40px",
            DEFAULT_VALUE: "120px",
            MAX_VALUE: "90%",
        },
    };

    /**
     * Use this attribute to set the mode of the panel, by default is set to 'static',
     * collapsible mode allows panel to be opened or collapsed, 'hoverable' mode make panel displayed with the hover,
     * 'closable' allows to close panel by click.
     */

    @Input() panelMode = PanelModes.static;

    /**
     * Use this attribute to set the text for the header if transclusion of custom header content is not being used.
     */
    @Input() heading: string;

    /**
     * Set this to true in order to set the collapsed state of the side pane
     */
    @Input() set isCollapsed(value: boolean) {
        // used to catch first ngOnChanges
        if (!isUndefined(this._isCollapsed)) {
            this.defineIsCollapsed(value);
        } else {
            this._isCollapsed = false;
        }
    }

    get isCollapsed(): boolean {
        return this._isCollapsed;
    }

    /**
     * Show sidebar over content if displacePrimaryContent = false, show sidebar near content if displacePrimaryContent = true
     */
    @Input() displacePrimaryContent = true;

    /**
     * Set this to true in order to hide the side pane. This may be useful if you want to use nui-panel but want to
     * show the left pane conditionally.
     */
    @Input() set isHidden(value: boolean) {
        if (this.isClosable && this._isHidden !== value) {
            this.toggleHideOrCollapsed();
        }
    }

    get isHidden(): boolean {
        return this._isHidden;
    }

    /**
     * Define orientation of a panel. Possible values are: "right", "left", "top", "bottom"
     */
    @Input() orientation: string = "left";

    /**
     * Use this attribute to make side pane resizable.
     */
    @Input() isResizable = false;

    /**
     * Use this attribute to remove default padding from header.
     */
    @Input() headerPadding = true;

    /**
     * Use this attribute to remove default padding from side pane body.
     */
    @Input() sidePaneBodyPadding = true;

    /**
     * Use this attribute to set pane right border dark color.
     */
    @Input() darkBorder = false;

    /**
     * Use this attribute to set the desired size for the side pane in pixels. The default is 250px.
     */
    @Input() paneSize: string;

    @Input() panelBackgroundColor: PanelBackgroundColor =
        PanelBackgroundColor.colorBgLight;

    @Input() paneCollapsedSize: string;
    @Input() paneMinSize: string;
    @Input() paneMaxSize: string;

    @Output() collapsed: EventEmitter<boolean> = new EventEmitter<boolean>();
    @Output() hidden: EventEmitter<boolean> = new EventEmitter<boolean>();

    @ViewChild("mainContent", { read: ViewContainerRef })
    private panelMainContent: ViewContainerRef;
    @ViewChild("headerContent", { read: ViewContainerRef })
    private headerContent: ViewContainerRef;
    @ViewChild("footerContent", { read: ViewContainerRef })
    private footerContent: ViewContainerRef;
    @ViewChild("sidePaneContainer", { static: true, read: ViewContainerRef })
    private sidePaneContainer: ViewContainerRef;

    public displayFooter = true;
    public displayPanelHeader = true;
    public isCollapsible = false;
    public isClosable = false;
    public isHoverable = false;
    public isAnimating = false;
    public readonly resizeHeadingId = uniqueId("nui-panel-heading-");

    public get resizeLabelledBy(): string | null {
        if (!this.displayPanelHeader) {
            return null;
        }
        if (this.heading) {
            return this.resizeHeadingId;
        }
        const header: HTMLElement | undefined =
            this.headerContent?.element.nativeElement;
        return (
            header?.querySelector<HTMLElement>("[nuiPanelEmbeddedHeading]")
                ?.id || null
        );
    }

    public get expandCollapseAriaLabel(): string {
        return this._isCollapsed
            ? $localize`Expand panel`
            : $localize`Collapse panel`;
    }

    public get hoverPanelAriaLabel(): string {
        return this.heading || $localize`Panel`;
    }

    public get resizeAriaLabel(): string {
        return this.heading
            ? $localize`Resize panel: ${this.heading}`
            : $localize`Resize panel`;
    }

    private _isCollapsed: boolean;
    private _isHidden: boolean = false;
    private _viewInitialized = false;
    private toggles = new Subject<boolean>();
    private togglesSubscription: Subscription;
    private _expandAnimationFactory?: AnimationFactory;
    private _collapseAnimationFactory?: AnimationFactory;
    private lastAnimationPlayer?: AnimationPlayer;
    private pointerInside = false;
    private readonly injector = inject(Injector);
    private resizeHeadingRender?: AfterRenderRef;
    private dismissedByKeyboard = false;
    private pendingHoverExpanded?: boolean;

    constructor(
        private renderer: Renderer2,
        private builder: AnimationBuilder,
        private changeDetectorRef: ChangeDetectorRef
    ) {}

    public ngOnInit(): void {
        this.defineSizes();
        this.defineState();
        this.togglesSubscription = this.toggles
            .pipe(debounceTime(PanelComponent.ANIMATION_TIME))
            .subscribe(expanded => this.applyHoverState(expanded));
    }

    public ngOnChanges(changes: SimpleChanges): void {
        if (changes["isResizable"] || changes["heading"]) {
            this.resizeHeadingRender?.destroy();
            this.resizeHeadingRender = this.isResizable
                ? afterNextRender(
                      () => {
                          this.resizeHeadingRender = undefined;
                          this.identifyResizeHeading();
                      },
                      { injector: this.injector }
                  )
                : undefined;
        }
        if (changes["panelMode"] && changes["panelMode"].isFirstChange()) {
            this.defineSizes();
        }
        this.updatePaneContainerSizeWithoutAnimation();
        if (changes["panelMode"]) {
            this.defineState();
        }
        if (changes["isCollapsed"] && changes["isCollapsed"].isFirstChange()) {
            this.isCollapsed = changes.isCollapsed.currentValue;
        }
        if (changes["isHidden"] && changes["isHidden"].isFirstChange()) {
            this.isHidden = changes.isHidden.currentValue;
        }
        // Re-apply margin when relevant inputs change after the view is initialized
        if (
            this._viewInitialized &&
            (changes["displacePrimaryContent"] ||
                changes["isClosable"] ||
                changes["orientation"] ||
                changes["panelMode"])
        ) {
            this.handleContentMargin();
        }
    }

    public ngAfterViewInit(): void {
        this._viewInitialized = true;
        if (this.orientation === panelMap.bottom.orientation) {
            this.isResizable = false;
        }
        this.displayFooter = !this.paneDirectionHorizontal;
        this.checkPanelEmbeddedContent();
        this.handleContentMargin();
        this.updatePaneContainerSizeWithoutAnimation();
    }

    public ngOnDestroy(): void {
        this.resizeHeadingRender?.destroy();
        this.destroyLastAnimationPlayer();
        this.destroyAnimationFactories();
        if (this.togglesSubscription) {
            this.togglesSubscription.unsubscribe();
        }
    }

    public onSizeChanged(newSize: string): void {
        this.paneSize = newSize;
    }

    public get panelClass(): string {
        return panelMap[this.orientation].class;
    }

    public get paneDirectionHorizontal(): boolean {
        return (
            this.orientation === panelMap.top.orientation ||
            this.orientation === panelMap.bottom.orientation
        );
    }

    public get mainIcon(): string {
        return panelMap[this.orientation].icon[this.panelState];
    }

    public toggleEnter(): void {
        if (this.isHoverable) {
            this.pointerInside = true;
            this.dismissedByKeyboard = false;
            this.toggles.next(true);
        }
    }

    public toggleLeave(): void {
        if (this.isHoverable) {
            this.pointerInside = false;
            this.toggles.next(false);
        }
    }

    public onHoverFocusIn(event: FocusEvent): void {
        if (!this.isHoverable) {
            return;
        }
        const pane: HTMLElement = this.sidePaneContainer.element.nativeElement;
        if (
            !(event.relatedTarget instanceof Node) ||
            !pane.contains(event.relatedTarget)
        ) {
            this.dismissedByKeyboard = false;
        }
        if (!this.dismissedByKeyboard) {
            this.toggles.next(true);
            this.applyHoverState(true);
        }
    }

    public onHoverFocusOut(event: FocusEvent): void {
        if (!this.isHoverable) {
            return;
        }
        const pane: HTMLElement = this.sidePaneContainer.element.nativeElement;
        if (
            event.relatedTarget instanceof Node &&
            pane.contains(event.relatedTarget)
        ) {
            return;
        }
        this.toggles.next(this.pointerInside);
    }

    public onHoverKeyDown(event: KeyboardEvent): void {
        if (
            !this.isHoverable ||
            event.defaultPrevented ||
            event.key !== "Escape" ||
            (this.isCollapsed && !this.isAnimating)
        ) {
            return;
        }
        event.preventDefault();
        event.stopPropagation();
        this.dismissedByKeyboard = true;
        const pane: HTMLElement = this.sidePaneContainer.element.nativeElement;
        pane.focus({ preventScroll: true });
        this.toggles.next(false);
        this.applyHoverState(false);
    }

    private applyHoverState(expanded: boolean): void {
        if (!this.isHoverable) {
            return;
        }
        const pane: HTMLElement = this.sidePaneContainer.element.nativeElement;
        const shouldExpand =
            !this.dismissedByKeyboard &&
            (expanded || pane.contains(document.activeElement));
        if (this.isAnimating) {
            this.pendingHoverExpanded = shouldExpand;
            return;
        }
        if (shouldExpand === this._isCollapsed) {
            this.toggleCollapsed();
        }
    }

    public isPanelResizable(): boolean {
        return this.isResizable && !this.isCollapsed;
    }

    public isPanelKeyboardResizable(): boolean {
        return (
            this.isPanelResizable() &&
            !this.isHidden &&
            !this.isAnimating &&
            this.orientation !== panelMap.bottom.orientation &&
            getComputedStyle(this.sidePaneContainer.element.nativeElement)
                .direction !== "rtl"
        );
    }

    private identifyResizeHeading(): void {
        const header: HTMLElement | undefined =
            this.headerContent?.element.nativeElement;
        const heading = header?.querySelector<HTMLElement>(
            "[nuiPanelEmbeddedHeading]"
        );
        if (this.isResizable && heading && !heading.id) {
            this.renderer.setAttribute(heading, "id", this.resizeHeadingId);
            this.changeDetectorRef.markForCheck();
        }
    }

    public toggleHideOrCollapsed(): void {
        if (this.isClosable) {
            this._isHidden = !this._isHidden;
            this.hidden.emit(this._isHidden);
        } else {
            this.toggleCollapsed();
        }
    }

    private toggleCollapsed() {
        const animationFactory = this._isCollapsed
            ? this.expandAnimationFactory
            : this.collapseAnimationFactory;
        const sizeValue = this._isCollapsed
            ? this.paneSize
            : this.paneCollapsedSize;
        const animationPlayer = animationFactory.create(
            this.getPaneContainerElement()
        );
        animationPlayer.play();
        this.isAnimating = true;
        animationPlayer.onDone(() => {
            this.lastAnimationPlayer = animationPlayer;
            this.renderer.setStyle(
                this.getPaneContainerElement(),
                this.sizeParameter,
                sizeValue
            );
            this.destroyLastAnimationPlayer();
            this._isCollapsed = !this._isCollapsed;
            this.collapsed.emit(this._isCollapsed);
            this.isAnimating = false;
            if (this.isResizable) {
                this.isCollapsed
                    ? this.removeMinSize()
                    : this.applyBoundarySizes();
            }
            this.changeDetectorRef.detectChanges();
            const pendingHoverExpanded = this.pendingHoverExpanded;
            this.pendingHoverExpanded = undefined;
            if (this.isHoverable && pendingHoverExpanded !== undefined) {
                this.applyHoverState(pendingHoverExpanded);
            }
        });
    }

    private defineIsCollapsed(isCollapsedToBecome: boolean) {
        if (this._isCollapsed !== isCollapsedToBecome) {
            this.toggleCollapsed();
        }
    }

    public getResizeDirection(): string | undefined {
        switch (this.orientation) {
            case "left":
                return "right";
            case "right":
                return "left";
            case "top":
                return "bottom";
            case "bottom":
                return "top";
            default: {
                return undefined;
            }
        }
    }

    public getPaneSizeMeasurement(): string {
        return this.paneSize.indexOf("%") !== -1 ? "%" : "px";
    }

    public get paneBodyWidth(): string {
        return !this.paneDirectionHorizontal ? this.paneSize : "auto";
    }

    public get paneBodyHeight(): string {
        return this.paneDirectionHorizontal ? this.paneSize : "auto";
    }

    public handleContentMargin(): void {
        if (!this.displacePrimaryContent && !this.isClosable) {
            this.renderer.setStyle(
                this.getPanelMainContentElement(),
                "margin-" + this.orientation,
                this.paneCollapsedSize
            );
        }
    }

    public applyBoundarySizes(): void {
        if (this.isResizable) {
            this.renderer.setStyle(
                this.getPaneContainerElement(),
                "min-" + this.sizeParameter,
                this.paneMinSize
            );
            this.renderer.setStyle(
                this.getPaneContainerElement(),
                "max-" + this.sizeParameter,
                this.paneMaxSize
            );
        }
    }

    public removeMinSize(): void {
        if (this.isResizable) {
            this.renderer.setStyle(
                this.getPaneContainerElement(),
                "min-" + this.sizeParameter,
                "0"
            );
        }
    }

    public toggleCollapsedOnClick(): void {
        if (this.isCollapsible && this.isAnimating) {
            return;
        }
        if (!this.isHoverable) {
            this.toggleHideOrCollapsed();
        }
    }

    public get sizeParameter(): string {
        return this.paneDirectionHorizontal
            ? SizeParameters.height
            : SizeParameters.width;
    }

    public get showDefaultIcon(): boolean {
        return (this.isClosable || this.isCollapsible) && !this.isHoverable;
    }

    private defineState() {
        this.isCollapsible = this.panelMode === PanelModes.collapsible;
        this.isClosable = this.panelMode === PanelModes.closable;
        this.isHoverable = this.panelMode === PanelModes.hoverable;
        if (this.isHoverable) {
            this._isCollapsed = true;
            this.isCollapsible = true;
        }
    }

    private defineSizes(): void {
        this.paneSize =
            this.paneSize ||
            PanelComponent.SIZE_VALUES[this.sizeParameter].DEFAULT_VALUE;
        this.paneCollapsedSize = !this.paneCollapsedSize
            ? PanelComponent.SIZE_VALUES[this.sizeParameter].COLLAPSED_VALUE
            : this.paneCollapsedSize;
        this.paneMinSize = !this.paneMinSize
            ? PanelComponent.SIZE_VALUES[this.sizeParameter].MIN_VALUE
            : this.paneMinSize;
        this.paneMaxSize = !this.paneMaxSize
            ? PanelComponent.SIZE_VALUES[this.sizeParameter].MAX_VALUE
            : this.paneMaxSize;
    }

    private get panelState(): string {
        return this._isCollapsed ? PanelStates.collapsed : PanelStates.opened;
    }

    private checkPanelEmbeddedContent(): void {
        this.displayPanelHeader =
            this.headerContent.element.nativeElement.children.length !== 0;
        this.changeDetectorRef.markForCheck();
    }

    private updatePaneContainerSizeWithoutAnimation(): void {
        // Manually update width of left pane container only if it is expanded.
        if (
            (!this.isCollapsible || !this._isCollapsed) &&
            this.sidePaneContainer
        ) {
            this.applyBoundarySizes();
            this.destroyLastAnimationPlayer();
            this.renderer.setStyle(
                this.getPaneContainerElement(),
                this.sizeParameter,
                this.paneSize
            );
        } else if (this._isCollapsed) {
            this.removeMinSize();
            this.destroyLastAnimationPlayer();
            this.renderer.setStyle(
                this.getPaneContainerElement(),
                this.sizeParameter,
                this.paneCollapsedSize
            );
        }
    }

    private getPaneContainerElement(): ElementRef {
        return this.sidePaneContainer.element.nativeElement;
    }

    private getPanelMainContentElement(): ElementRef {
        return this.panelMainContent.element.nativeElement;
    }

    private get expandAnimationFactory(): AnimationFactory {
        if (!this._expandAnimationFactory || this.isResizable) {
            this._expandAnimationFactory = this.buildAnimationFactory(
                this.paneCollapsedSize,
                this.paneSize
            );
        }
        return this._expandAnimationFactory;
    }

    private get collapseAnimationFactory(): AnimationFactory {
        this.removeMinSize();
        if (!this._collapseAnimationFactory || this.isResizable) {
            this._collapseAnimationFactory = this.buildAnimationFactory(
                this.paneSize,
                this.paneCollapsedSize
            );
        }
        return this._collapseAnimationFactory;
    }

    private buildAnimationFactory(
        startSize: string,
        endSize: string
    ): AnimationFactory {
        if (this.paneDirectionHorizontal) {
            return this.builder.build([
                style({
                    height: startSize,
                }),
                animate(
                    `${PanelComponent.ANIMATION_TIME}ms ease-in-out`,
                    style({ height: endSize })
                ),
            ]);
        }
        return this.builder.build([
            style({
                width: startSize,
            }),
            animate(
                `${PanelComponent.ANIMATION_TIME}ms ease-in-out`,
                style({ width: endSize })
            ),
        ]);
    }

    private destroyLastAnimationPlayer(): void {
        if (this.lastAnimationPlayer) {
            this.lastAnimationPlayer.destroy();
            delete this.lastAnimationPlayer;
        }
    }

    private destroyAnimationFactories(): void {
        delete this._expandAnimationFactory;
        delete this._collapseAnimationFactory;
    }
}
