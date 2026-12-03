/**
 * A see-through version of a colour, for chip backgrounds and borders. Takes a theme variable such as `var(--ok)`,
 * which the old trick of appending hex alpha (`${color}18`) can't, so tints follow the light/dark theme.
 */
export function tint(color: string, percent: number): string {
  return `color-mix(in srgb, ${color} ${percent}%, transparent)`
}

/** Text in a colour on a faint fill and border of the same colour: the style of the status chips and badges. */
export function chipStyle(color: string) {
  return { color, background: tint(color, 9), border: `1px solid ${tint(color, 19)}` }
}
