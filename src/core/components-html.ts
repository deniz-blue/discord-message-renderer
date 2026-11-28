import {
	type APIButtonComponent,
	type APIContainerComponent,
	type APIMediaGalleryComponent,
	type APIMessageComponent,
	type APISectionComponent,
	type APISelectMenuComponent,
	type APISeparatorComponent,
	ButtonStyle,
	ComponentType,
	SeparatorSpacingSize,
} from "discord-api-types/v10";
import { fileCardToHtml, mediaMosaicToHtml } from "./attachments-html.ts";
import { emojiToHtml } from "./emoji.ts";
import { type Html, html, safeColor, safeUrl } from "./html.ts";
import type { RenderSettings } from "./input.ts";
import { markdownToHtml } from "./markdown-html.ts";

const buttonClasses: Record<ButtonStyle, string> = {
	[ButtonStyle.Primary]: "primary",
	[ButtonStyle.Secondary]: "secondary",
	[ButtonStyle.Success]: "success",
	[ButtonStyle.Danger]: "danger",
	[ButtonStyle.Link]: "secondary",
	[ButtonStyle.Premium]: "primary",
};

const linkIcon = html`<svg class="link-icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M15 2a1 1 0 1 0 0 2h3.59l-7.3 7.3a1 1 0 0 0 1.42 1.4L20 5.42V9a1 1 0 1 0 2 0V3a1 1 0 0 0-1-1h-6ZM5 3a3 3 0 0 0-3 3v13a3 3 0 0 0 3 3h13a3 3 0 0 0 3-3v-6a1 1 0 1 0-2 0v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h6a1 1 0 1 0 0-2H5Z"/></svg>`;

const chevron = html`<svg class="chevron" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M5.3 9.3a1 1 0 0 1 1.4 0l5.3 5.29 5.3-5.3a1 1 0 1 1 1.4 1.42l-6 6a1 1 0 0 1-1.4 0l-6-6a1 1 0 0 1 0-1.42Z"/></svg>`;

const buttonToHtml = (button: APIButtonComponent, settings: RenderSettings): Html => {
	const label = "label" in button ? button.label : undefined;
	const emoji = "emoji" in button ? button.emoji : undefined;
	const classes = `button ${buttonClasses[button.style]}${button.disabled === true ? " disabled" : ""}`;
	return html`<span class="${classes}">${emojiToHtml(emoji, settings.imageBases)}${label !== undefined ? html`<span>${label}</span>` : false}${button.style === ButtonStyle.Link ? linkIcon : false}</span>`;
};

const selectToHtml = (select: APISelectMenuComponent): Html => {
	const chosen = select.type === ComponentType.StringSelect ? select.options.filter((option) => option.default === true) : [];
	const text = chosen.length > 0 ? chosen.map((option) => option.label).join(", ") : (select.placeholder ?? "Make a selection");
	return html`<div class="select${chosen.length > 0 ? " chosen" : ""}${select.disabled === true ? " disabled" : ""}"><span>${text}</span>${chevron}</div>`;
};

const sectionToHtml = (section: APISectionComponent, settings: RenderSettings): Html =>
	html`<div class="section"><div class="section-text">${section.components.map((part) => componentToHtml(part, settings))}</div><div class="section-accessory">${componentToHtml(section.accessory, settings)}</div></div>`;

const galleryToHtml = (gallery: APIMediaGalleryComponent): Html =>
	mediaMosaicToHtml(gallery.items.map((item) => ({ url: item.media.url, description: item.description, spoiler: item.spoiler })));

const separatorToHtml = (separator: APISeparatorComponent): Html => {
	const large = separator.spacing === SeparatorSpacingSize.Large;
	return html`<div class="separator${large ? " large" : ""}${separator.divider === false ? "" : " divider"}"></div>`;
};

const containerToHtml = (container: APIContainerComponent, settings: RenderSettings): Html => {
	const accent = safeColor(container.accent_color ?? undefined);
	const style = accent === undefined ? "" : `--accent:${accent}`;
	return html`<div class="container${accent === undefined ? "" : " accented"}" style="${style}">${container.components.map((part) => componentToHtml(part, settings))}</div>`;
};

export const componentToHtml = (component: APIMessageComponent, settings: RenderSettings): Html => {
	switch (component.type) {
		case ComponentType.ActionRow: return html`<div class="action-row">${component.components.map((part) => componentToHtml(part, settings))}</div>`;
		case ComponentType.Button: return buttonToHtml(component, settings);
		case ComponentType.StringSelect:
		case ComponentType.UserSelect:
		case ComponentType.RoleSelect:
		case ComponentType.MentionableSelect:
		case ComponentType.ChannelSelect: return selectToHtml(component);
		case ComponentType.TextDisplay: return markdownToHtml(component.content, settings);
		case ComponentType.Section: return sectionToHtml(component, settings);
		case ComponentType.Thumbnail: return html`<img class="thumbnail" src="${safeUrl(component.media.url)}" alt="${component.description ?? ""}">`;
		case ComponentType.MediaGallery: return galleryToHtml(component);
		case ComponentType.File: return fileCardToHtml(component.name ?? component.file.url.replace(/^attachment:\/\//, ""), component.size);
		case ComponentType.Separator: return separatorToHtml(component);
		case ComponentType.Container: return containerToHtml(component, settings);
		default: return html`<div class="unsupported">component type ${(component as { type: number }).type}</div>`;
	}
};
