import { StickerFormatType } from "discord-api-types/v10";
import { type Html, html } from "./html.ts";
import type { ImageBases } from "./image-bases.ts";
import type { StickerInput } from "./input.ts";

const stickerUrlOf = (sticker: StickerInput, bases: ImageBases): string | undefined => {
	if (sticker.id === undefined || sticker.format_type === StickerFormatType.Lottie) return undefined;
	const extension = sticker.format_type === StickerFormatType.GIF ? "gif" : "png";
	return `${bases.discordMedia}/stickers/${sticker.id}.${extension}?size=160`;
};

const stickerToHtml = (sticker: StickerInput, bases: ImageBases): Html => {
	const url = stickerUrlOf(sticker, bases);
	return url === undefined
		? html`<div class="unsupported">sticker ${sticker.name ?? ""} (Lottie stickers are not drawn)</div>`
		: html`<img class="sticker" src="${url}" alt="${sticker.name ?? ""}">`;
};

export const stickersToHtml = (stickers: readonly StickerInput[], bases: ImageBases): Html =>
	html`<div class="stickers">${stickers.map((sticker) => stickerToHtml(sticker, bases))}</div>`;
