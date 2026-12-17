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

import { ComponentFixture, TestBed } from "@angular/core/testing";
import { SafeHtml } from "@angular/platform-browser";
import _sample from "lodash/sample";

import { ImageComponent } from "./image.component";
import { IImagesPresetItem } from "./public-api";
import { imagesPresetToken } from "../../constants/images.constants";
import { LoggerService } from "../../services/log-service";
import { UtilService } from "../../services/util.service";
import { getA11yState, IA11yState } from "../../spec-helpers/a11y";

function unwrapSafeHtml(safeHtml: SafeHtml): string {
    return (safeHtml as { changingThisBreaksApplicationSecurity: string })
        .changingThisBreaksApplicationSecurity;
}

describe("components >", () => {
    describe("image >", () => {
        let fixture: ComponentFixture<ImageComponent>;
        let subject: ImageComponent;
        const imagesPreset = [
            {
                svgFile: "test-image-one.svg",
                name: "test-image-one",
                brushType: "filled",
                code: "<svg>test svg</svg>",
            },
            {
                svgFile: "test-image-two.svg",
                name: "test-image-two",
                brushType: "filled",
                code: "<svg>test svg</svg>",
            },
            {
                svgFile: "no-data-to-show.svg",
                name: "no-data-to-show",
                brushType: "filled",
                code: "<svg>no data</svg>",
            },
            {
                svgFile: "no-search-results.svg",
                name: "no-search-results",
                brushType: "filled",
                code: "<svg>no results</svg>",
            },
        ] as Array<IImagesPresetItem>;

        beforeEach(() => {
            TestBed.configureTestingModule({
                imports: [ImageComponent],
                providers: [
                    UtilService,
                    LoggerService,
                    { provide: imagesPresetToken, useValue: imagesPreset },
                ],
            });

            fixture = TestBed.createComponent(ImageComponent);
            subject = fixture.componentInstance;
        });

        describe("getImageTemplate", () => {
            it("returns image code by given image name", () => {
                const image = _sample(imagesPreset);
                const imageName = image?.name;
                const expectedImageCode = image?.code as string;

                fixture.componentRef.setInput("image", imageName);
                fixture.detectChanges();

                const result = unwrapSafeHtml(subject.imageTemplate());
                expect(result).toContain(expectedImageCode);
            });

            it("returns default image template if there is no image in the preset", () => {
                const imageName = "unavailableImage";
                const description = "Unavailable image";
                const expectedImageTemplate = `<img src="${imageName}" alt="${description}">`;

                fixture.componentRef.setInput("image", imageName);
                fixture.componentRef.setInput("description", description);
                fixture.detectChanges();

                const result = unwrapSafeHtml(subject.imageTemplate());
                expect(result).toContain(expectedImageTemplate);
            });
        });

        describe("accessibility", () => {
            let host: HTMLElement;

            const hidden: IA11yState = {
                role: "presentation",
                ariaHidden: "true",
                ariaLabel: null,
            };
            const named = (ariaLabel: string): IA11yState => ({
                role: "img",
                ariaHidden: null,
                ariaLabel,
            });
            const altOf = (): string | null | undefined =>
                host.querySelector("img")?.getAttribute("alt");
            const setInputs = (inputs: Record<string, unknown>): void => {
                Object.entries(inputs).forEach(([name, value]) =>
                    fixture.componentRef.setInput(name, value)
                );
                fixture.detectChanges();
            };

            beforeEach(() => {
                host = fixture.nativeElement;
            });

            it("hides an external image without a description and warns, unless it is marked decorative", () => {
                const warn = jasmine.createSpy("warn");
                spyOnProperty(
                    TestBed.inject(LoggerService),
                    "warn",
                    "get"
                ).and.returnValue(warn);
                setInputs({ image: "/img/bell-icon.svg" });

                expect(altOf()).toBe("");
                expect(getA11yState(host)).toEqual(hidden);
                expect(warn).toHaveBeenCalledTimes(1);

                warn.calls.reset();
                setInputs({ decorative: true });

                expect(altOf()).toBe("");
                expect(warn).not.toHaveBeenCalled();
            });

            it("uses the full description as native alt without a second image role", () => {
                const description = `SolarWinds "Logo"`;
                setInputs({ image: "/img/logo.png", description });

                expect(altOf()).toBe(description);
                expect(getA11yState(host)).toEqual({
                    role: null,
                    ariaHidden: null,
                    ariaLabel: null,
                });
            });

            it("names preset SVGs only by their description and hides them otherwise", () => {
                setInputs({ image: "test-image-one" });
                expect(getA11yState(host)).toEqual(hidden);

                setInputs({ description: "Empty state" });
                expect(getA11yState(host)).toEqual(named("Empty state"));

                setInputs({ decorative: true });
                expect(getA11yState(host)).toEqual(hidden);
            });

            it("hides an inline image object without a description and lets a description name it", () => {
                setInputs({ image: { ...imagesPreset[0] } });
                expect(getA11yState(host)).toEqual(hidden);

                setInputs({ description: "Inline image" });
                expect(getA11yState(host)).toEqual(named("Inline image"));
            });

            it("names the built-in empty-state presets unless a description or decorative is set", () => {
                setInputs({ image: "no-data-to-show" });
                expect(getA11yState(host)).toEqual(named("No data to show"));

                setInputs({ image: "no-search-results" });
                expect(getA11yState(host)).toEqual(named("No search results"));

                setInputs({ description: "Nothing found" });
                expect(getA11yState(host)).toEqual(named("Nothing found"));

                setInputs({ decorative: true });
                expect(getA11yState(host)).toEqual(hidden);
            });

            it("renders an empty alt for an inline data image without a description", () => {
                setInputs({
                    image: "data:image/png;base64,iVBORw0KGgo=",
                    decorative: false,
                });

                expect(altOf()).toBe("");
                expect(getA11yState(host).ariaLabel).toBeNull();
            });
        });
    });
});
