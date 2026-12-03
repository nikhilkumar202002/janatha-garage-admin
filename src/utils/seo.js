/**
 * Live length indicator for SEO fields.
 * Grey = too short, green = within recommended range, amber/red = too long.
 */
export function getLengthStatus(length, { min, max }) {
  if (length === 0) return 'empty'
  if (length < min) return 'short'
  if (length <= max) return 'good'
  return 'long'
}
