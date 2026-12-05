const dateFormatter = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'short',
  day: 'numeric',
})

/** Footer "last updated" label — the backend always returns a timestamp
 *  exactly two days behind the current moment (see routers/site.py's
 *  profile endpoint), so this just renders it as a calendar date with
 *  its weekday, e.g. "Updated Wednesday, Dec 2". */
export function formatRelativeDate(isoString) {
  if (!isoString) return null
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return null
  return dateFormatter.format(date)
}
