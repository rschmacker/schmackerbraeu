// Die sechs Bereiche der Bier-Detailseite. In Schritt 1 zeigen sie nur an.
import type { ReactNode } from 'react'
import Stars from '../components/Stars.tsx'
import { formatAmount, formatDate, formatNumber } from '../lib/format.ts'
import type { Batch, Ingredient, Measurement } from '../types.ts'

type SectionProps = { batch: Batch }

/** Eine Zeile: links Name und Zusatz, rechts der Wert */
function Row({ name, extra, value }: { name: string; extra?: ReactNode; value?: ReactNode }) {
  return (
    <li className="row">
      <span className="row-name">
        {name}
        {extra && <small>{extra}</small>}
      </span>
      {value && <span className="row-value">{value}</span>}
    </li>
  )
}

/** Menge mit Einheit, oder nichts, wenn sie nicht bekannt ist */
function describeAmount({ amount, unit }: Ingredient): string | undefined {
  return amount === undefined ? undefined : `${formatAmount(amount)} ${unit ?? ''}`
}

/** Wann die Zutat dazukommt, z. B. "60 min kochen" oder "Stopfen, Tag 4, 3 Tage" */
function describeUse(item: Ingredient): string {
  switch (item.use) {
    case 'kochen':
      return `${item.time_min} min kochen`
    case 'vorderwuerze':
      return 'Vorderwürze'
    case 'whirlpool':
      return 'Whirlpool'
    case 'stopfen':
      return `Stopfen, Tag ${item.day}, ${item.duration_days} Tage`
    default:
      return ''
  }
}

export function RecipeSection({ batch }: SectionProps) {
  const ofKind = (...kinds: Ingredient['kind'][]) => batch.ingredients.filter((i) => kinds.includes(i.kind))
  const malts = ofKind('malz')
  const totalKg = malts.reduce((sum, malt) => sum + (malt.amount ?? 0), 0)
  const groups = [
    { title: 'Hopfen', items: ofKind('hopfen') },
    { title: 'Hefe', items: ofKind('hefe') },
    { title: 'Sonstiges', items: ofKind('zucker', 'wasser', 'sonstiges') },
  ].filter((group) => group.items.length > 0)

  return (
    <>
      {batch.description && <p className="prose">{batch.description}</p>}
      <h3>
        Malz {totalKg > 0 && <small>{formatAmount(totalKg)} kg</small>}
      </h3>
      <ul className="rows">
        {malts.map((malt, index) => (
          <Row
            key={index}
            name={malt.name}
            extra={malt.amount && `${formatNumber((malt.amount / totalKg) * 100, 0)} %`}
            value={describeAmount(malt)}
          />
        ))}
      </ul>
      {groups.map(({ title, items }) => (
        <div key={title}>
          <h3>{title}</h3>
          <ul className="rows">
            {items.map((item, index) => (
              <Row
                key={index}
                name={item.name}
                extra={[describeUse(item), item.alpha_pct && `${formatNumber(item.alpha_pct)} % Alpha`]
                  .filter(Boolean)
                  .join(' · ')}
                value={describeAmount(item)}
              />
            ))}
          </ul>
        </div>
      ))}
    </>
  )
}

export function BrewDaySection({ batch }: SectionProps) {
  if (batch.steps.length === 0) return <p className="empty">Noch kein Ablauf eingetragen.</p>
  return (
    <>
      <h3>Ablauf</h3>
      <ol className="rows">
        {batch.steps.map((step, index) => (
          <Row
            key={index}
            name={step.title}
            extra={step.duration_min && `${step.duration_min} min`}
            value={step.target_temp_c !== undefined && `${formatAmount(step.target_temp_c)} °C`}
          />
        ))}
      </ol>
      {batch.volume_fermenter_l !== undefined && (
        <>
          <h3>Menge</h3>
          <ul className="rows">
            <Row name="Im Gärbehälter" value={`${formatAmount(batch.volume_fermenter_l)} l`} />
          </ul>
        </>
      )}
    </>
  )
}

const MEASUREMENT: Record<Measurement['type'], { label: string; unit: string }> = {
  extrakt: { label: 'Extrakt', unit: '°P' },
  temperatur: { label: 'Temperatur', unit: '°C' },
  ph: { label: 'pH', unit: '' },
  volumen: { label: 'Volumen', unit: 'l' },
  druck: { label: 'Druck', unit: 'bar' },
}

export function FermentationSection({ batch }: SectionProps) {
  if (batch.measurements.length === 0) return <p className="empty">Noch keine Messungen.</p>
  const newestFirst = [...batch.measurements].sort((a, b) => b.measured_at.localeCompare(a.measured_at))
  return (
    <>
      <h3>Messungen</h3>
      <ul className="rows">
        {newestFirst.map((m, index) => (
          <Row
            key={index}
            name={MEASUREMENT[m.type].label}
            extra={formatDate(m.measured_at)}
            value={`${formatNumber(m.value)} ${MEASUREMENT[m.type].unit}`}
          />
        ))}
      </ul>
    </>
  )
}

export function BottlingSection({ batch }: SectionProps) {
  if (!batch.bottling_date) return <p className="empty">Noch keine Angaben zur Abfüllung.</p>
  return (
    <>
      <h3>Abfüllung</h3>
      <ul className="rows">
        <Row name="Abgefüllt" value={formatDate(batch.bottling_date)} />
        {batch.ready_date && <Row name="Trinkreif ab" value={formatDate(batch.ready_date)} />}
        {batch.volume_bottled_l !== undefined && (
          <Row name="Menge" value={`${formatAmount(batch.volume_bottled_l)} l`} />
        )}
        {batch.co2_target_gl !== undefined && (
          <Row name="Kohlensäure (Ziel)" value={`${formatNumber(batch.co2_target_gl)} g/l`} />
        )}
        {batch.priming_sugar_g !== undefined && (
          <Row name="Zucker" extra={batch.priming_sugar_type} value={`${batch.priming_sugar_g} g`} />
        )}
      </ul>
      {batch.bottles && (
        <>
          <h3>Flaschen</h3>
          <ul className="rows">
            {batch.bottles.map((bottle) => (
              <Row
                key={bottle.size_l}
                name={`${formatAmount(bottle.size_l)} l`}
                extra={`${bottle.count} abgefüllt`}
                value={`${bottle.remaining} übrig`}
              />
            ))}
          </ul>
        </>
      )}
    </>
  )
}

export function TastingSection({ batch }: SectionProps) {
  if (batch.tastings.length === 0) return <p className="empty">Noch keine Verkostung eingetragen.</p>
  return batch.tastings.map((tasting) => (
    <div key={tasting.tasted_at}>
      <h3>
        Verkostung <small>{formatDate(tasting.tasted_at)}</small>
      </h3>
      <p className="prose">{tasting.notes}</p>
      <ul className="rows">
        <Row name="Gesamt" value={<Stars value={tasting.overall} />} />
        <Row name="Aussehen" value={<Stars value={tasting.appearance} />} />
        <Row name="Geruch" value={<Stars value={tasting.aroma} />} />
        <Row name="Geschmack" value={<Stars value={tasting.taste} />} />
        <Row name="Mundgefühl" value={<Stars value={tasting.mouthfeel} />} />
      </ul>
      {tasting.next_time && (
        <>
          <h3>Beim nächsten Mal</h3>
          <p className="prose">{tasting.next_time}</p>
        </>
      )}
    </div>
  ))
}

export function PhotoSection({ batch }: SectionProps) {
  if (batch.photos.length === 0) return <p className="empty">Noch keine Fotos.</p>
  return (
    <ul className="photo-grid">
      {batch.photos.map((photo) => (
        <li key={photo.path}>
          <img src={photo.thumb_path} alt={photo.caption} width={400} height={500} />
        </li>
      ))}
    </ul>
  )
}
