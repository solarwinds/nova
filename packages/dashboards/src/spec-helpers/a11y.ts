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

export interface IA11yState {
    role: string | null;
    ariaHidden: string | null;
    ariaLabel: string | null;
}

/**
 * Reads the attributes that make up an element's accessible state, so a spec can assert them with one `toEqual`.
 */
export function getA11yState(element: Element | null | undefined): IA11yState {
    return {
        role: element?.getAttribute("role") ?? null,
        ariaHidden: element?.getAttribute("aria-hidden") ?? null,
        ariaLabel: element?.getAttribute("aria-label") ?? null,
    };
}

/**
 * Returns the `aria-label` of every element matching the selector, in document order.
 */
export function getAriaLabels(
    root: ParentNode,
    selector: string
): Array<string | null> {
    return Array.from(root.querySelectorAll(selector)).map(element =>
        element.getAttribute("aria-label")
    );
}
