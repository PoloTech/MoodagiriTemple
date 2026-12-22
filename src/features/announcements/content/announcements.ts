export interface Announcement {
  id: string;
  text: string;
  linkHref?: string;
  linkLabel?: string;
  isPlaceholder: boolean;
}

// Current active announcement, drawn from the temple committee's January 2027
// notice. Update or replace when a newer notice supersedes it.
export const activeAnnouncement: Announcement = {
  id: "jan-2027-events",
  text: "All devotees' cooperation and presence are requested, in the name of the Lord, for the upcoming temple events.",
  linkHref: "events",
  linkLabel: "View details",
  isPlaceholder: false,
};
