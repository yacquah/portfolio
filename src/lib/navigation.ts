export interface NavItem {
  label: string;
  href: string;
}

/** Primary navigation. The CLI drawer (task 9) reuses this list for `cd`/`ls`. */
export const NAV_ITEMS = [
  { label: "home", href: "/" },
  { label: "about", href: "/about" },
  { label: "projects", href: "/projects" },
  { label: "contact", href: "/contact" },
] as const satisfies readonly NavItem[];

export function isActivePath(pathname: string | null, href: string): boolean {
  if (pathname === null) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
