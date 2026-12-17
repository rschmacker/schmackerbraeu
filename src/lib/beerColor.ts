// Ungefähre Bildschirmfarben für Bierfarben in EBC (hell = kleine Zahl, schwarz = ab 80)
const STOPS: [ebc: number, rgb: [number, number, number]][] = [
  [4, [255, 225, 130]],
  [8, [253, 196, 72]],
  [12, [245, 166, 35]],
  [20, [222, 124, 12]],
  [30, [187, 82, 10]],
  [40, [152, 52, 10]],
  [60, [104, 30, 10]],
  [80, [66, 18, 10]],
]

/** Bierfarbe als CSS-Farbe, zwischen den Stützwerten gemischt */
export function beerColor(ebc: number): string {
  const next = STOPS.findIndex(([value]) => value >= ebc)
  if (next === 0) return `rgb(${STOPS[0][1].join(' ')})`
  if (next === -1) return `rgb(${STOPS[STOPS.length - 1][1].join(' ')})`
  const [fromEbc, from] = STOPS[next - 1]
  const [toEbc, to] = STOPS[next]
  const share = (ebc - fromEbc) / (toEbc - fromEbc)
  return `rgb(${from.map((c, i) => Math.round(c + (to[i] - c) * share)).join(' ')})`
}
