// © 2026 SolarWinds Worldwide, LLC. All rights reserved.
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

import { Component, QueryList, ViewChildren } from "@angular/core";
import { ComponentFixture, TestBed } from "@angular/core/testing";

import { TabComponent } from "../tab/tab.component";
import { NuiTabsModule } from "../tabs.module";

@Component({
    template: `
        <nui-tab-group [vertical]="vertical">
            <nui-tab tabId="first" heading="First">First content</nui-tab>
            <nui-tab tabId="second" heading="Second" [disabled]="secondDisabled"
                >Second content</nui-tab
            >
            <nui-tab tabId="third" heading="Third">Third content</nui-tab>
        </nui-tab-group>
    `,
    standalone: false,
})
class TestTabGroupComponent {
    public vertical = false;
    public secondDisabled = false;
    @ViewChildren(TabComponent) public tabs: QueryList<TabComponent>;
}

@Component({
    template: `
        <nui-tab-group>
            <nui-tab heading="Disabled" [disabled]="true"
                >Disabled content</nui-tab
            >
            <nui-tab heading="Enabled">Enabled content</nui-tab>
        </nui-tab-group>
    `,
    standalone: false,
})
class TestFirstDisabledTabGroupComponent {}

@Component({
    template: `
        <nui-tab-group>
            <nui-tab heading="First" [disabled]="true">First content</nui-tab>
            <nui-tab heading="Second" [disabled]="true">Second content</nui-tab>
        </nui-tab-group>
    `,
    standalone: false,
})
class TestAllDisabledTabGroupComponent {}

@Component({
    template: `
        <nui-tab-group>
            <nui-tab heading="First">First content</nui-tab>
            <nui-tab heading="Second">Second content</nui-tab>
        </nui-tab-group>
    `,
    standalone: false,
})
class TestGeneratedTabGroupComponent {}

describe("components > tab group", () => {
    let componentFixture: ComponentFixture<TestTabGroupComponent>;
    let subject: TestTabGroupComponent;

    /**
     * Angular 21 fixtures use zoneless change detection: a plain property
     * change on the host component leaves its view clean, so the update pass
     * skips it and the no-changes pass throws NG0100. Mark the host dirty
     * before running change detection after mutating it.
     */
    const updateHost = () => {
        componentFixture.changeDetectorRef.markForCheck();
        componentFixture.detectChanges();
    };

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [NuiTabsModule],
            declarations: [
                TestTabGroupComponent,
                TestFirstDisabledTabGroupComponent,
                TestAllDisabledTabGroupComponent,
                TestGeneratedTabGroupComponent,
            ],
        });
        componentFixture = TestBed.createComponent(TestTabGroupComponent);
        subject = componentFixture.componentInstance;
        componentFixture.detectChanges();
    });

    it("should connect every tab to its panel and set panel tabindex", () => {
        const tabs =
            componentFixture.nativeElement.querySelectorAll("[role='tab']");
        const panels =
            componentFixture.nativeElement.querySelectorAll(
                "[role='tabpanel']"
            );

        expect(tabs.length).toBe(3);
        expect(panels.length).toBe(3);

        tabs.forEach((tab: HTMLElement, index: number) => {
            const tabComponent = subject.tabs.toArray()[index];
            const panel = panels[index] as HTMLElement;

            expect(tab.id).toBe(`tab-${tabComponent.tabId}`);
            expect(tab.getAttribute("aria-controls")).toBe(panel.id);
            expect(panel.id).toBe(`panel-${tabComponent.tabId}`);
            expect(panel.getAttribute("aria-labelledby")).toBe(tab.id);
        });

        expect(panels[0].getAttribute("tabindex")).toBe("0");
        expect(panels[1].getAttribute("tabindex")).toBe("-1");
        expect(panels[2].getAttribute("tabindex")).toBe("-1");
    });

    it("should expose semantic state and activate a tab with Enter and Space", () => {
        subject.secondDisabled = true;
        updateHost();

        const tablist =
            componentFixture.nativeElement.querySelector("[role='tablist']");
        const tabs =
            componentFixture.nativeElement.querySelectorAll("[role='tab']");
        const panels =
            componentFixture.nativeElement.querySelectorAll(
                "[role='tabpanel']"
            );

        expect(tablist.getAttribute("aria-orientation")).toBeNull();
        expect(tabs[1].getAttribute("aria-disabled")).toBe("true");
        expect(tabs[0].getAttribute("aria-selected")).toBe("true");

        tabs[2].dispatchEvent(
            new KeyboardEvent("keydown", {
                key: "Enter",
                code: "Enter",
                bubbles: true,
                cancelable: true,
            })
        );
        componentFixture.detectChanges();

        expect(tabs[2].getAttribute("aria-selected")).toBe("true");
        expect(tabs[0].getAttribute("aria-selected")).toBe("false");
        expect(panels[2].getAttribute("tabindex")).toBe("0");

        tabs[0].dispatchEvent(
            new KeyboardEvent("keydown", {
                key: " ",
                code: "Space",
                bubbles: true,
                cancelable: true,
            })
        );
        componentFixture.detectChanges();

        expect(tabs[0].getAttribute("aria-selected")).toBe("true");
        expect(panels[0].getAttribute("tabindex")).toBe("0");

        subject.vertical = true;
        updateHost();
        expect(tablist.getAttribute("aria-orientation")).toBe("vertical");
    });

    it("should select the first enabled tab when the first tab is disabled", () => {
        const disabledFixture = TestBed.createComponent(
            TestFirstDisabledTabGroupComponent
        );
        disabledFixture.detectChanges();

        const tabs =
            disabledFixture.nativeElement.querySelectorAll("[role='tab']");

        expect(tabs[0].getAttribute("aria-disabled")).toBe("true");
        expect(tabs[0].getAttribute("aria-selected")).toBe("false");
        expect(tabs[0].getAttribute("tabindex")).toBe("-1");
        expect(tabs[1].getAttribute("aria-selected")).toBe("true");
        expect(tabs[1].getAttribute("tabindex")).toBe("0");
    });

    it("should not activate a disabled tab with keyboard input", () => {
        subject.secondDisabled = true;
        updateHost();

        const tabs =
            componentFixture.nativeElement.querySelectorAll("[role='tab']");
        tabs[1].dispatchEvent(
            new KeyboardEvent("keydown", {
                key: "Enter",
                code: "Enter",
                bubbles: true,
            })
        );
        tabs[1].dispatchEvent(
            new KeyboardEvent("keydown", {
                key: " ",
                code: "Space",
                bubbles: true,
            })
        );
        componentFixture.detectChanges();

        expect(tabs[0].getAttribute("aria-selected")).toBe("true");
        expect(tabs[1].getAttribute("aria-selected")).not.toBe("true");
        expect(tabs[1].getAttribute("aria-disabled")).toBe("true");
        expect(tabs[1].getAttribute("tabindex")).toBe("-1");
    });

    it("should leave all tabs inactive when every tab is disabled", () => {
        const disabledFixture = TestBed.createComponent(
            TestAllDisabledTabGroupComponent
        );
        disabledFixture.detectChanges();

        const tabs =
            disabledFixture.nativeElement.querySelectorAll("[role='tab']");

        tabs.forEach((tab: HTMLElement) => {
            expect(tab.getAttribute("aria-selected")).not.toBe("true");
            expect(tab.getAttribute("aria-disabled")).toBe("true");
            expect(tab.getAttribute("tabindex")).toBe("-1");
        });
    });

    it("should keep generated tab and panel ids unique", () => {
        const generatedFixture = TestBed.createComponent(
            TestGeneratedTabGroupComponent
        );
        generatedFixture.detectChanges();

        const tabs =
            generatedFixture.nativeElement.querySelectorAll("[role='tab']");
        const panels =
            generatedFixture.nativeElement.querySelectorAll(
                "[role='tabpanel']"
            );
        const tabIds = Array.from(tabs as NodeListOf<HTMLElement>).map(
            tab => tab.id
        );
        const panelIds = Array.from(panels as NodeListOf<HTMLElement>).map(
            panel => panel.id
        );

        expect(new Set(tabIds).size).toBe(2);
        expect(new Set(panelIds).size).toBe(2);
        tabs.forEach((tab: HTMLElement) => {
            const panel = generatedFixture.nativeElement.querySelector(
                `#${tab.getAttribute("aria-controls")}`
            );
            expect(panel?.getAttribute("aria-labelledby")).toBe(tab.id);
        });
    });

    it("should reveal focused overflowing tabs without selecting them", () => {
        const host: HTMLElement = componentFixture.nativeElement;
        const container = host.querySelector<HTMLElement>(
            ".nui-tabs__container"
        )!;
        const viewport = container.parentElement!;
        const tab = host.querySelectorAll<HTMLElement>("[role='tab']")[2];
        spyOn(viewport, "getBoundingClientRect").and.returnValue(
            new DOMRect(100, 0, 100, 50)
        );
        const tabRect = spyOn(tab, "getBoundingClientRect").and.returnValue(
            new DOMRect(170, 0, 50, 50)
        );
        Object.defineProperty(viewport, "clientWidth", { value: 100 });
        Object.defineProperty(container, "scrollWidth", { value: 300 });
        container.style.marginLeft = "-180px";
        const selected = tab.getAttribute("aria-selected");

        tab.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));

        expect(container.style.marginLeft).toBe("-200px");
        expect(tab.getAttribute("aria-selected")).toBe(selected);
        expect(subject.tabs.first.active).toBeTrue();

        container.style.marginLeft = "-20px";
        tabRect.and.returnValue(new DOMRect(80, 0, 50, 50));
        tab.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
        expect(container.style.marginLeft).toBe("0px");
    });

    it("should not shift visible tabs or react to focus in nested tablists", () => {
        const host: HTMLElement = componentFixture.nativeElement;
        const container = host.querySelector<HTMLElement>(
            ".nui-tabs__container"
        )!;
        const tab = host.querySelectorAll<HTMLElement>("[role='tab']")[0];
        spyOn(
            container.parentElement!,
            "getBoundingClientRect"
        ).and.returnValue(new DOMRect(100, 0, 100, 50));
        spyOn(tab, "getBoundingClientRect").and.returnValue(
            new DOMRect(120, 0, 50, 50)
        );
        Object.defineProperty(container.parentElement!, "clientWidth", {
            value: 100,
        });
        Object.defineProperty(container, "scrollWidth", { value: 300 });
        container.style.marginLeft = "-50px";
        tab.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
        expect(container.style.marginLeft).toBe("-50px");

        const nestedList = document.createElement("div");
        nestedList.setAttribute("role", "tablist");
        const nestedTab = document.createElement("span");
        nestedTab.setAttribute("role", "tab");
        nestedList.appendChild(nestedTab);
        container.appendChild(nestedList);
        const measure = spyOn(nestedTab, "getBoundingClientRect");
        nestedTab.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
        expect(measure).not.toHaveBeenCalled();
        expect(container.style.marginLeft).toBe("-50px");
    });

    it("should move focus with arrows, Home, and End including wrap-around", () => {
        const tabs =
            componentFixture.nativeElement.querySelectorAll("[role='tab']");

        tabs[0].focus();
        tabs[0].dispatchEvent(
            new KeyboardEvent("keydown", {
                code: "ArrowRight",
                bubbles: true,
            })
        );
        expect(document.activeElement).toBe(tabs[1]);

        tabs[1].dispatchEvent(
            new KeyboardEvent("keydown", {
                code: "ArrowRight",
                bubbles: true,
            })
        );
        expect(document.activeElement).toBe(tabs[2]);

        // Wrap around from last to first
        tabs[2].dispatchEvent(
            new KeyboardEvent("keydown", {
                code: "ArrowRight",
                bubbles: true,
            })
        );
        expect(document.activeElement).toBe(tabs[0]);

        // Wrap around from first to last with ArrowLeft
        tabs[0].dispatchEvent(
            new KeyboardEvent("keydown", {
                code: "ArrowLeft",
                bubbles: true,
            })
        );
        expect(document.activeElement).toBe(tabs[2]);

        tabs[2].dispatchEvent(
            new KeyboardEvent("keydown", { code: "Home", bubbles: true })
        );
        expect(document.activeElement).toBe(tabs[0]);

        tabs[0].dispatchEvent(
            new KeyboardEvent("keydown", { code: "End", bubbles: true })
        );
        expect(document.activeElement).toBe(tabs[2]);
    });

    it("should skip disabled tabs during arrow navigation", () => {
        subject.secondDisabled = true;
        updateHost();

        const tabs =
            componentFixture.nativeElement.querySelectorAll("[role='tab']");

        tabs[0].focus();
        tabs[0].dispatchEvent(
            new KeyboardEvent("keydown", {
                code: "ArrowRight",
                bubbles: true,
            })
        );
        expect(document.activeElement).toBe(tabs[2]);

        tabs[2].dispatchEvent(
            new KeyboardEvent("keydown", {
                code: "ArrowLeft",
                bubbles: true,
            })
        );
        expect(document.activeElement).toBe(tabs[0]);
    });

    it("should navigate vertically with ArrowDown and ArrowUp", () => {
        subject.vertical = true;
        updateHost();

        const tabs =
            componentFixture.nativeElement.querySelectorAll("[role='tab']");

        tabs[0].focus();
        tabs[0].dispatchEvent(
            new KeyboardEvent("keydown", {
                code: "ArrowDown",
                bubbles: true,
            })
        );
        expect(document.activeElement).toBe(tabs[1]);

        tabs[1].dispatchEvent(
            new KeyboardEvent("keydown", {
                code: "ArrowDown",
                bubbles: true,
            })
        );
        expect(document.activeElement).toBe(tabs[2]);

        // Wrap around vertically
        tabs[2].dispatchEvent(
            new KeyboardEvent("keydown", {
                code: "ArrowDown",
                bubbles: true,
            })
        );
        expect(document.activeElement).toBe(tabs[0]);

        tabs[0].dispatchEvent(
            new KeyboardEvent("keydown", {
                code: "ArrowUp",
                bubbles: true,
            })
        );
        expect(document.activeElement).toBe(tabs[2]);
    });
});
