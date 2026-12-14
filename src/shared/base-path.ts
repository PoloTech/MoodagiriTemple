// Astro's BASE_URL does not reliably end with a trailing slash across
// versions/configs — normalize once so `${withBase()}history` always joins
// cleanly regardless of how `base` was declared in astro.config.mjs.
export function withBase(path: string = ""): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  const suffix = path.replace(/^\//, "");
  return suffix ? `${base}/${suffix}` : `${base}/`;
}
