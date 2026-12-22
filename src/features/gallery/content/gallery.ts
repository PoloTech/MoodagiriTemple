export interface GalleryItem {
  id: string;
  /** What the real photograph in this position should depict, once supplied. */
  caption: string;
  /** Grid emphasis — "wide" and "tall" tiles break the grid's rhythm so the
   *  layout reads as a composed masonry rather than a uniform card grid. */
  span: "wide" | "tall" | "regular";
  /** No real temple photography exists yet; every tile renders the shared
   *  architectural placeholder treatment until `src` is populated. */
  src: string | null;
  isPlaceholder: boolean;
}

export const galleryItems: GalleryItem[] = [
  {
    id: "gopuram-dusk",
    caption: "The gopuram at dusk",
    span: "wide",
    src: null,
    isPlaceholder: true,
  },
  {
    id: "sanctum",
    caption: "The sanctum",
    span: "tall",
    src: null,
    isPlaceholder: true,
  },
  {
    id: "balalayam",
    caption: "The Balalayam, established December 2025",
    span: "regular",
    src: null,
    isPlaceholder: true,
  },
  {
    id: "monthly-pooja",
    caption: "Monthly pooja",
    span: "regular",
    src: null,
    isPlaceholder: true,
  },
  {
    id: "temple-grounds",
    caption: "Temple grounds",
    span: "wide",
    src: null,
    isPlaceholder: true,
  },
  {
    id: "lamp-detail",
    caption: "Lamp detail",
    // `tall` so this tile fills the final column alongside the preceding
    // `wide` tile — otherwise the 4-column grid leaves a visible empty slot.
    span: "tall",
    src: null,
    isPlaceholder: true,
  },
];
