import { writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import { type RenderOptions, fontOf, platforms, renderOptionsOf, themes } from "./core/options.ts";
import { errorMessageOf } from "./core/errors.ts";
import { renderMessagesHtml } from "./core/render.ts";
import { messagesDocument, readRenderInput } from "./io/files.ts";
import { writeMessagesPng } from "./io/png.ts";

const usage = `usage: discord-message-renderer <messages.json> [-o out.png] [--html out.html] [--width 600] [--scale 2]
       [--theme ${themes.join("|")}] [--platform ${platforms.join("|")}] [--font "Google font"] [--fonts dir] [--image-base-url url]`;

const { values, positionals } = parseArgs({
	allowPositionals: true,
	options: {
		out: { type: "string", short: "o" },
		html: { type: "string" },
		width: { type: "string", default: "600" },
		scale: { type: "string", default: "2" },
		theme: { type: "string" },
		platform: { type: "string" },
		font: { type: "string" },
		fonts: { type: "string" },
		"image-base-url": { type: "string" },
	},
});

const fail: (message: string) => never = (message) => {
	console.error(`${message}\n${usage}`);
	process.exit(1);
};

const [inputPath] = positionals;
if (inputPath === undefined) fail("no input file");

const optionFlags = { theme: "theme", platform: "platform", font: "font", imageBaseUrl: "image-base-url" } as const;

const readOptions = (): RenderOptions => {
	try {
		return renderOptionsOf((name) => values[optionFlags[name]]);
	} catch (error) {
		return fail(errorMessageOf(error));
	}
};

const options = readOptions();

const input = await readRenderInput(inputPath);
const messagesHtml = renderMessagesHtml(input, options);
if (values.html !== undefined) {
	await writeFile(values.html, await messagesDocument(messagesHtml, fontOf(options)));
	console.log(values.html);
}
if (values.out !== undefined || values.html === undefined) {
	const out = values.out ?? `${inputPath.replace(/\.json$/, "")}.png`;
	await writeMessagesPng(messagesHtml, {
		width: Number(values.width),
		scale: Number(values.scale),
		path: out,
		font: fontOf(options),
		...(values.fonts === undefined ? {} : { fontDirectory: values.fonts }),
	});
	console.log(out);
}
