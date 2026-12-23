/* ------------------------------------------------------------------
   SITE SETTINGS: the details most likely to change, in one place.
   Edit here, save, and every page picks up the change.
   ------------------------------------------------------------------ */

export const siteConfig = {
  /** Spelled as on the temple's Google Maps listing. */
  templeName: "Moodagiri Sree Venkata Chalapathi Temple",
  /** As written in the temple committee's own Malayalam notice. */
  templeNameMalayalam: "മൂഡഗിരി ശ്രീ വെങ്കിടാചലപതി ക്ഷേത്രം",
  /** Used in page titles and the footer. */
  shortName: "Moodagiri Temple",

  address: "Pollapoyil, Kodakkad PO, Kasaragod District, Kerala",

  /** Opening hours. Add, remove or edit sessions freely; each one is shown
   *  on its own line. */
  hours: {
    days: "Every day",
    sessions: [
      { opens: "5:00 AM", closes: "9:00 AM" },
      { opens: "5:00 PM", closes: "8:00 PM" },
    ],
    note: "Hours may differ on festival days.",
    /** Set to false to show a "To be confirmed" tag beside the hours. */
    confirmed: true,
  },
};
