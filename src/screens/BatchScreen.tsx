import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import ColorStrip from '../components/ColorStrip.tsx'
import Cover from '../components/Cover.tsx'
import { BackIcon, MenuIcon } from '../components/Icons.tsx'
import StatusBadge from '../components/StatusBadge.tsx'
import { useNotice } from '../components/useNotice.tsx'
import { exampleBatches } from '../data/exampleBatches.ts'
import { formatDate, formatNumber } from '../lib/format.ts'
import type { Batch, Status } from '../types.ts'
import {
  BottlingSection,
  BrewDaySection,
  FermentationSection,
  PhotoSection,
  RecipeSection,
  TastingSection,
} from './BatchSections.tsx'

const TABS = [
  { id: 'rezept', label: 'Rezept', Section: RecipeSection },
  { id: 'brautag', label: 'Brautag', Section: BrewDaySection },
  { id: 'gaerung', label: 'Gärung', Section: FermentationSection },
  { id: 'abfuellung', label: 'Abfüllung', Section: BottlingSection },
  { id: 'verkostung', label: 'Verkostung', Section: TastingSection },
  { id: 'fotos', label: 'Fotos', Section: PhotoSection },
] as const

type TabId = (typeof TABS)[number]['id']

/** Je nach Status: welcher Bereich beim Öffnen offen ist und was der Knopf unten anbietet */
const BY_STATUS: Record<Status, { tab: TabId; action: string; step: number }> = {
  geplant: { tab: 'rezept', action: 'Brautag starten', step: 5 },
  brautag: { tab: 'brautag', action: 'Brautag fortsetzen', step: 5 },
  gaerung: { tab: 'gaerung', action: 'Messung eintragen', step: 4 },
  nachgaerung: { tab: 'abfuellung', action: 'Messung eintragen', step: 4 },
  trinkreif: { tab: 'verkostung', action: 'Verkosten', step: 6 },
  leer: { tab: 'verkostung', action: 'Nochmal brauen', step: 3 },
}

export default function BatchScreen() {
  const { id } = useParams()
  const batch = exampleBatches.find((b) => b.id === id)
  if (!batch) {
    return (
      <div className="page">
        <p className="empty">Diesen Sud gibt es nicht.</p>
        <Link to="/" className="button-second">
          Zu meinen Bieren
        </Link>
      </div>
    )
  }
  return <BatchDetail key={batch.id} batch={batch} />
}

function BatchDetail({ batch }: { batch: Batch }) {
  const navigate = useNavigate()
  const [notice, showNotice] = useNotice()
  const { tab: firstTab, action, step } = BY_STATUS[batch.status]
  // Ohne Verkostung wäre der Bereich leer, dann lieber das Rezept zeigen
  const emptyTasting = firstTab === 'verkostung' && batch.tastings.length === 0
  const [tab, setTab] = useState<TabId>(emptyTasting ? 'rezept' : firstTab)
  const { Section } = TABS.find((t) => t.id === tab)!

  // Zurück zur vorigen Seite; wurde der Sud direkt geöffnet, zur Startseite
  function goBack() {
    if (window.history.state?.idx > 0) navigate(-1)
    else navigate('/', { replace: true })
  }

  return (
    <div className="page detail">
      <header className="detail-header">
        <button type="button" className="icon-button" aria-label="Zurück" onClick={goBack}>
          <BackIcon />
        </button>
        <Link to="/" className="small-logo" aria-label="Startseite">
          <img src={`${import.meta.env.BASE_URL}logo.png`} alt="" width={819} height={943} />
        </Link>
        <button type="button" className="icon-button menu-button" aria-label="Menü" popoverTarget="sud-menu">
          <MenuIcon />
        </button>
        <div id="sud-menu" popover="auto" className="menu">
          <MenuItem label="Nochmal brauen" onSelect={() => showNotice('„Nochmal brauen“ kommt in Schritt 3.')} />
          <MenuItem
            label="Etikettentext kopieren"
            onSelect={() => showNotice('Etikettentext kopieren kommt in Schritt 6.')}
          />
          <MenuItem danger label="Löschen" onSelect={() => showNotice('Löschen kommt in Schritt 3.')} />
        </div>
      </header>

      <main>
        <div className="hero">
          <Cover batch={batch} large />
          <ColorStrip ebc={batch.color_ebc} />
        </div>

        <div className="detail-title">
          <h1>
            <span className="beer-number">#{batch.number}</span> {batch.name}
          </h1>
          <p className="muted">{batch.style}</p>
          <StatusBadge status={batch.status} />
        </div>

        <dl className="facts">
          <div>
            <dt>Stammwürze</dt>
            <dd>
              {formatNumber(batch.example.og_p)} <small>°P</small>
            </dd>
          </div>
          <div>
            <dt>Bittere</dt>
            <dd>
              {batch.example.ibu} <small>IBU</small>
            </dd>
          </div>
          <div>
            <dt>Alkohol</dt>
            <dd>
              {batch.example.abv === undefined ? '–' : formatNumber(batch.example.abv)} <small>% vol</small>
            </dd>
          </div>
          <div className="fact-date">
            <dt>Brautag</dt>
            <dd>{batch.brew_date ? formatDate(batch.brew_date) : '–'}</dd>
          </div>
          <div className="fact-date">
            <dt>Abgefüllt</dt>
            <dd>{batch.bottling_date ? formatDate(batch.bottling_date) : '–'}</dd>
          </div>
        </dl>

        <Tabs current={tab} onChange={setTab} />
        <div className="tab-panel" role="tabpanel" id="sud-bereich" aria-labelledby={`tab-${tab}`}>
          <Section batch={batch} />
        </div>
      </main>

      {notice}
      <div className="bottom-bar">
        <button
          type="button"
          className="button-main"
          onClick={() => showNotice(`„${action}“ kommt in Schritt ${step}.`)}
        >
          {action}
        </button>
      </div>
    </div>
  )
}

function MenuItem(props: { label: string; danger?: boolean; onSelect: () => void }) {
  return (
    <button
      type="button"
      className={props.danger ? 'danger' : undefined}
      popoverTarget="sud-menu"
      popoverTargetAction="hide"
      onClick={props.onSelect}
    >
      {props.label}
    </button>
  )
}

function Tabs({ current, onChange }: { current: TabId; onChange: (tab: TabId) => void }) {
  const list = useRef<HTMLDivElement>(null)

  // Gewählten Bereich in die Mitte der Leiste schieben (nur waagerecht, Seite bleibt stehen)
  useEffect(() => {
    const bar = list.current!
    const button = bar.querySelector<HTMLElement>('[aria-selected="true"]')!
    bar.scrollLeft = button.offsetLeft - (bar.clientWidth - button.offsetWidth) / 2
  }, [current])

  // Mit Tastatur: Pfeiltasten wechseln den Bereich
  function handleKey(event: KeyboardEvent) {
    const move = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
    if (!move) return
    event.preventDefault()
    const index = TABS.findIndex((t) => t.id === current)
    const next = TABS[(index + move + TABS.length) % TABS.length].id
    onChange(next)
    document.getElementById(`tab-${next}`)?.focus({ preventScroll: true })
  }

  return (
    <div className="tabs" role="tablist" aria-label="Bereiche" ref={list} onKeyDown={handleKey}>
      {TABS.map(({ id, label }) => (
        <button
          key={id}
          id={`tab-${id}`}
          type="button"
          role="tab"
          aria-selected={id === current}
          aria-controls="sud-bereich"
          tabIndex={id === current ? 0 : -1}
          onClick={() => onChange(id)}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
