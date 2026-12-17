// Die Felder heißen so wie im Datenmodell in PLAN.md. So kann Schritt 2 sie direkt
// aus der Datenbank füllen, ohne dass die Bildschirme umgebaut werden müssen.

export type Status = 'geplant' | 'brautag' | 'gaerung' | 'nachgaerung' | 'trinkreif' | 'leer'

export interface Ingredient {
  kind: 'malz' | 'zucker' | 'hopfen' | 'hefe' | 'wasser' | 'sonstiges'
  name: string
  /** Menge und Zeitpunkt dürfen fehlen, z. B. bei nachgetragenen alten Bieren */
  amount?: number
  unit?: string
  use?: 'maischen' | 'vorderwuerze' | 'kochen' | 'whirlpool' | 'gaerung' | 'stopfen' | 'abfuellung'
  /** Kochminuten */
  time_min?: number
  /** Gärtag beim Stopfen */
  day?: number
  duration_days?: number
  alpha_pct?: number
}

export interface Step {
  title: string
  target_temp_c?: number
  duration_min?: number
}

export interface Measurement {
  measured_at: string
  type: 'extrakt' | 'temperatur' | 'ph' | 'volumen' | 'druck'
  value: number
}

export interface Tasting {
  tasted_at: string
  appearance: number
  aroma: number
  taste: number
  mouthfeel: number
  overall: number
  notes: string
  next_time?: string
}

export interface Photo {
  path: string
  thumb_path: string
  caption: string
}

export interface Batch {
  id: string
  number: number
  name: string
  style: string
  status: Status
  description?: string
  /** Datum als JJJJ-MM-TT */
  brew_date?: string
  bottling_date?: string
  ready_date?: string
  volume_fermenter_l?: number
  volume_bottled_l?: number
  co2_target_gl?: number
  priming_sugar_type?: string
  priming_sugar_g?: number
  bottles?: { size_l: number; count: number; remaining: number }[]
  color_ebc?: number
  rating_overall?: number
  ingredients: Ingredient[]
  steps: Step[]
  measurements: Measurement[]
  tastings: Tasting[]
  /** Das erste Foto ist das Titelbild */
  photos: Photo[]
  /** Vorläufig fest eingetragen. Ab Schritt 4 rechnet src/lib/brewing.ts diese Werte aus. */
  example: { og_p: number; ibu: number; abv?: number }
}
