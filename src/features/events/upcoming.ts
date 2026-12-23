import { getCollection } from "astro:content";

/** Confirmed, dated events in date order. The site is built ahead of time, so
 *  past ones are removed in the visitor's browser: see hide-past.ts. */
export async function datedEvents() {
  return (await getCollection("events"))
    .flatMap(({ data }) =>
      data.date && !data.isPlaceholder ? [{ ...data, date: data.date }] : [],
    )
    .sort((a, b) => a.date.localeCompare(b.date));
}
