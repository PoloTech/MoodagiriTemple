import type { ImageMetadata } from "astro";
import { siteConfig } from "../../site-config";

// Whatever images are in the top-level /flyer folder. Replacing the file there
// is all it takes to change the popup; see flyer/README.md.
const files = import.meta.glob<{ default: ImageMetadata }>(
  [
    "/flyer/*.{jpg,jpeg,png,webp}",
    "/flyer/*.{JPG,JPEG,PNG,WEBP}",
    "/flyer/*.{Jpg,Jpeg,Png,Webp}",
  ],
  { eager: true },
);

export const flyers = Object.entries(files).map(([path, file]) => {
  const name = path.split("/").pop() ?? path;
  return {
    image: file.default,
    label: "temple flyer",
    /** Last day it is shown, YYYY-MM-DD. Without one it never expires. */
    showUntil: "9999-12-31",
    ...siteConfig.flyers[name],
  };
});
