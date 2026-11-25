# Design

## Context

Greenfield-Projekt; Motivation siehe `proposal.md`. Designquelle ist das Artboard `Box.dc.html` des Canvas „About me – Matthias“: ein Prototyp mit inline gesetzten Styles, hartkodierten SVG-Polylinien und Zustandslogik in einer Klasse. Er legt Aussehen und Verhalten fest, nicht die Code-Struktur. Anforderungen stehen in `specs/career-explorer`, `specs/site-layout` und `specs/site-hosting`.

Rahmenbedingungen: Ziel ist ein VPS mit Docker; Code, Kommentare und Commits auf Englisch; TypeScript ohne `any`/`object`; keine Train-Wreck-Ausdrücke.

## Goals / Non-Goals

**Goals:**
- Wiederverwendbare, kontrollierte Komponenten mit genau einem Zustandsbesitzer.
- Inhalte, Geometrie und Darstellung strikt getrennt; Physik als reine, getestete Funktionen.
- Auslieferung ohne Laufzeit-Abhängigkeiten außer Caddy.

**Non-Goals:**
- Kein Theming/Dark Mode, keine i18n, keine Analytics.
- Keine Container-Registry und kein automatisches Deployment aus der CI.

## Decisions

### D1: Astro mit statischem Output
Astro rendert alles zur Build-Zeit zu HTML und liefert JavaScript nur für explizit hydrierte Inseln aus. Ergebnis ist `dist/`, das Caddy direkt ausliefert.
- *Alternative Vite + React SPA*: die ganze Seite wäre JS-abhängig, ohne JS leer (verletzt „Ohne JavaScript“-Szenario).
- *Alternative Next.js*: Server-Runtime oder Static Export mit mehr Overhead als nötig.
- *Alternative Astro ohne UI-Framework* (Vanilla-Script mit `data-*`-Toggles): kleiner, verteilt aber die Zustandslogik auf DOM-Selektoren und ist schlechter testbar.

### D2: Eine React-Insel `CareerExplorer`
Diagramm, Panel und Buttons teilen den Zustand „gewähltes Niveau“, daher eine Insel mit `client:load`. React, weil es im bean-tracker bereits verwendet wird. Header, Footer und Layout sind `.astro`-Komponenten ohne JS.

### D3: Komponentenstruktur

```
src/
├─ content/      profile.ts, career.ts          – typisierte Daten
├─ lib/          particleInBox.ts (+ test)      – reine Funktionen
├─ styles/       tokens.css, global.css
├─ layouts/      BaseLayout.astro               – <html lang="de">, Meta, Fonts, Hintergrund
├─ components/
│  ├─ SiteHeader.astro, SiteFooter.astro
│  └─ career/
│     ├─ CareerExplorer.tsx  – einziger Zustandsbesitzer (selectedLevel)
│     ├─ EnergyDiagram.tsx   – Kasten + EnergyLevel je Station
│     ├─ EnergyLevel.tsx     – Grundlinie, Welle, Label, Hit-Fläche
│     ├─ LevelPanel.tsx      – alle Panels gestapelt, nur gewähltes sichtbar
│     ├─ LevelSelector.tsx   – Button-Gruppe
│     └─ *.module.css
└─ pages/        index.astro, 404.astro
```

Alle Komponenten außer `CareerExplorer` sind kontrolliert (`selectedLevel`, `onSelect`) und bekommen Daten über Props; nur `index.astro` importiert `content/`.

```ts
type Level = number; // 1-basiert
interface CareerStation { tag: string; period: string; title: string; text: string; }
interface CareerExplorerProps { stations: readonly CareerStation[]; initialLevel?: Level; }
interface EnergyDiagramProps  { levels: readonly Level[]; selectedLevel: Level; onSelect(level: Level): void; }
interface EnergyLevelProps    { level: Level; selected: boolean; onSelect(level: Level): void; }
interface LevelPanelProps     { stations: readonly CareerStation[]; selectedLevel: Level; }
interface LevelSelectorProps  { stations: readonly CareerStation[]; selectedLevel: Level; onSelect(level: Level): void; }
```

### D4: Geometrie berechnen statt kopieren
Aus dem Prototyp abgeleitete Konstanten (SVG-viewBox `0 0 600 530`): Wände x = 70 / 430, Boden y = 500, `levelY(n) = 500 − 17.2·n²` (reproduziert 482.8 / 431.2 / 345.2 / 224.8 / 70.0), Amplitude 18, Stützstellenabstand 3 px (121 Punkte), Label-x 448, Hit-Höhe 44.

Funktionen in `lib/particleInBox.ts`: `energyFactor`, `nodeCount`, `levelY`, `wavePoints`, `subscript`, `wavefunctionLabel`, `energyLabel`. Ungültiges `n` (< 1 oder nicht ganzzahlig) wirft `RangeError`.

### D5: Styling über Tokens und CSS Modules
`tokens.css` mit den Werten des Prototyps:

| Token | Wert |
|---|---|
| `--color-ink` | `#1b2a4a` |
| `--color-ink-muted` | `#4a5672` |
| `--color-ink-body` | `#33415f` |
| `--color-level-idle` | `#9aa3b5` |
| `--color-wave-idle` | `#7b86a0` |
| `--color-accent` | `#c2410c` |
| `--color-surface` | `#ffffff` |
| `--color-paper` | `#f6f7f9` |
| `--grid-major` / `--grid-minor` | `rgba(27,42,74,.06)` / `.03` (50 px / 10 px) |
| `--shadow-card` | `6px 6px 0 rgba(27,42,74,.12)` |
| `--font-display` | Space Grotesk 400/500/700 |
| `--font-mono` | IBM Plex Mono 400/500 |

Zustand „gewählt“ über `data-selected`/Klassen statt Inline-Style-Strings. Kein Tailwind: wenige Komponenten, ein Token-File genügt.

### D6: Stabile Panelhöhe per Grid-Stapel
Alle fünf Panels liegen in `grid-area: 1 / 1`; nicht gewählte haben `visibility: hidden` (damit auch aus dem Accessibility-Tree entfernt). Die Karte ist so hoch wie das längste Panel.

### D7: Barrierefreiheit der Doppelbedienung
Buttons sind die zugängliche Steuerung (`aria-pressed`). Die SVG-Hit-Flächen sind `aria-hidden` und nicht fokussierbar – reine Maus-/Touch-Ergänzung. SVG mit `role="img"` + `aria-label`; Panel-Container `aria-live="polite"`.

### D8: Fonts selbst hosten
`@fontsource/space-grotesk` und `@fontsource/ibm-plex-mono` werden im Build mitgebündelt. Grund: keine Datenübertragung an Google (LG München I, 2022) und eine CSP mit `font-src 'self'`.

### D9: Docker Multi-Stage + Caddy
`node:<LTS>-alpine` baut, `caddy:2-alpine` liefert `/srv` aus. Versionen exakt pinnen.

Caddyfile (Kern):

```caddyfile
{
	email {$ACME_EMAIL}
}

{$SITE_DOMAIN} {
	root * /srv
	encode zstd gzip
	file_server
	header {
		Strict-Transport-Security "max-age=31536000; includeSubDomains"
		X-Content-Type-Options "nosniff"
		Referrer-Policy "strict-origin-when-cross-origin"
		Permissions-Policy "camera=(), microphone=(), geolocation=()"
		Content-Security-Policy "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; font-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'none'"
		-Server
	}
	@hashed path /_astro/*
	header @hashed Cache-Control "public, max-age=31536000, immutable"
	handle_errors {
		rewrite * /404.html
		file_server
	}
}

www.{$SITE_DOMAIN} {
	redir https://{$SITE_DOMAIN}{uri} permanent
}
```

`compose.yaml`: ein Service `web`, Ports 80, 443, 443/udp, `env_file: .env`, `restart: unless-stopped`, Named Volumes `caddy_data` (Zertifikate) und `caddy_config`.
- *Alternative nginx + certbot*: zwei Komponenten und Zertifikatserneuerung von Hand verdrahtet; Caddy erledigt HTTPS selbst.

### D10: Login-Easter-Egg als einfacher Link
„Login“ ist ein normales `<a href="https://www.youtube.com/watch?v=dQw4w9WgXcQ">` im `SiteFooter.astro`, im selben Tab, ohne `target="_blank"`, ohne JavaScript. Die URL steht als eigener Eintrag (`loginLink`) in `profile.ts`, getrennt von den echten Kontaktlinks, damit sie nicht versehentlich als Kontakt behandelt wird. Kein `title`/Tooltip, der den Gag verrät.
- *Alternative eingebettetes Video oder eigenes Audio*: Song ist urheberrechtlich geschützt, Einbettung würde zudem Drittanbieter-Requests und eine CSP-Ausnahme erfordern.
- *Alternative Alarm-„!“ mit selbst erzeugtem Ton*: verworfen zugunsten der einfachsten Lösung ohne JavaScript.

### D11: CI
GitHub Actions auf Push/PR gegen `main`: `npm ci` → `lint` → `check` (`astro check`) → `test` → `build` → `docker build .` ohne Push.

### D12: Platzhalter-Prüfung als eigener Schritt vor dem Deployment
Platzhalter bleiben während der Entwicklung bewusst im Inhalt (Betreiber pflegt sie selbst), daher läuft die Prüfung nicht in der CI – sie wäre sonst dauerhaft rot. Stattdessen `npm run check:placeholders`: ein kleines Node-Skript, das die Textinhalte in `dist/` nach `\[[A-ZÄÖÜa-zäöü -]+\]` durchsucht, Funde mit Datei ausgibt und mit Exit-Code ≠ 0 endet. Das README-Deployment ruft es vor `docker compose up -d --build` auf.
- *Alternative im Dockerfile*: würde auch den Docker-Build der CI rot machen.
- *Alternative als CI-Warnung*: wird erfahrungsgemäß übersehen; der Deploy-Schritt ist die Stelle, an der es zählt.

## Risks / Trade-offs

- [Astro inlined kleine Skripte/Styles → CSP blockiert sie] → `build.inlineStylesheets: 'never'` und `vite.build.assetsInlineLimit: 0` setzen bzw. Astros CSP-Hash-Unterstützung nutzen; Szenario „Keine CSP-Verletzung“ manuell prüfen.
- [React-Runtime (~45 kB gz) für eine kleine Insel] → bewusst akzeptiert für Lesbarkeit und Testbarkeit; Wechsel auf Preact (`@astrojs/preact`) wäre ohne Komponentenumbau möglich.
- [Ohne JS nur n = 1 sichtbar] → akzeptiert; Kerninformation und Kontaktlinks bleiben erreichbar.
- [Platzhalter-Regex trifft legitimen Text in eckigen Klammern] → Regex nur auf sichtbare Textknoten anwenden; bei Fehlalarm gezielt anpassen.
- [Rate-Limits von Let's Encrypt bei wiederholtem Neuaufsetzen] → `caddy_data` als persistentes Volume; erste Tests ggf. mit Staging-CA (`acme_ca`).

## Migration Plan

Kein Bestand. Inbetriebnahme:
1. DNS `A`/`AAAA` für Domain und `www` auf VPS-IP; Firewall: 22, 80/tcp, 443/tcp, 443/udp.
2. Docker + Compose-Plugin installieren, Repo klonen, `.env` aus `.env.example`.
3. `docker compose up -d --build`; Abnahme über die Szenarien in `specs/site-hosting`.
4. Rollback: vorherigen Commit auschecken und `docker compose up -d --build`.

Lokaler Container-Test: `SITE_DOMAIN=localhost` – Caddy stellt dann ein lokales Zertifikat aus.

## Open Questions

- Konkrete Werte für GitHub-URL, Mail-Adresse, Dissertationstitel, Domain, Favicon/OG-Bild und Lizenz trägt der Betreiber selbst ein; die Umsetzung verwendet Platzhalter (`[GITHUB-URL]`, `[MAIL-ADRESSE]`, `[Titel der Dissertation]`), `example.com` in `.env.example`, ein schlichtes SVG-Favicon und keine Lizenzdatei.
- LTS-Version von Node zum Umsetzungszeitpunkt.
