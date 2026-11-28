const placeholderOf = (image: HTMLImageElement): Node => {
	if (image.classList.contains("emoji")) return document.createTextNode(image.alt);
	const box = Object.assign(document.createElement("span"), { className: `${image.className} image-failed`, textContent: image.alt });
	box.style.cssText = image.style.cssText;
	return box;
};

export const replaceFailedImagesWithPlaceholders = (root: Element): void =>
	root.addEventListener(
		"error",
		(event) => {
			if (event.target instanceof HTMLImageElement) event.target.replaceWith(placeholderOf(event.target));
		},
		true,
	);
