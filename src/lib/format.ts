/** Zahl mit Dezimalkomma, z. B. 13.1 -> "13,1" */
export function formatNumber(value: number, digits = 1): string {
  return value.toLocaleString('de-DE', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })
}

/** Menge ohne überflüssige Nullen, z. B. 4.6 -> "4,6" und 20 -> "20" */
export function formatAmount(value: number): string {
  return value.toLocaleString('de-DE', { maximumFractionDigits: 2 })
}

/** "2026-04-19" -> "19.04.2026" */
export function formatDate(isoDate: string): string {
  const [year, month, day] = isoDate.slice(0, 10).split('-')
  return `${day}.${month}.${year}`
}

/** Ganze Kalendertage von einem Datum bis heute */
export function daysSince(isoDate: string): number {
  const [year, month, day] = isoDate.slice(0, 10).split('-').map(Number)
  const now = new Date()
  // Mit UTC gerechnet, damit die Zeitumstellung keinen Tag verschluckt
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.round((today - Date.UTC(year, month - 1, day)) / 86_400_000)
}

/** "heute", "gestern" oder "vor 3 Tagen" */
export function formatDaysAgo(isoDate: string): string {
  const days = daysSince(isoDate)
  if (days <= 0) return 'heute'
  if (days === 1) return 'gestern'
  return `vor ${days} Tagen`
}
