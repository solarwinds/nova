export interface A11yGraphicOptions {
    decorative?: boolean; // undefined treated as true by caller if desired
    explicitRole?: "img" | "presentation" | null;
    label?: string | null;
    hasAlt?: boolean; // true if native <img alt> exists
    statusParts?: string[]; // additional semantic qualifiers (statuses)
}

export interface A11yGraphicResult {
    role: string | null;
    ariaHidden: string | null;
    ariaLabel: string | null;
}

/**
 * Computes role, aria-hidden, and aria-label for graphics (icons/images) with consistent rules:
 * - Decorative defaults to presentation + aria-hidden
 * - role="img" only if a non-empty accessible name is available
 * - Explicit role overrides are honored but guarded against invalid accessible name cases
 */
export function computeA11yForGraphic(
    opts: A11yGraphicOptions
): A11yGraphicResult {
    const decorative = opts.decorative !== false; // undefined => decorative
    const normalizedLabel = normalizeLabel(
        decorative ? null : opts.label ?? null
    );
    const statusLabel = buildStatusLabel(normalizedLabel, opts.statusParts);

    let role: string | null = null;
    if (decorative) {
        role = "presentation";
    } else if (opts.explicitRole) {
        if (opts.explicitRole === "img") {
            role = normalizedLabel ? "img" : null;
        } else if (opts.explicitRole === "presentation") {
            role = "presentation";
        }
    } else {
        // Infer role from presence of alt or label
        if (opts.hasAlt || normalizedLabel) {
            role = "img";
        } else {
            role = "presentation";
        }
    }

    const ariaHidden = role !== "img" ? "true" : null;

    // Provide aria-label only if role is img, no native alt, and we have a label
    const ariaLabel = role === "img" && !opts.hasAlt ? statusLabel : null;

    return { role, ariaHidden, ariaLabel };
}

/**
 * Localized text alternative for a known `status_*` icon.
 * Returns null for any other icon, which then stays decorative unless the caller supplies a label.
 */
export function getStatusIconLabel(iconName?: string | null): string | null {
    switch (iconName?.trim().toLowerCase()) {
        case "status_acknowledged":
            return $localize`Acknowledged`;
        case "status_critical":
            return $localize`Critical`;
        case "status_disabled":
            return $localize`Disabled`;
        case "status_down":
            return $localize`Down`;
        case "status_external":
            return $localize`External`;
        case "status_inactive":
            return $localize`Inactive`;
        case "status_issues":
            return $localize`Issues`;
        case "status_missing":
            return $localize`Missing`;
        case "status_mixed":
            return $localize`Mixed`;
        case "status_notrunning":
            return $localize`Not running`;
        case "status_reserved":
            return $localize`Reserved`;
        case "status_shutdown":
            return $localize`Shut down`;
        case "status_sleep":
            return $localize`Sleeping`;
        case "status_standby":
            return $localize`Standby`;
        case "status_suspended":
            return $localize`Suspended`;
        case "status_testing":
            return $localize`Testing`;
        case "status_transient":
            return $localize`Transient`;
        case "status_undefined":
            return $localize`Undefined`;
        case "status_unknown":
            return $localize`Unknown`;
        case "status_unmanaged":
            return $localize`Unmanaged`;
        case "status_unplugged":
            return $localize`Unplugged`;
        case "status_unreachable":
            return $localize`Unreachable`;
        case "status_up":
            return $localize`Up`;
        case "status_used":
            return $localize`Used`;
        case "status_warning":
            return $localize`Warning`;
        default:
            return null;
    }
}

/**
 * Localized text alternative for a severity/status value shared by messages, toasts, dialogs and notices.
 * Returns an empty string for unknown values so callers can choose their own fallback.
 */
export function getSeverityLabel(severity?: string | null): string {
    switch (severity?.toLowerCase()) {
        case "critical":
            return $localize`Critical`;
        case "error":
            return $localize`Error`;
        case "warning":
            return $localize`Warning`;
        case "info":
            return $localize`Information`;
        case "ok":
        case "success":
            return $localize`Success`;
        default:
            return "";
    }
}

function normalizeLabel(raw: string | null | undefined): string | null {
    if (!raw) {
        return null;
    }
    const trimmed = raw.trim();
    return trimmed.length ? trimmed : null;
}

function buildStatusLabel(
    base: string | null,
    parts?: string[]
): string | null {
    if (!base) {
        return null;
    }
    const valid = (parts || []).map(p => p?.trim()).filter(p => !!p);
    return valid.length ? `${base} ${valid.join(" ")}` : base;
}
