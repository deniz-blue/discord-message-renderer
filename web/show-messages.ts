import "../src/core/style.css";
import "../src/core/themes.css";
import type { RenderInput } from "../src/core/input.ts";
import { type RenderOptions, defaultFont, fontOf, fontStylesheetUrl } from "../src/core/options.ts";
import { renderMessagesHtml } from "../src/core/render.ts";
import { replaceFailedImagesWithPlaceholders } from "./failed-images.ts";
import "./fonts.css";

const loadGoogleFontUnlessBundled = (fontLink: HTMLLinkElement, family: string): void => {
	if (family === defaultFont) fontLink.removeAttribute("href");
	else fontLink.href = fontStylesheetUrl(family);
};

export const showMessages = (target: HTMLElement, fontLink: HTMLLinkElement, input: RenderInput, options: RenderOptions): void => {
	target.innerHTML = renderMessagesHtml(input, options);
	if (target.firstElementChild !== null) replaceFailedImagesWithPlaceholders(target.firstElementChild);
	loadGoogleFontUnlessBundled(fontLink, fontOf(options));
};
