// Fixed locale + UTC so the rendered date matches the frontmatter date exactly,
// regardless of the visitor's timezone.
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

export function formatDate(iso) {
  return dateFormat.format(new Date(iso));
}
