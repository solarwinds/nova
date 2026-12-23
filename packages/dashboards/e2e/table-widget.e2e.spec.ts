import { expect, Helpers, test } from "@nova-ui/bits/sdk/atoms-playwright";

test("names table searches using their widget titles", async ({ page }) => {
    await Helpers.prepareBrowser("prototypes/table", page);

    for (const title of [
        "Table Widget with paginator!",
        "Table Widget with virtual scroll!",
    ]) {
        const widget = page.locator("nui-widget").filter({
            has: page.locator("h2").filter({ hasText: title }),
        });
        await widget.getByRole("button", { name: "Expand header" }).click();
        await expect(
            widget.getByRole("heading", { name: title, exact: true })
        ).toBeVisible();
        const search = widget.getByRole("search");
        await expect(search).toHaveAccessibleName(`Search ${title}`);
        await expect(search.getByRole("searchbox")).toHaveAccessibleName(
            "Search"
        );
    }
});

test("keeps table search label references valid as the title changes", async ({
    page,
}) => {
    await Helpers.prepareBrowser("accessibility-playground", page);

    const widget = page.locator("nui-playground-table-widget").first();
    const search = widget.getByRole("search");
    const expectValidReferences = async (name: string) => {
        await expect(search).toHaveAccessibleName(name);
        const referencesResolve = await search.evaluate(element =>
            (element.getAttribute("aria-labelledby") || "")
                .split(/\s+/)
                .every(id => !!id && !!document.getElementById(id))
        );
        expect(referencesResolve).toBe(true);
    };

    await expectValidReferences("Search Active nodes");
    await page
        .getByRole("button", { name: "Clear title", exact: true })
        .click();
    await expectValidReferences("Search");
    await page.getByRole("button", { name: "Toggle title link" }).click();
    await expectValidReferences("Search");
    await page.getByRole("button", { name: "Whitespace title" }).click();
    await expectValidReferences("Search");
    await page.getByRole("button", { name: "Set title", exact: true }).click();
    await expectValidReferences("Search Active nodes");
});

test("selects a table data source by mouse inside the configurator", async ({
    page,
}) => {
    await Helpers.prepareBrowser("test/table", page);
    await page
        .getByRole("checkbox", { name: "Edit Mode", exact: true })
        .click();
    const widget = page.locator("nui-widget").filter({
        has: page.getByRole("heading", {
            name: "Another Table Widget!",
            exact: true,
        }),
    });
    await widget.locator("button.nui-widget-header__action-edit").click();

    const dialog = page.getByRole("dialog", { name: "Widget configuration" });
    await dialog.getByRole("button", { name: /^Data Source\b/ }).click();
    const trigger = dialog.getByRole("combobox", {
        name: "Select Data Source",
        exact: true,
    });
    await expect(trigger).toHaveText("TestTableDataSource2");

    const triggerId = await trigger.getAttribute("id");
    const listbox = page.locator(
        `[role="listbox"][data-nui-overlay-owner="${triggerId}"]`
    );
    await trigger.click();
    await listbox
        .getByRole("option", {
            name: "TestTableDataSource",
            exact: true,
        })
        .click();

    await expect(trigger).toHaveText("TestTableDataSource");
    await expect(listbox).toBeHidden();
});
