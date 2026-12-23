import type { ImageMetadata } from "astro";
import deity from "../../../assets/art/deity.webp";
import dusk from "../../../assets/art/temple-dusk.webp";
import durga from "../../../assets/art/durga.webp";
import festival from "../../../assets/art/festival-night.webp";
import grounds from "../../../assets/art/grounds.webp";
import lamp from "../../../assets/art/lamp.webp";
import pooja from "../../../assets/art/pooja.webp";
import returning from "../../../assets/art/return.webp";
import sanctum from "../../../assets/art/sanctum-lamps.webp";
import sastha from "../../../assets/art/sastha.webp";
import silence from "../../../assets/art/silence.webp";

export interface GalleryItem {
  id: string;
  caption: string;
  /** Tile size on the 4-column grid: wide = 2x2, tall = 1x2, regular = 1x1.
   *  Keep each run of tiles adding up to full 4x2 bands so no gap appears;
   *  the first four items double as the home-page teaser. */
  span: "wide" | "tall" | "regular";
  image: ImageMetadata;
  /** True while the image is a temporary illustration, not a photograph. */
  isPlaceholder: boolean;
}

const illustration = (
  id: string,
  caption: string,
  span: GalleryItem["span"],
  image: ImageMetadata,
): GalleryItem => ({ id, caption, span, image, isPlaceholder: true });

export const galleryItems: GalleryItem[] = [
  illustration("temple-dusk", "The temple at dusk", "wide", dusk),
  illustration("sanctum", "Sree Venkata Chalapathi", "tall", deity),
  illustration("gathering", "A community gathers", "regular", returning),
  illustration("monthly-pooja", "Monthly pooja", "regular", pooja),
  illustration("lamp", "The standing lamp", "tall", lamp),
  illustration("festival", "Deepakkazhcha, the lamp display", "wide", festival),
  illustration("silence", "The years of silence", "tall", silence),
  illustration("durga", "Durga Devi", "wide", durga),
  illustration("sastha", "Dharma Sastha", "wide", sastha),
  illustration("grounds", "Temple grounds", "wide", grounds),
  illustration("hanging-lamps", "Lamps before the sanctum", "wide", sanctum),
];
