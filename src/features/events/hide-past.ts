/** Removes every [data-event-date] inside `root` that is before today in
 *  Kerala, and returns those left, in page order. An event stays up for the
 *  whole of its own day. */
export function hidePast(root: Element): HTMLElement[] {
  // en-CA writes dates as YYYY-MM-DD, which compare correctly as text.
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  return Array.from(
    root.querySelectorAll<HTMLElement>("[data-event-date]"),
  ).filter((event) => {
    const past = (event.dataset.eventDate ?? "") < today;
    if (past) event.remove();
    return !past;
  });
}
