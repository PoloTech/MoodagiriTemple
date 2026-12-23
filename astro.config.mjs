// @ts-check
import { defineConfig } from "astro/config";

// The site is built for the root of its own domain (Cloudflare). The GitHub
// Pages copy lives under a sub-folder, so its workflow sets BASE_PATH.
// https://astro.build/config
export default defineConfig({
  site: process.env.SITE_URL,
  base: process.env.BASE_PATH ?? "/",
});
