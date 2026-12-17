import { beerColor } from '../lib/beerColor.ts'

/** Schmaler Streifen in der Farbe des Biers */
export default function ColorStrip({ ebc }: { ebc?: number }) {
  return (
    <div
      className="color-strip"
      style={ebc === undefined ? undefined : { background: beerColor(ebc) }}
      aria-hidden="true"
    />
  )
}
