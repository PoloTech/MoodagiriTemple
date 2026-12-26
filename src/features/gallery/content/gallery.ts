import type { ImageMetadata } from "astro";

export interface GalleryItem {
  id: string;
  caption: string;
  /** Tile size on the 4-column grid: wide = 2x2, tall = 1x2, regular = 1x1.
   *  Keep each run of tiles adding up to full 4x2 bands so no gap appears. */
  span: "wide" | "tall" | "regular";
  image: ImageMetadata;
}

/** While this is empty, the Gallery page says photographs are coming soon.
 *  To add one, put the file in src/assets/gallery, import it above, and list it:
 *    { id: "lamp", caption: "The standing lamp", span: "tall", image: lamp }, */
export const galleryItems: GalleryItem[] = [];
