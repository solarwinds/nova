# Changelog

## [21.0.8] 📅 2026-12-15

### Added

- `@nova-ui/bits` | Added keyboard and non-dragging table column resizing, and keyboard resizing for LTR panels with resolvable numeric size bounds. Panel separators announce their size in whole pixels.
- `@nova-ui/bits` | Added `useRegionLandmark` to `nui-expander`; the body is no longer a `region` landmark by default.
- `@nova-ui/charts` | Added opt-in keyboard tooltip inspection for aligned chart series and optional focusable legend series for focus-driven emphasis.
- `@nova-ui/dashboards` | Added keyboard activation and visible focus to interactive KPI and risk-score tiles while preserving native links.
- `@nova-ui/dashboards` | Added keyboard access to interactive proportional chart legends and separated timeseries legend visibility controls from drilldown links.
- `@nova-ui/dashboards` | Added keyboard reordering to dynamic items, table columns V2, and background-color rules. Generic drag/repeat components and click/tap reordering remain outside this change.

### Fixes

- `@nova-ui/bits` | Improved accessibility across form controls, pickers, panels, expanders, repeat lists, tables and wizards.
- `@nova-ui/bits` | Corrected checkbox, switch and radio accessible names, label relationships, descriptions and states. Preserved explicit accessible names, prevented duplicate captions and conflicting input IDs, and kept unnamed radio groups independent.
- `@nova-ui/bits` | Preserved consumer-provided descriptions when form-field hints change and corrected form-field updates in OnPush hosts.
- `@nova-ui/bits` | Exposed progressbar semantics only on the progress bar, including determinate zero and indeterminate values.
- `@nova-ui/bits` | Improved keyboard access and focus visibility for tabs, hoverable and collapsible panels, sortable table headers, menus and toolbars.
- `@nova-ui/bits` | Improved dialog and wizard focus management, including responsive wizard navigation, active-step removal, removed dialog openers and dialogs across multiple containers.
- `@nova-ui/bits` | Corrected popover Escape dismissal and Tab/Shift+Tab navigation. Fixed lazy popup initialization, canceled stale open/close timers and preserved native activation of host-referenced popups.
- `@nova-ui/bits` | Corrected menu keyboard focus and active-descendant semantics. Escape now closes a menu inside a dialog without dismissing the dialog.
- `@nova-ui/bits` | Preserved paginator focus after page changes, including disabled Previous/Next controls, Shadow DOM and virtualized/body-appended popups. Improved popup Escape dismissal, focus-leave handling and logical Tab order.
- `@nova-ui/bits` | Preserved numeric zero values in SelectV2 selections and option updates, and added numbers to the option value type.
- `@nova-ui/bits` | Enforced toast activation limits and queue ordering, and canceled pending activation when toasts are cleared, removed or destroyed.
- `@nova-ui/bits` | Aligned message dismiss buttons with status icons, including wrapped messages.
- `@nova-ui/charts` | Excluded series marked `preprocess: false` from percentage-area stack totals.
- `@nova-ui/dashboards` | Restored keyboard scrolling in table widgets and made overflowing scroll areas keyboard-focusable regions named by their widget titles.
- `@nova-ui/dashboards` | Displayed accessible placeholders for unavailable PerfStack values and supported per-series multipliers in percentage-stacked legends while preserving missing values and legacy fallback behavior.
- `@nova-ui/dashboards` | Improved widget editor and Remove Widget menu keyboard navigation, dismissal and focus recovery after widget removal.
- `@nova-ui/dashboards` | Improved widget-header link accessibility and accessible names for empty or whitespace-only interactive KPI and risk-score tiles.

## [21.0.7] 📅 2026-12-01

### Fixes

- `@nova-ui/dashboards` | Improved link accessibility in widget headers (WCAG 2.4.4).

## [21.0.5] 📅 2026-12-01

### Fixes

- `@nova-ui/bits` | Improved tab accessibility by aligning tab and panel IDs, adding APG keyboard navigation with roving `tabindex`, exposing disabled states, and adding `ariaLabel` support. `nui-tab-heading` sets `aria-controls` when a controlled panel ID is provided through `ariaControls`.
- `@nova-ui/bits` | Improved switch accessibility by enabling Enter key activation, correctly associating projected labels, preventing duplicate element IDs, and adding a localized fallback accessible name.
- `@nova-ui/dashboards` | Fixed regression in keyboard scrolling in Modern Dashboard table widgets
- Prettier formatting fixes across the project

## [21.0.4] 📅 2026-09-16

### Added

- `@nova-ui/dashboards` | Decoupled KPI tile and proportional chart into reusable view components (`KpiTileViewComponent`, `ProportionalChartViewComponent`)
- `@nova-ui/dashboards` | Added `ViewsModule` exposing reusable module-based view components for use outside of widget context

### Fixes

- `@nova-ui/bits` | A11y fixies for Home Summary
- `@nova-ui/bits` | A11y fixies for Search component
- `@nova-ui/bits` | new accessible blue for active menu button text
- Essentional A11y fixies
- `@nova-ui/bits` | Added unique IDs to expander landmarks
- `@nova-ui/bits` | A11y fixes for nui-toolbar
- Prettier fix

## [21.0.3] 📅 2026-08-04

### Fixes

- `@nova-ui/bits` | Added unique IDs to expander landmarks

## [21.0.2] 📅 2026-07-13

### Fixes

- `@nova-ui/bits` | A11y fix for nui-checkbox

## [21.0.1] 📅 2026-05-27

### Added

- `@nova-ui/bits` | Add range filter component with demos, public API exports, and test coverage

### Fixes

- `@nova-ui/bits` | Improve accessibility for Home Summary
- `@nova-ui/bits` | Improve accessibility for Search component
- `@nova-ui/dashboards` | Improve table widget paginator and search subscription handling
- `@nova-ui/bits` | A11y fixies for Home Summary
- `@nova-ui/bits` | A11y fixies for Search component

## [21.0.0] 📅 2026-05-18

### Angular upgrade 21

## [20.0.5] 📅 2026-05-07

### Added

- `@nova-ui/dashboards` | Fixed display transforms on the chart

## [20.0.4] 📅 2026-03-24

### Added

- `@nova-ui/dashboards` | Update timeseries widget to allow values over 100 percents

## [20.0.3] 📅 2026-02-18

### Internal improvements

- Test rewrite playwright to use new test setup and helpers

## [20.0.0] 📅 2025-10-01

### Angular upgrade 20

## [19.0.3] 📅 2025-05-26

### Initial playwrite e2e tests migration

## [19.0.2] 📅 2025-09-30

### Added

- `@nova-ui/bits` | Added colorpicker
- `@nova-ui/bits` | Added nui-tab heading is accessible with keyboard

## [19.0.0] 📅 2025-05-26

### Angular upgrade 19

## [17.0.3] 📅 2025-08-06

### Fixes

- `@nova-ui/dashboards` | Fix kpi scale brokers duplication on config change

## [17.0.0] 📅 2025-04-20

### Angular upgrade 17

## [16.0.9] 📅 2025-04-02

### Fixes

- `@nova-ui/dashboards` | Fix kpi scale for values
- `@nova-ui/dashboards` | Fix editor preview component
- `@nova-ui/dashboards` | Fix search addon listening chagnes

## [16.0.8] 📅 2025-04-02

### Fixes

- `@nova-ui/dashboards` | Fix selection config
- `@nova-ui/dashboards` | Added ability to listen preview component through the cloner

## [16.0.6] 📅 2025-03-12

### Added

- `@nova-ui/bits` | Added unit conversion for milliseconds

## [16.0.3] 📅 2025-02-14

### Added

- `@nova-ui/dasbhard` | Added table widget bus events for select items

### Bugfix

- `@nova-ui/dashboards` | Bug fix widget table with paginator, search with selection

## [16.0.2] 📅 2024-11-20

### Angular 16 update

### Bugfix

- `@nova-ui/bits` | fix memory leaks
- `@nova-ui/dashboards` | remove warnings in formatter for prod
- `@nova-ui/dashboards` | Bug fix widget table scroll type
- `@nova-ui/dashboards` | Bug fix wiget timeseries dark mode

## [15.0.10] 📅 2024-09-04

### Added

- `@nova-ui/bits` | Added `selectionConfig` input and made `selectable` deprecated in the table component.
- `@nova-ui/dashboards` | Added `selectionConfiguration` option to the table widget configuration.

## [15.0.9] 📅 2024-08-04

### Bugfix

- `@nova-ui/dashboards` | Fix KPI widget empty state icon
- `@nova-ui/bits` `@nova-ui/charts` `@nova-ui/dashboards` | Update vulnerable crypto-js
- `@nova-ui/bits` `@nova-ui/charts` `@nova-ui/dashboards` | Fix nova-docs source code paths

## [15.0.8] 📅 2024-06-03

### Added

- `@nova-ui/dashboards` | Paginator added for table widget.

### Bugfix

- `@nova-ui/dashboards` | Added missing empty image for _nuiListWidgetComponent_ with no data.
- `@nova-ui/dashboards` | Added missing empty image for all Empty widgets.

## [15.0.6] 📅 2024-05-13

### Bugfix

- `@nova-ui/bits` | Properly show _niuMenuComponent_ popup when menu button is located at the bottom right corner of the viewport.

## [12.0.43] 📅 2023-04-09

### Added

- `@nova-ui/bits` | _nuiTooltipEllipsis_ added input for tooltip. Used on overflowing text.

## [15.0.5] 📅 2024-03-18

- `@nova-ui/bits` | _NUI-6198_ | Fix unwanted dialog dismiss when opened from `ngOnInit`

## [15.0.2] 📅 2023-08-24

- `@nova-ui/bits` `@nova-ui/charts` `@nova-ui/dashboards` | Upgraded to Angular v15 (compatible with v16 apps)

## [13.0.1] 📅 2022-11-16

- `@nova-ui/bits` `@nova-ui/charts` `@nova-ui/dashboards` | Upgraded to Angular v13 (compatible with v14 apps)

## [12.0.8] 📅 2022-07-27

### Bugfix

- `@nova-ui/bits` | _unitConversionConstants_ fixed typo in Gbps (was Gpbs)

## [12.0.7] 📅 2022-06-30

### Added

- `@nova-ui/bits` | _NUI-6180_ | _ToolbarComponent_ now has default message for state with no items (implemented using new **nui-toolbar-message** component which can also be used by consumers explicitly inside **nui-toolbar**)

### Bugfix

- `@nova-ui/dashboards` | _DashboardUnitConversionPipe_ now takes unit type to determine nuit number base

## [12.0.6] 📅 2022-05-25

### Bugfix

- `@nova-ui/dashboards` | Fixed bug, when "Explore this data" in the widget's header icon does not open a defined URL in some cases.

## [12.0.5] 📅 2022-05-04

### Bugfix

- `@nova-ui/dashboards` | _NUI-6169_ | Fixed url interaction handler provider

## [12.0.4] 📅 2022-04-29

### Added

- `@nova-ui/bits` | _NUI-6163_ | Added _preventRowClick_ flag on **nui-repeater** (to be used when items contain clickable content)

## [12.0.3] 📅 2022-04-14

### Bugfix

- `@nova-ui/dashboards` | _NUI-6169_ | Usage of lodash template, which is considered unsafe by 'Content Security Policy' and the evaluation of template is blocked by browser, was replaced with safer (explicit) property evaluation.

## [12.0.2] 📅 2022-03-29

### Bugfix

- `@nova-ui/bits` | _NUI-431_ | Properly show tooltip on hover in overlapping scrollable container.

## [12.0.1] 📅 2022-03-14

### Bugfix

- `@nova-ui/bits` | _NUI-426_ | Properly update _pageSize_ in **nui-paginator** on input change.

## [12.0.0] 📅 2022-02-22

### Upgrade

- `@nova-ui/bits` `@nova-ui/charts` `@nova-ui/dashboards` | Upgraded to Angular v12 (compatible with v13 apps)
