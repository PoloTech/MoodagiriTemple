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

  /** Shown in the footer and on the Visit page, as tap-to-call links. */
  phones: ["+91 95395 76700", "+91 94474 45401"],
  email: "moodagiritemple@gmail.com",

  /** Opening hours. Add, remove or edit sessions freely; each one is shown
   *  on its own line. */
  hours: {
    /** false shows "Timings coming soon" everywhere. Set to true to show the
     *  sessions below, once the temple has settled them. */
    announced: false,
    days: "Every day",
    sessions: [
      { opens: "5:00 AM", closes: "9:00 AM" },
      { opens: "5:00 PM", closes: "8:00 PM" },
    ],
    note: "Hours may differ on festival days.",
  },

  /** What to wear, e.g. "Traditional attire". null shows "Coming soon". */
  dressCode: null as string | null,

  /** Optional settings for flyers in the /flyer folder, by file name. A flyer
   *  that is not listed simply shows until it is removed. */
  flyers: {
    "FlyerJan2027.jpeg": {
      /** Completes the "View …" link in the events section. */
      label: "January flyer",
      /** Last day it is shown, YYYY-MM-DD, by the date in Kerala. */
      showUntil: "2027-01-03",
    },
  } as Record<string, { label?: string; showUntil?: string }>,

  /** Bank account for donations. Shown in the Donate section on Home. Double-check every digit after editing. */
  donation: {
    /** Name the account is held in, e.g. "Temple Committee". While this is
     *  null, the line is left out. */
    accountName: null as string | null,
    accountNumber: "45848291003",
    bank: "State Bank of India (SBI)",
    bankShort: "SBI",
    branch: "Cheemeni",
    ifsc: "SBIN0014887",
  },
};
