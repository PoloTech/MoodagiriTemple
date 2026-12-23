/** Splits "January 14, 2027" so the day can be set large. References that are
 *  not a full date ("Dates awaited") return null and are shown as written. */
export function dateParts(reference: string) {
  const match = /^(\w+) (\d{1,2}), (\d{4})$/.exec(reference);
  return match ? { month: match[1], day: match[2], year: match[3] } : null;
}
