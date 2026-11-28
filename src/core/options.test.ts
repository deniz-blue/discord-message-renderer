import { deepStrictEqual, throws } from "node:assert/strict";
import { test } from "node:test";
import { type RenderOptions, renderOptionsOf } from "./options.ts";

const given = (values: Partial<Record<keyof RenderOptions, string>>) => (name: keyof RenderOptions) => values[name];

test("options keep what was given and refuse unknown themes and platforms", () => {
	deepStrictEqual(renderOptionsOf(given({ theme: "ash", font: "Lexend" })), { theme: "ash", font: "Lexend" });
	throws(() => renderOptionsOf(given({ theme: "pink" })), /unknown theme pink/);
	throws(() => renderOptionsOf(given({ platform: "ios" })), /unknown platform ios/);
});

test("an image base URL is a path or an http URL, without its trailing slash", () => {
	deepStrictEqual(renderOptionsOf(given({ imageBaseUrl: "/discord-images/" })), { imageBaseUrl: "/discord-images" });
	deepStrictEqual(renderOptionsOf(given({ imageBaseUrl: "http://localhost:8000/i" })), { imageBaseUrl: "http://localhost:8000/i" });
	throws(() => renderOptionsOf(given({ imageBaseUrl: "javascript:alert(1)" })), /imageBaseUrl/);
	throws(() => renderOptionsOf(given({ imageBaseUrl: "//elsewhere.example" })), /imageBaseUrl/);
});
