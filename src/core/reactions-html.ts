import { emojiToHtml } from "./emoji.ts";
import { type Html, html } from "./html.ts";
import type { ImageBases } from "./image-bases.ts";
import type { ReactionInput } from "./input.ts";

export const reactionsToHtml = (reactions: readonly ReactionInput[], bases: ImageBases): Html =>
	html`<div class="reactions">${reactions.map((reaction) => html`<div class="reaction${reaction.me === true ? " me" : ""}">${emojiToHtml(reaction.emoji, bases)}<span class="reaction-count">${reaction.count ?? 1}</span></div>`)}</div>`;
