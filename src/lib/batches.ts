import type { Batch, Measurement, Status } from '../types.ts'

export const STATUS_LABEL: Record<Status, string> = {
  geplant: 'Geplant',
  brautag: 'Brautag',
  gaerung: 'Gärung',
  nachgaerung: 'Nachgärung',
  trinkreif: 'Trinkreif',
  leer: 'Leer',
}

/** Steht der Sud gerade im Keller und braucht Aufmerksamkeit? */
export function isActive(batch: Batch): boolean {
  return ['brautag', 'gaerung', 'nachgaerung'].includes(batch.status)
}

export function latestExtract(batch: Batch): Measurement | undefined {
  return batch.measurements
    .filter((m) => m.type === 'extrakt')
    .sort((a, b) => b.measured_at.localeCompare(a.measured_at))[0]
}

export function hopNames(batch: Batch): string[] {
  return batch.ingredients.filter((i) => i.kind === 'hopfen').map((i) => i.name)
}

/** Liter für die Jahreszahl: abgefüllt, sonst was im Gärbehälter ist */
export function volumeOf(batch: Batch): number {
  return batch.volume_bottled_l ?? batch.volume_fermenter_l ?? 0
}

/** Beste Bewertung; bei Gleichstand der neuere Sud */
export function bestBatch(batches: Batch[]): Batch | undefined {
  return batches
    .filter((b) => b.rating_overall)
    .sort((a, b) => b.rating_overall! - a.rating_overall! || b.number - a.number)[0]
}
