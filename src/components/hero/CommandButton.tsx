import Link from "next/link";

interface CommandButtonProps {
  label: string;
  href: string;
}

/**
 * Outlined link styled as a shell command (`$ ./projects`). The `$ ./` is
 * decorative, so screen readers and voice control just hear the label.
 */
export function CommandButton({ label, href }: CommandButtonProps) {
  return (
    <Link
      href={href}
      // inline-block, not flex: flex items strip the space after "$".
      className="inline-block rounded border border-copper/50 bg-terminal/60 px-3 py-3 font-mono text-xs whitespace-nowrap text-fg backdrop-blur-sm transition hover:border-copper hover:bg-copper/10 hover:text-copper hover:shadow-glow sm:px-5 sm:text-sm"
    >
      <span aria-hidden="true" className="text-copper">
        ${" "}
      </span>
      <span aria-hidden="true">./</span>
      {label}
    </Link>
  );
}
