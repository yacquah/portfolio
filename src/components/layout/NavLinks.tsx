"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";
import { NAV_ITEMS, isActivePath } from "@/lib/navigation";
import { cn } from "@/lib/utils";

const MOBILE_MENU_ID = "mobile-nav";

export function NavLinks() {
  const pathname = usePathname();
  return <NavLinksView pathname={pathname} />;
}

export function NavLinksView({ pathname }: { pathname: string | null }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <>
      {/* Desktop */}
      <ul className="hidden items-center gap-8 md:flex">
        {NAV_ITEMS.map((item) => (
          <li key={item.href}>
            <NavLink item={item} pathname={pathname} />
          </li>
        ))}
      </ul>

      {/* Mobile toggle */}
      <button
        type="button"
        className="-mr-2 rounded p-2 text-fg transition-colors hover:text-copper md:hidden"
        aria-expanded={open}
        aria-controls={MOBILE_MENU_ID}
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((isOpen) => !isOpen)}
      >
        {open ? (
          <X aria-hidden="true" size={20} />
        ) : (
          <Menu aria-hidden="true" size={20} />
        )}
      </button>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            id={MOBILE_MENU_ID}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="absolute inset-x-0 top-full border-b border-line bg-terminal md:hidden"
          >
            <ul className="mx-auto max-w-6xl px-4 py-2 sm:px-6">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <NavLink
                    item={item}
                    pathname={pathname}
                    className="block py-3 text-base"
                    onNavigate={() => setOpen(false)}
                  />
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

interface NavLinkProps {
  item: (typeof NAV_ITEMS)[number];
  pathname: string | null;
  className?: string;
  onNavigate?: () => void;
}

function NavLink({ item, pathname, className, onNavigate }: NavLinkProps) {
  const active = isActivePath(pathname, item.href);
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      onClick={onNavigate}
      className={cn(
        "font-mono text-sm transition-colors hover:text-copper",
        active ? "text-copper" : "text-fg",
        className,
      )}
    >
      <span aria-hidden="true" className="text-copper">
        ${" "}
      </span>
      {item.label}
    </Link>
  );
}
