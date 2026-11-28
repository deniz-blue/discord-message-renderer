export type ImageBases = { discordCdn: string; discordMedia: string; twemoji: string };

export const remoteImageBases: ImageBases = {
	discordCdn: "https://cdn.discordapp.com",
	discordMedia: "https://media.discordapp.net",
	twemoji: "https://cdn.jsdelivr.net/npm/@twemoji/svg@15.0.0",
};

export const imageBasesOf = (imageBaseUrl: string | undefined): ImageBases =>
	imageBaseUrl === undefined
		? remoteImageBases
		: { discordCdn: imageBaseUrl, discordMedia: imageBaseUrl, twemoji: `${imageBaseUrl}/twemoji` };
