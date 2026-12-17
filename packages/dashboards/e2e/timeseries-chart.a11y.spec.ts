import type { Locator, Page } from "@playwright/test";

import { expect, Helpers, test } from "@nova-ui/bits/sdk/atoms-playwright";

const rulesToDisable: string[] = [];

function getWidget(page: Page, title: string): Locator {
    return page.locator("nui-widget").filter({
        has: page.getByRole("heading", { name: title, exact: true }),
    });
}

test.describe("a11y: timeseries chart non-text content", () => {
    test.describe("with a legend", () => {
        test.beforeEach(async ({ page }) => {
            await Helpers.prepareBrowser("test/timeseries", page);
            await expect(
                getWidget(page, "Status Chart in PerfStack").getByRole("img", {
                    name: /^Status chart: Average GPU Load/,
                })
            ).toBeVisible();
        });

        test("names the chart and the icon-only controls in the accessibility tree", async ({
            page,
        }) => {
            const widget = getWidget(page, "Status Chart in PerfStack");

            await expect(
                widget.getByRole("img", {
                    name: "Status chart: Average CPU Load, status changes: 8",
                })
            ).toBeVisible();
            await widget.locator("nui-legend-series").first().hover();
            await expect(
                widget.getByRole("button", { name: "Remove metric" })
            ).toHaveCount(1);
            await expect(
                widget.getByRole("img", { name: "Up", exact: true })
            ).toHaveCount(1);
            await expect(
                widget.getByRole("img", { name: "Warning", exact: true })
            ).toHaveCount(1);
        });

        test("hides every unnamed icon from assistive technologies", async ({
            page,
        }) => {
            const unnamedIcons = getWidget(
                page,
                "Status Chart in PerfStack"
            ).locator("nui-icon:not([role='img'])");

            expect(await unnamedIcons.count()).toBeGreaterThan(0);
            expect(
                await unnamedIcons.evaluateAll(icons =>
                    icons.every(
                        icon =>
                            icon.getAttribute("aria-hidden") === "true" &&
                            !icon.hasAttribute("aria-label")
                    )
                )
            ).toBe(true);
        });

        test("should have no accessibility violations", async ({
            runA11yScan,
        }) => {
            await runA11yScan("nui-widget", rulesToDisable);
        });
    });

    test.describe("without a legend", () => {
        test.beforeEach(async ({ page }) => {
            await Helpers.prepareBrowser("test/timeseries?legend=none", page);
        });

        test("names the chart with the latest value of each series", async ({
            page,
        }) => {
            const widget = getWidget(page, "Line Chart in PerfStack");

            await expect(widget.locator("nui-legend")).toHaveCount(0);
            await expect(
                widget.getByRole("img", {
                    name: /^Timeseries chart: Events: \S+, Events: \S+, Events: \S+/,
                })
            ).toBeVisible();
        });

        test("should have no accessibility violations", async ({
            page,
            runA11yScan,
        }) => {
            await expect(
                getWidget(page, "Line Chart in PerfStack").getByRole("img", {
                    name: /^Timeseries chart:/,
                })
            ).toBeVisible();
            await runA11yScan("nui-widget", rulesToDisable);
        });
    });
});
