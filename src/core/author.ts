import { displayNameOf, roleColorOf } from "./entities.ts";
import { safeUrl } from "./html.ts";
import type { ImageBases } from "./image-bases.ts";
import type { MessageInput, ResolvedEntities, UserInput } from "./input.ts";

export type Author = {
	key: string;
	name: string;
	avatarUrl: string;
	color: string | undefined;
	app: boolean;
};

const bot: UserInput = { username: "Bot", bot: true };

// Discord: a legacy account's default avatar is discriminator % 5; on unique usernames (discriminator "0") it is (id >> 22) % 6.
const defaultAvatarIndexOf = (user: UserInput): number => {
	const discriminator = Number(user.discriminator ?? "0");
	if (discriminator > 0) return discriminator % 5;
	if (user.id !== undefined && /^\d+$/.test(user.id)) return Number((BigInt(user.id) >> 22n) % 6n);
	return [...displayNameOf(user)].reduce((sum, char) => sum + (char.codePointAt(0) ?? 0), 0) % 6;
};

const avatarUrlOf = (user: UserInput, bases: ImageBases): string => {
	const avatar = user.avatar ?? undefined;
	if (avatar?.startsWith("https://") === true) return safeUrl(avatar) ?? `${bases.discordCdn}/embed/avatars/0.png`;
	if (avatar !== undefined && /^(a_)?[0-9a-f]+$/.test(avatar) && /^\d+$/.test(user.id ?? "")) {
		return `${bases.discordCdn}/avatars/${user.id}/${avatar}.${avatar.startsWith("a_") ? "gif" : "png"}?size=80`;
	}
	return `${bases.discordCdn}/embed/avatars/${defaultAvatarIndexOf(user)}.png`;
};

type ColoredRole = { color: string; position: number };

// Discord colours a name with the highest-positioned role that has a colour.
const nameColorOf = (roleIds: readonly string[], resolved: ResolvedEntities): string | undefined =>
	roleIds
		.flatMap((id): ColoredRole[] => {
			const role = resolved.roles?.[id];
			const color = roleColorOf(role);
			return color === undefined ? [] : [{ color, position: role?.position ?? 0 }];
		})
		.reduce<ColoredRole | undefined>((best, role) => (best === undefined || role.position > best.position ? role : best), undefined)
		?.color;

export const authorOf = (message: MessageInput, resolved: ResolvedEntities, bases: ImageBases): Author => {
	const user = message.author ?? bot;
	const member = message.member ?? (user.id === undefined ? undefined : resolved.members?.[user.id]);
	return {
		key: user.id ?? displayNameOf(user),
		name: member?.nick ?? displayNameOf(user),
		avatarUrl: avatarUrlOf(user, bases),
		color: nameColorOf(member?.roles ?? [], resolved),
		app: user.bot === true || message.webhook_id !== undefined,
	};
};
