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

import { FocusMonitor, FocusOrigin } from "@angular/cdk/a11y";
import {
    AfterViewInit,
    Component,
    ContentChildren,
    ElementRef,
    EventEmitter,
    Input,
    OnChanges,
    OnDestroy,
    Output,
    QueryList,
    Renderer2,
    SimpleChanges,
    ViewChild,
    ViewEncapsulation,
} from "@angular/core";
import _isEmpty from "lodash/isEmpty";
import _uniqueId from "lodash/uniqueId";
import { Subject, Subscription } from "rxjs";

import { KEYBOARD_CODE } from "../../../constants/keycode.constants";
import { ButtonSizeType } from "../../../lib/button/public-api";
import { PopupComponent } from "../../popup-adapter/popup-adapter.component";
import { MenuGroupComponent } from "../menu-item/menu-group/menu-group.component";
import { MenuItemBaseComponent } from "../menu-item/menu-item/menu-item-base";
import { MenuKeyControlService } from "../menu-key-control.service";
import { MenuPopupComponent } from "../menu-popup/menu-popup.component";
import { IMenuGroup } from "../public-api";

const menuNavigationKeys: string[] = [
    KEYBOARD_CODE.ARROW_DOWN,
    KEYBOARD_CODE.ARROW_UP,
    KEYBOARD_CODE.HOME,
    KEYBOARD_CODE.END,
    KEYBOARD_CODE.PAGE_DOWN,
    KEYBOARD_CODE.PAGE_UP,
    KEYBOARD_CODE.ESCAPE,
    KEYBOARD_CODE.TAB,
];

/**
 * Examples: <example-url>./../examples/index.html#/menu</example-url><br />
 * "nui-menu" provides simple dropdown menu option with custom items:
 * "nui-header", "nui-divider", "nui-action", "nui-link", "nui-option"
 */
@Component({
    selector: "nui-menu",
    host: {
        "class": "nui-menu",
        "[attr.aria-label]": "title || ariaLabel",
    },
    templateUrl: "./menu.component.html",
    styleUrls: ["./menu.component.less"],
    encapsulation: ViewEncapsulation.None,
    providers: [MenuKeyControlService],
    standalone: false,
})
export class MenuComponent implements AfterViewInit, OnChanges, OnDestroy {
    public iconSize = "";
    public iconColor = "";
    @Input() public widthOfPopup: string;
    @Input() public contextClass: string;
    /**
     * Should dropdown be appended to body or not
     */
    @Input() public appendToBody: boolean;
    /**
     * sets aria-label for menu button
     */
    @Input() public ariaLabel: string;

    @Input() public ariaDescribedby: string = "";
    /**
     * sets title/name for menu button
     */
    @Input() public title: string;
    /**
     * sets size of menu button and caret icon
     * (take a look on nui-button possible sizes)
     */
    @Input() public size?: ButtonSizeType;
    /**
     * sets styles for menu button
     * (take a look on nui-button possible styles)
     */
    @Input() public displayStyle?: string;
    /**
     * Disables menu and prevents it from opening
     */
    @Input() public isDisabled: boolean;
    /**
     * adds additional icon at the left of menu button
     * (take a look on nui-icon possible values)
     */
    @Input() public icon = "caret-down";
    /**
     *Value to be used as menu items data.
     */
    @Input() public itemsSource?: IMenuGroup[];
    /**
     * Event emitted when menu is blurred.
     */
    @Output() public blurred = new EventEmitter();

    public menuOpenStream = new Subject<void>();
    // Only menu that resolves *ngIf on <ng-content> with these menuItems can correctly get ContentChildren
    @ContentChildren(MenuItemBaseComponent, { descendants: true })
    public menuItems: QueryList<MenuItemBaseComponent>;
    @ContentChildren(MenuGroupComponent)
    public menuGroups: QueryList<MenuGroupComponent>;
    @ViewChild(PopupComponent) public popup: PopupComponent;
    @ViewChild(MenuPopupComponent) menuPopup: MenuPopupComponent;
    @ViewChild("menuToggle", { read: ElementRef }) menuToggle: ElementRef;
    @ViewChild("menuContent", { read: ElementRef })
    menuContent: ElementRef<HTMLDivElement>;

    public readonly menuTriggerId = _uniqueId("nui-menu-trigger-");
    public readonly popupContentId = _uniqueId("nui-menu-content-");

    /**
     * Accessible name for the menu toggle.
     */
    public get menuAriaLabel(): string | null {
        return this.ariaLabel || (this.title ? null : $localize`Menu`);
    }

    private menuKeyControlListeners: Function[] = [];
    private focusMonitorSubscription: Subscription;
    private focusMenuWhenOpened = false;
    constructor(
        private keyControlService: MenuKeyControlService,
        private renderer: Renderer2,
        private focusMonitor: FocusMonitor
    ) {}

    public ngOnChanges(changes: SimpleChanges): void {
        if (changes["size"]) {
            // Empty string sets the default size of an icon 16x16 defined by .nui-icon class
            this.iconSize = this.size === ButtonSizeType.compact ? "small" : "";
        }

        if (changes["displayStyle"]) {
            this.iconColor = this.displayStyle === "primary" ? "white" : "";
        }
    }

    public ngAfterViewInit(): void {
        // setting data for key-control service
        this.setKeyboardManagerServiceData();
        // initializing key-control manager
        this.keyControlService.initKeyboardManager();
        // listening to events for key-control
        this.menuKeyControlListeners.push(
            this.renderer.listen(
                this.menuToggle.nativeElement,
                "keydown",
                this.handleMenuKeydown
            ),
            this.renderer.listen(
                this.menuToggle.nativeElement,
                "keyup",
                (event: KeyboardEvent) =>
                    this.keyControlService.handleToggleKeyup(event)
            ),
            this.renderer.listen(
                this.menuToggle.nativeElement,
                "pointerdown",
                () => this.keyControlService.handlePointerInteraction()
            ),
            this.renderer.listen(
                this.menuContent.nativeElement,
                "keydown",
                this.handleMenuKeydown
            ),
            this.renderer.listen(
                this.menuContent.nativeElement,
                "click",
                (event: MouseEvent) =>
                    this.keyControlService.handleItemClick(event),
                { capture: true }
            ),
            this.renderer.listen(
                this.menuContent.nativeElement,
                "pointerenter",
                () => this.keyControlService.handlePointerInteraction()
            )
        );
        // Monitor focus changes for accessibility purposes
        // The FocusMonitor tracks how the element was focused (mouse, keyboard, touch, programmatically)
        // For keyboard accessibility, we only monitor focus but don't auto-open the menu
        // Menu opening is handled by specific key events (ENTER, SPACE, ARROW_DOWN, ARROW_UP) in the keyboard service
        this.focusMonitorSubscription = this.focusMonitor
            .monitor(this.menuToggle)
            .subscribe((origin: FocusOrigin) => {
                // We track focus origin for accessibility purposes but don't auto-open menu
                // TAB key should only move focus, not open menu (violates WCAG 2.1 guidelines)
                // Menu opens only on explicit activation keys: ENTER, SPACE, ARROW_DOWN, ARROW_UP
            });
    }

    public isMenuCompact(): boolean {
        return this.size === "compact";
    }

    public isTitlePresent(): boolean {
        return !_isEmpty(this.title);
    }

    public onBlur(event: FocusEvent): void {
        const nextFocusedElement = event.relatedTarget as Node | null;
        if (
            this.menuToggle.nativeElement.contains(nextFocusedElement) ||
            this.menuContent.nativeElement.contains(nextFocusedElement)
        ) {
            return;
        }

        this.blurred.emit(event);
    }

    public onMenuOpen(isOpen = true): void {
        if (!isOpen) {
            return;
        }

        if (
            this.keyControlService.keyControlItemsSource &&
            !this.keyControlService.keyboardEventsManager &&
            this.menuPopup
        ) {
            this.setKeyboardManagerServiceData();
            this.keyControlService.initKeyboardManager();
        }

        if (this.focusMenuWhenOpened) {
            this.menuContent.nativeElement.focus();
            this.focusMenuWhenOpened = false;
        }

        this.menuOpenStream.next();
    }

    /**
     * @deprecated Menu content keyboard events are handled internally. Kept for API compatibility.
     */
    public onMenuContentKeydown(event: KeyboardEvent): void {
        const target = event.target;
        if (
            event.defaultPrevented ||
            !(target instanceof HTMLElement) ||
            !target.matches("nui-menu-option") ||
            !menuNavigationKeys.includes(event.code)
        ) {
            return;
        }

        const items = this.itemsSource
            ? this.menuPopup?.menuItems
            : this.menuItems;
        const index = items?.toArray().findIndex(item => item.id === target.id);
        if (index === undefined || index < 0) {
            return;
        }
        this.keyControlService.setActiveItem(index);
        this.handleMenuKeydown(event);
        event.stopPropagation();
    }

    public get activeDescendant(): string | null {
        const activeItem =
            this.keyControlService.keyboardEventsManager?.activeItem;
        return activeItem?.menuItem?.nativeElement.id || activeItem?.id || null;
    }

    public get keyboardMode(): boolean {
        return this.keyControlService.keyboardMode;
    }

    public isJustified(): boolean {
        return this.contextClass?.includes("nui-select--justified");
    }

    private readonly handleMenuKeydown = (event: KeyboardEvent): void => {
        if (event.defaultPrevented || this.popup.popupToggle.disabled) {
            return;
        }

        const isOpeningKey =
            event.code === KEYBOARD_CODE.ENTER ||
            event.code === KEYBOARD_CODE.SPACE ||
            event.code === KEYBOARD_CODE.ARROW_DOWN ||
            event.code === KEYBOARD_CODE.ARROW_UP;
        this.focusMenuWhenOpened = !this.popup.isOpen && isOpeningKey;

        if (
            this.popup.isOpen &&
            (isOpeningKey ||
                event.code === KEYBOARD_CODE.HOME ||
                event.code === KEYBOARD_CODE.END ||
                event.code === KEYBOARD_CODE.PAGE_UP ||
                event.code === KEYBOARD_CODE.PAGE_DOWN)
        ) {
            this.menuContent.nativeElement.focus();
        }

        this.keyControlService.handleKeydown(event);
    };

    private setKeyboardManagerServiceData(): void {
        this.keyControlService.menuGroups = this.menuGroups;
        this.keyControlService.menuItems = this.menuItems;
        this.keyControlService.popup = this.popup;
        this.keyControlService.menuToggle = this.menuToggle;
        this.keyControlService.menuContent = this.menuContent;
        this.keyControlService.keyControlItemsSource = !!this.itemsSource;
        this.keyControlService.menuPopup = this.menuPopup;
        this.keyControlService.menuOpenListener = this.menuOpenStream;
    }

    public ngOnDestroy(): void {
        this.menuKeyControlListeners.forEach(listener => listener());
        this.focusMonitorSubscription.unsubscribe();
        this.focusMonitor.stopMonitoring(this.menuToggle);
    }
}
