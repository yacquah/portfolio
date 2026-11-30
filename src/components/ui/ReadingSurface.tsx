/**
 * Calm backdrop for text-heavy pages: dims the animated background behind
 * the content column and fades out at the edges, so the rain stays visible in
 * the margins. Place inside a `relative isolate` container.
 */
export function ReadingSurface() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 -z-10 bg-page/90 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
    />
  );
}
