# Schmackerbräu: Brautagebuch

Private Web-App (PWA) für einen Hobbybrauer. Er führt darin Buch über seine Biere: Rezeptur, Brautag, Messungen, Abfüllung, Etikettfotos, Verkostung. Ein einziger Nutzer, Hauptgerät ist ein Android-Handy (Chrome). Oberfläche auf Deutsch.

Der Bauplan mit allen Schritten steht in `PLAN.md`. Dieses Dokument enthält die Regeln, die immer gelten.

## Arbeitsweise
- Immer nur **einen Schritt** aus `PLAN.md` umsetzen, dann anhalten. Danach sagen: was ich anklicken soll, um zu testen, und was ich von Hand in Supabase oder GitHub einstellen muss.
- Erledigte Punkte in `PLAN.md` abhaken.
- Ich bin kein Webentwickler und kein Brauer. Fachbegriffe kurz erklären, Code einfach und lesbar halten.
- Neue npm-Pakete nur nach kurzer Begründung.
- Brau-Annahmen, die du triffst, unter „Offene Fragen an den Brauer“ in `PLAN.md` eintragen statt sie stillschweigend einzubauen.

## Technik
- Vite + React + TypeScript, `HashRouter`, gehostet auf GitHub Pages unter `https://rschmacker.github.io/schmackerbraeu/` (Vite `base: '/schmackerbraeu/'`)
- Supabase für Login, Datenbank (Postgres) und Fotos (Storage)
- PWA mit Manifest und Service Worker

### Wichtig: Nachbar-Apps auf derselben Adresse
Unter `rschmacker.github.io` laufen weitere Apps (Workout-Log, Kleinkind-Essen). Alle Apps einer Domain teilen sich im Browser Speicher und Caches. Deshalb:
- Supabase-Client mit eigenem `auth.storageKey: 'schmackerbraeu-auth'`
- Alle Schlüssel in localStorage/IndexedDB und alle Cache-Namen beginnen mit `schmackerbraeu-`
- Beim Aufräumen alter Caches **nur** eigene löschen, nie `caches.keys()` komplett leeren
- Manifest `id`, `start_url` und `scope` sowie Service-Worker-Scope auf `/schmackerbraeu/`

### Gemeinsames Supabase-Projekt
Die App nutzt dasselbe Supabase-Projekt wie Workout-Log und Kleinkind-Essen. Kein neues Projekt anlegen.
- Alle eigenen Tabellen, Funktionen, Trigger und Policies beginnen mit `brew_`, der Foto-Bucket heißt `brew-photos`
- SQL fasst **nur** `brew_`-Objekte an. Kein `drop schema`, kein `supabase db reset`, kein `supabase db push`, keine Änderung an Tabellen, Policies oder Buckets der anderen Apps
- Policies auf `storage.objects` gelten projektweit: immer mit `bucket_id = 'brew-photos'` einschränken
- Keine Trigger auf `auth.users`, sie würden bei allen drei Apps auslösen
- Login-Konten gelten für das ganze Projekt. „Angemeldet“ heißt deshalb nicht „darf Biere sehen“: Policies prüfen immer `user_id`, nie nur die Rolle `authenticated`
- Auth-Einstellungen (Site URL, Sign-ups, E-Mail-Vorlagen) gelten für alle drei Apps. Änderungen nur vorschlagen und die Folgen nennen

## Sicherheit
Die Seite selbst ist öffentlich abrufbar, die Daten sind es nicht. Der Schutz liegt in Supabase, nicht in der Oberfläche.
- Login mit E-Mail und Passwort. In der App gibt es **keine** Registrierung; den Nutzer lege ich im Supabase-Dashboard an. Ob öffentliche Sign-ups im Projekt an oder aus sind, in Schritt 2 mit mir klären: Die Kleinkind-App hat einen Registrieren-Knopf, der davon abhängt
- Row Level Security auf **jeder** Tabelle, für select/insert/update/delete: `user_id = (select auth.uid())`
- Kindtabellen prüfen zusätzlich beim Schreiben, dass das zugehörige Bier demselben Nutzer gehört
- Foto-Bucket `brew-photos` ist **privat**, Zugriff nur über signierte URLs. Policy: erster Ordner im Pfad = `auth.uid()`
- Im Code steht nur der öffentliche Schlüssel (anon/publishable). Der `service_role`- bzw. Secret-Key kommt nie ins Repo
- Keine echten Braudaten, E-Mail-Adressen oder Etikettfotos ins Repo

## Begriffe und Einheiten
- Extrakt in **°P** (Grad Plato), Anzeige mit Komma und einer Nachkommastelle. SG nur als Umrechnung
- Temperatur °C, Volumen Liter, Malz kg, Hopfen g, CO₂ g/l, Druck bar, Farbe EBC, Bittere IBU
- Datum `TT.MM.JJJJ`. Zahlenfelder akzeptieren Komma **und** Punkt (`inputMode="decimal"`)
- **Stammwürze (STW):** Extrakt vor der Gärung. **Restextrakt (RE):** scheinbarer Extrakt nach der Gärung. **Schüttung:** Malzmischung. **Stopfen:** Hopfen kalt zugeben (Dry Hopping). **Anstellen:** Hefe zugeben

## Berechnungen
Alle Formeln in `src/lib/brewing.ts`, als reine Funktionen mit Unit-Tests (Vitest). Berechnete Werte werden nie gespeichert, sondern aus den Messwerten abgeleitet. Ein von Hand eingetragener Wert hat Vorrang und wird als „manuell“ gekennzeichnet.

| Größe | Formel |
|---|---|
| Plato → SG | `1.00001 + 0.0038661·P + 1.3488e-5·P² + 4.3074e-8·P³` |
| SG → Plato | `-668.962 + 1262.45·SG − 776.43·SG² + 182.94·SG³` |
| Wirklicher Extrakt | `wE = 0.8114·RE + 0.1886·STW` |
| Alkohol Gew.-% (Balling) | `A = (STW − wE) / (2.0665 − 0.010665·STW)` |
| Alkohol Vol.-% | `A · SG(RE) / 0.794` |
| Scheinbarer Vergärungsgrad | `(STW − RE) / STW · 100` |
| Refraktometer vor Gärung | `STW = Brix / K` mit Korrekturfaktor `K`, Standard 1,03, in den Einstellungen änderbar |
| Refraktometer während/nach Gärung (Terrill) | mit `i = Brix_Anfang/K`, `f = Brix_aktuell/K`: `SG = 1 − 0.0044993·i + 0.0117741·f + 0.000275806·i² − 0.00127169·f² − 0.00000727999·i³ + 0.0000632929·f³` |
| Bittere je Kochgabe (Tinseth) | `IBU = g·Alpha%·10/Liter · 1.65·0.000125^(SG−1) · (1−e^(−0.04·min))/4.15` |
| Sudhausausbeute | `Liter_kalt · STW · SG / Schüttung_kg` |
| CO₂ nach der Gärung (g/l, drucklos) | `1.013 · e^(−10.73797 + 2617.25/(T+273.15)) · 10`, T = **höchste** Temperatur gegen Ende der Gärung |
| Zucker zur Nachgärung (g) | `(CO₂_Ziel − CO₂_vorhanden) · Liter / Ausbeute`; Ausbeute Haushaltszucker 0,514, Traubenzucker wasserfrei 0,489, Traubenzucker-Monohydrat 0,444 |

### Testwerte (Toleranz ±0,05, außer angegeben)
| Eingabe | Ergebnis |
|---|---|
| 13,1 °P | SG 1,0531 (±0,0002) |
| STW 13,1 / RE 2,9 | 5,47 Vol.-%, Vergärungsgrad 77,9 % |
| STW 12,0 / RE 2,5 | 5,06 Vol.-%, Vergärungsgrad 79,2 % |
| STW 16,0 / RE 4,0 | 6,57 Vol.-%, Vergärungsgrad 75,0 % |
| Refraktometer 13,5 → 7,0 Brix, K = 1,03 | SG 1,0132 (±0,0002), 3,36 °P |
| 20 g Hopfen, 10 % Alpha, 60 min, 20 l, 13,1 °P | 22,4 IBU |
| CO₂ bei 20 °C | 1,66 g/l |
| 20 l, Ziel 5,0 g/l, 20 °C, Haushaltszucker | 130 g (±1) |
| 20 l, 13,1 °P, 4,6 kg Malz | 60,0 % |

Grenzen offen anzeigen: Refraktometerwerte nach Gärbeginn sind eine Näherung. Whirlpool- und Stopfhopfen rechnet Tinseth nicht ab; sie zählen mit 0 IBU, mit Hinweis.

### Sicherheitshinweis Flaschengärung
Zu früh abgefülltes oder zu stark aufgezuckertes Bier kann Flaschen platzen lassen. Deshalb muss die App warnen (nicht blockieren), wenn beim Abfüllen
- der Restextrakt nicht über mindestens 3 Tage unverändert war (mindestens zwei Messungen), oder
- das CO₂-Ziel über dem eingestellten Grenzwert liegt (Vorschlag 6 g/l, mit dem Brauer je Flaschentyp festlegen).

Der Zuckerrechner setzt voraus, dass das Bier ausgegoren ist. Das steht sichtbar daneben.

## Gestaltung
Vorbild ist sein Etikett „Endurance“: dunkler, rauchiger Hintergrund, cremefarbenes Emblem, Schreibmaschinenschrift. Die Etikettfotos sind die Hauptdarsteller, die Oberfläche hält sich zurück.

| Rolle | Farbe |
|---|---|
| Hintergrund | `#14110D` |
| Karten | `#231D16` |
| Text, Logo | `#F1E6C8` |
| Nebentext | `#B8AA8A` |
| Akzent, Hauptknopf (Text darauf `#14110D`) | `#E3A33A` |
| Warnung | `#E2725B` |
| Fertig/Trinkreif | `#8FB573` |

- Schrift: „Special Elite“ (Schreibmaschine) nur für Biernamen, Sudnummern und Seitentitel. Alles andere, vor allem Messwerte und Formulare, in einer gut lesbaren serifenlosen Schrift mit gleich breiten Ziffern (`tabular-nums`). Schriften lokal einbinden, nicht von Google laden
- Logo (`public/logo.png`) oben mittig auf der Startseite, auf Unterseiten klein links. Es wird nicht verändert oder nachgezeichnet
- Sudnummer immer als `#19`, wie auf dem Etikett
- Bierfarbe (EBC) als schmaler Farbstreifen an Karte und Detailseite
- Bedienung mit nassen Händen: Tippflächen mindestens 48 px, Hauptaktion unten in Daumennähe, große Zahlen
- Keine Emojis als Icons. Animationen kurz, `prefers-reduced-motion` beachten
- Testen bei 360 × 800 und 412 × 915 px
