import { ok } from "node:assert/strict";
import { test } from "node:test";
import { renderMessagesHtml } from "./render.ts";

const message = {
	author: { id: "684259561846079524", avatar: "6a09" },
	content: "hi 👋 <:wave:1>",
	reactions: [{ emoji: { id: "2", name: "party", animated: true }, count: 1 }],
	sticker_items: [{ id: "3", name: "cat", format_type: 1 }],
};

test("an image base URL replaces every CDN the renderer builds addresses for", () => {
	const html = renderMessagesHtml({ messages: [message] }, { imageBaseUrl: "/discord-images" });
	for (const path of ["avatars/684259561846079524/6a09.png", "twemoji/1f44b.svg", "emojis/1.webp", "emojis/2.gif", "stickers/3.png"]) {
		ok(html.includes(`src="/discord-images/${path}`), path);
	}
	ok(!html.includes("https://"));
});

test("without an image base URL images come from Discord and Twemoji", () => {
	const html = renderMessagesHtml({ messages: [message] }, {});
	ok(html.includes('src="https://cdn.discordapp.com/emojis/1.webp'));
	ok(html.includes('src="https://cdn.jsdelivr.net/npm/@twemoji/svg@15.0.0/1f44b.svg"'));
	ok(html.includes('src="https://media.discordapp.net/stickers/3.png'));
});
