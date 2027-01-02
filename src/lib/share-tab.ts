// Which pages get the share tab (components/ShareFloat.astro) from Layout.astro: every public page, except
// pages nobody shares or that are private, and pages that already have share buttons of their own.
const NO_TAB = [
	/^\/(404|404\.html)\/$/, // error page
	/^\/blog\/./, // posts have share buttons of their own
];

export function hasShareTab(pathname: string): boolean {
	const path = pathname.replace(/\/?$/, '/');
	return !NO_TAB.some((re) => re.test(path));
}
