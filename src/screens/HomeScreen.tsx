import { useState } from 'react'
import { Link } from 'react-router'
import ColorStrip from '../components/ColorStrip.tsx'
import Cover from '../components/Cover.tsx'
import { CloseIcon, PlusIcon, SearchIcon } from '../components/Icons.tsx'
import Stars from '../components/Stars.tsx'
import StatusBadge from '../components/StatusBadge.tsx'
import { useNotice } from '../components/useNotice.tsx'
import { exampleBatches } from '../data/exampleBatches.ts'
import { bestBatch, hopNames, isActive, latestExtract, STATUS_LABEL, volumeOf } from '../lib/batches.ts'
import { daysSince, formatAmount, formatDaysAgo, formatNumber } from '../lib/format.ts'
import type { Batch, Status } from '../types.ts'

const NO_FILTER = { text: '', status: '', style: '', hop: '' }
type Filter = typeof NO_FILTER

export default function HomeScreen() {
  const [notice, showNotice] = useNotice()
  const [searchOpen, setSearchOpen] = useState(false)
  const [filter, setFilter] = useState(NO_FILTER)

  const batches = [...exampleBatches].sort((a, b) => b.number - a.number)
  const filtering = Object.values(filter).some((value) => value.trim() !== '')
  const active = batches.filter(isActive)
  // Beim Suchen alle Treffer zeigen, sonst stehen aktive Sude schon oben
  const shown = filtering
    ? batches.filter((batch) => matches(batch, filter))
    : batches.filter((batch) => !isActive(batch))

  function toggleSearch() {
    setSearchOpen(!searchOpen)
    setFilter(NO_FILTER)
  }

  return (
    <div className="page home">
      <header className="home-header">
        <h1>
          <img src={`${import.meta.env.BASE_URL}logo.png`} alt="Schmackerbräu" width={819} height={943} />
        </h1>
      </header>

      <main>
        <Totals batches={batches} />

        {active.length > 0 && !filtering && (
          <section>
            <h2>Gerade aktiv</h2>
            {active.map((batch) => (
              <ActiveCard
                key={batch.id}
                batch={batch}
                onMeasure={() => showNotice('Messungen eintragen kommt in Schritt 4.')}
              />
            ))}
          </section>
        )}

        <section>
          <div className="section-head">
            <h2>{filtering ? 'Treffer' : 'Historie'}</h2>
            <button
              type="button"
              className="icon-button"
              aria-expanded={searchOpen}
              aria-label={searchOpen ? 'Suche schließen' : 'Suchen und filtern'}
              onClick={toggleSearch}
            >
              {searchOpen ? <CloseIcon /> : <SearchIcon />}
            </button>
          </div>

          {searchOpen && <FilterBar batches={batches} filter={filter} onChange={setFilter} />}

          {shown.length > 0 ? (
            <ul className="grid">
              {shown.map((batch) => (
                <li key={batch.id}>
                  <BatchCard batch={batch} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty">Kein Bier passt zu dieser Suche.</p>
          )}
        </section>

        <p className="example-note">Echt ist bisher nur #19 Endurance, die anderen Biere sind erfunden.</p>
      </main>

      {notice}
      <div className="bottom-bar">
        <button
          type="button"
          className="button-main"
          onClick={() => showNotice('Neue Sude anlegen kommt in Schritt 3.')}
        >
          <PlusIcon />
          Neuer Sud
        </button>
      </div>
    </div>
  )
}

function Totals({ batches }: { batches: Batch[] }) {
  const year = String(new Date().getFullYear())
  const litres = batches
    .filter((batch) => batch.brew_date?.startsWith(year))
    .reduce((sum, batch) => sum + volumeOf(batch), 0)
  const best = bestBatch(batches)
  return (
    <dl className="totals">
      <div>
        <dt>Sude</dt>
        <dd>{batches.length}</dd>
      </div>
      <div>
        <dt>Liter {year}</dt>
        <dd>{formatAmount(litres)}</dd>
      </div>
      {best && (
        <div>
          <dt>Bestes Bier</dt>
          <dd>
            <Link to={`/sud/${best.id}`} aria-label={`#${best.number} ${best.name}`}>
              #{best.number}
            </Link>
          </dd>
        </div>
      )}
    </dl>
  )
}

function ActiveCard({ batch, onMeasure }: { batch: Batch; onMeasure: () => void }) {
  const extract = latestExtract(batch)
  return (
    <article className="card active-card">
      <ColorStrip ebc={batch.color_ebc} />
      <Link to={`/sud/${batch.id}`} className="active-link">
        <Cover batch={batch} />
        <div className="active-text">
          <p className="beer-name">
            <span className="beer-number">#{batch.number}</span> {batch.name}
          </p>
          <StatusBadge status={batch.status} />
          <dl className="active-values">
            {batch.brew_date && (
              <div>
                <dt>Tag</dt>
                <dd>{daysSince(batch.brew_date)}</dd>
              </div>
            )}
            {extract && (
              <div>
                <dt>Extrakt {formatDaysAgo(extract.measured_at)}</dt>
                <dd>
                  {formatNumber(extract.value)} <small>°P</small>
                </dd>
              </div>
            )}
          </dl>
        </div>
      </Link>
      <button type="button" className="button-second" onClick={onMeasure}>
        <PlusIcon />
        Messung
      </button>
    </article>
  )
}

function BatchCard({ batch }: { batch: Batch }) {
  return (
    <Link to={`/sud/${batch.id}`} className="card batch-card">
      <Cover batch={batch} />
      <ColorStrip ebc={batch.color_ebc} />
      <div className="batch-text">
        <p className="batch-head">
          <span className="beer-name beer-number">#{batch.number}</span>
          {batch.rating_overall !== undefined && <Stars value={batch.rating_overall} />}
        </p>
        <p className="beer-name">{batch.name}</p>
        <p className="muted">{batch.style}</p>
        {batch.example.abv !== undefined && (
          <p className="batch-abv">{formatNumber(batch.example.abv)} % vol</p>
        )}
      </div>
    </Link>
  )
}

function matches(batch: Batch, filter: Filter): boolean {
  const text = filter.text.trim().toLowerCase()
  const searchable = [`#${batch.number}`, batch.name, batch.style, ...batch.ingredients.map((i) => i.name)]
  return (
    searchable.join(' ').toLowerCase().includes(text) &&
    (!filter.status || batch.status === filter.status) &&
    (!filter.style || batch.style === filter.style) &&
    (!filter.hop || hopNames(batch).includes(filter.hop))
  )
}

function FilterBar(props: { batches: Batch[]; filter: Filter; onChange: (filter: Filter) => void }) {
  const { batches, filter, onChange } = props
  const unique = (values: string[]) => [...new Set(values)].sort((a, b) => a.localeCompare(b, 'de'))
  const usedStatuses = (Object.keys(STATUS_LABEL) as Status[]).filter((status) =>
    batches.some((batch) => batch.status === status),
  )
  return (
    <div className="filter-bar">
      <input
        type="search"
        autoFocus
        placeholder="Name, Nummer, Zutat"
        aria-label="Suche"
        value={filter.text}
        onChange={(e) => onChange({ ...filter, text: e.target.value })}
      />
      <div className="filter-selects">
        <select
          aria-label="Status"
          value={filter.status}
          onChange={(e) => onChange({ ...filter, status: e.target.value })}
        >
          <option value="">Status</option>
          {usedStatuses.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABEL[status]}
            </option>
          ))}
        </select>
        <select
          aria-label="Stil"
          value={filter.style}
          onChange={(e) => onChange({ ...filter, style: e.target.value })}
        >
          <option value="">Stil</option>
          {unique(batches.map((batch) => batch.style)).map((style) => (
            <option key={style}>{style}</option>
          ))}
        </select>
        <select
          aria-label="Hopfen"
          value={filter.hop}
          onChange={(e) => onChange({ ...filter, hop: e.target.value })}
        >
          <option value="">Hopfen</option>
          {unique(batches.flatMap(hopNames)).map((hop) => (
            <option key={hop}>{hop}</option>
          ))}
        </select>
      </div>
    </div>
  )
}
