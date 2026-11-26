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
- Kein automatisches Deployment aus der CI (kein SSH-Deploy, kein Watchtower): Updates auf dem VPS bleiben ein bewusster, manueller Schritt.
- Keine Multi-Arch-Images, keine Pre-Release-Tags (`v1.0.0-rc.1`).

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
├─ integrations/ externalize-inline.ts          – Build-Hook: Inline-Code auslagern (D13)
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

(security_headers) {
	header {
		Strict-Transport-Security "max-age=31536000; includeSubDomains"
		X-Content-Type-Options "nosniff"
		Referrer-Policy "strict-origin-when-cross-origin"
		Permissions-Policy "camera=(), microphone=(), geolocation=()"
		Content-Security-Policy "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; font-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'none'"
		-Server
	}
}

http://{$SITE_DOMAIN}, http://www.{$SITE_DOMAIN} {
	import security_headers
	redir https://{$SITE_DOMAIN}{uri} permanent
}

{$SITE_DOMAIN} {
	root * /srv
	encode zstd gzip
	file_server
	import security_headers
	@hashed path /_astro/*
	header @hashed Cache-Control "public, max-age=31536000, immutable"
	handle_errors {
		import security_headers
		rewrite * /404.html
		file_server
	}
}

www.{$SITE_DOMAIN} {
	import security_headers
	redir https://{$SITE_DOMAIN}{uri} permanent
}
```

`compose.yaml` (Produktion): ein Service `web` mit `image: ghcr.io/messiuw/about-me:${IMAGE_TAG:?IMAGE_TAG must be set}`, Ports 80, 443, 443/udp, `environment` mit `SITE_DOMAIN: ${SITE_DOMAIN:?…}` und `ACME_EMAIL: ${ACME_EMAIL:?…}` (aus `.env`, fehlende Werte brechen ab), `restart: unless-stopped`, Named Volumes `caddy_data` (Zertifikate) und `caddy_config`. Kein `build:`; das Fehlen von `IMAGE_TAG` bricht sofort ab, statt still `latest` zu ziehen.

`compose.dev.yaml` (lokal): Override mit `build: .` und `image: about-me:dev`, damit `docker compose -f compose.yaml -f compose.dev.yaml up --build` ohne Registry funktioniert.
- *Alternative nginx + certbot*: zwei Komponenten und Zertifikatserneuerung von Hand verdrahtet; Caddy erledigt HTTPS selbst.

### D10: Login-Easter-Egg als einfacher Link
„Login“ ist ein normales `<a href="https://www.youtube.com/watch?v=dQw4w9WgXcQ">` im `SiteFooter.astro`, im selben Tab, ohne `target="_blank"`, ohne JavaScript. Die URL steht als eigener Eintrag (`loginLink`) in `profile.ts`, getrennt von den echten Kontaktlinks, damit sie nicht versehentlich als Kontakt behandelt wird. Kein `title`/Tooltip, der den Gag verrät.
- *Alternative eingebettetes Video oder eigenes Audio*: Song ist urheberrechtlich geschützt, Einbettung würde zudem Drittanbieter-Requests und eine CSP-Ausnahme erfordern.
- *Alternative Alarm-„!“ mit selbst erzeugtem Ton*: verworfen zugunsten der einfachsten Lösung ohne JavaScript.

### D11: CI und Release als zwei Workflows
- `ci.yml` – Push/PR gegen `main`: `npm ci` → `lint` → `check` (`astro check`) → `test` → `build` → `docker build` für `linux/amd64` ohne Push.
- `release.yml` – Push eines Tags `v[0-9]+.[0-9]+.[0-9]+`: dieselben Schritte wie CI, zusätzlich `check:placeholders`, dann `docker/login-action` (ghcr.io, `GITHUB_TOKEN`), `docker/metadata-action` (Tags `{{version}}`, `{{major}}.{{minor}}`, `latest`; OCI-Labels inkl. `org.opencontainers.image.source`) und `docker/build-push-action` mit `platforms: linux/amd64` und `push: true`. Berechtigungen nur `contents: read`, `packages: write`.

Die gemeinsamen Schritte (Node-Setup, Install, Lint, Check, Test, Build) liegen in einem wiederverwendbaren Workflow (`workflow_call`), den beide aufrufen – keine Duplikation.

Das Label `org.opencontainers.image.source` verknüpft das Paket mit dem Repository; dadurch darf der `GITHUB_TOKEN` des Repos in das private Paket pushen, ohne PAT in der CI.
- *Alternative GitHub Release als Auslöser*: zusätzlicher manueller Schritt ohne Mehrwert; der Tag trägt die Version bereits.
- *Alternative Version aus `package.json`*: zwei Quellen für die Version; der Tag ist die einzige.

### D12: Platzhalter-Prüfung im Release
Platzhalter bleiben während der Entwicklung bewusst im Inhalt (Betreiber pflegt sie selbst), daher läuft die Prüfung nicht in `ci.yml` – sie wäre sonst dauerhaft rot. `npm run check:placeholders` ist ein kleines Node-Skript, das die Textinhalte in `dist/` nach `\[[A-ZÄÖÜa-zäöü -]+\]` durchsucht, Funde mit Datei ausgibt und mit Exit-Code ≠ 0 endet. `release.yml` ruft es vor dem Image-Build auf: Ein Image mit Platzhaltern kann so nicht nach GHCR gelangen.
- *Alternative im Dockerfile*: würde auch den Docker-Build in `ci.yml` rot machen.
- *Alternative nur als README-Schritt*: verlässt sich auf Disziplin; im Release ist es erzwungen.

### D13: Inline-Skripte und -Styles nach dem Build auslagern
Astro rendert das Island-Bootstrap (`astro-island`-Style, Direktiv- und Island-Skript) immer inline; dafür gibt es keine Option. Die eingebaute CSP-Unterstützung (`security.csp`) schreibt die Hashes nur in ein `<meta http-equiv>`; als HTTP-Header gibt Astro sie nur über Adapter mit `staticHeaders` aus. Zusammen mit dem Caddy-Header `script-src 'self'` (D9) gelten beide Policies – die Inline-Skripte blieben blockiert. Deshalb setzt der Build `build.inlineStylesheets: 'never'` und `vite.build.assetsInlineLimit: 0`, und die Integration `src/integrations/externalize-inline.ts` lagert im Hook `astro:build:done` jedes attributlose Inline-`<script>`/`<style>` in `_astro/inline.<hash>.js|css` aus (Inhalts-Hash im Namen → nach D9 immutable cachebar; Reihenfolge bleibt, Skripte bleiben klassisch und synchron). Verbleibt danach Inline-Code (`<script>` ohne `src`, `<style>`, `style=`-Attribut, `on…=`-Handler), bricht der Build ab.
- *Alternative `security.csp`*: Hashes nur per `<meta>`, durch den Header aus D9 wirkungslos.
- *Alternative Hashes im Caddyfile*: ändern sich mit jedem Astro-Update/Build und müssten synchron gepflegt werden.
- *Alternative `'unsafe-inline'`*: schwächt die CSP.

## Risks / Trade-offs

- [Astro inlined kleine Skripte/Styles → CSP blockiert sie] → `build.inlineStylesheets: 'never'` und `vite.build.assetsInlineLimit: 0` setzen und das Island-Bootstrap per Build-Hook auslagern (D13); Szenario „Keine CSP-Verletzung“ manuell prüfen.
- [React-Runtime (~45 kB gz) für eine kleine Insel] → bewusst akzeptiert für Lesbarkeit und Testbarkeit; Wechsel auf Preact (`@astrojs/preact`) wäre ohne Komponentenumbau möglich.
- [Ohne JS nur n = 1 sichtbar] → akzeptiert; Kerninformation und Kontaktlinks bleiben erreichbar.
- [Platzhalter-Regex trifft legitimen Text in eckigen Klammern] → Regex nur auf sichtbare Textknoten anwenden; bei Fehlalarm gezielt anpassen.
- [Rate-Limits von Let's Encrypt bei wiederholtem Neuaufsetzen] → `caddy_data` als persistentes Volume; erste Tests ggf. mit Staging-CA (`acme_ca`).
- [Erster Push in ein noch nicht existierendes privates Paket scheitert an fehlenden Rechten] → Paket entsteht beim ersten Release; falls GitHub den Push verweigert, im Paket unter „Manage Actions access“ das Repository mit Schreibrecht eintragen (im README beschrieben).
- [PAT auf dem VPS läuft ab] → Fine-grained/Classic Token nur mit `read:packages` und Ablaufdatum; Erneuerung im README beschrieben. Laufende Container sind davon nicht betroffen, nur der nächste Pull.
- [Tag auf falschem Commit] → Tags nur von `main` setzen; ein fehlerhaftes Release wird nicht überschrieben, sondern durch eine neue Patch-Version ersetzt.

## Migration Plan

Kein Bestand. Inbetriebnahme:
1. DNS `A`/`AAAA` für Domain und `www` auf VPS-IP; Firewall: 22, 80/tcp, 443/tcp, 443/udp.
2. Erstes Release: Tag `v1.0.0` auf `main` pushen; `release.yml` legt das private Paket an.
3. Auf dem VPS: Docker + Compose-Plugin installieren, `compose.yaml` und `.env` (aus `.env.example`, mit `IMAGE_TAG=1.0.0`) ablegen, `docker login ghcr.io` mit PAT (`read:packages`).
4. `docker compose pull && docker compose up -d`; Abnahme über die Szenarien in `specs/site-hosting`.
5. Update: `IMAGE_TAG` erhöhen, `docker compose pull && docker compose up -d`.
6. Rollback: `IMAGE_TAG` auf die vorherige Version, `docker compose up -d`.

Lokaler Container-Test: `docker compose -f compose.yaml -f compose.dev.yaml up --build` mit `SITE_DOMAIN=localhost` – Caddy stellt dann ein lokales Zertifikat aus.

## Open Questions

- Konkrete Werte für GitHub-URL, Mail-Adresse, Dissertationstitel, Domain, Favicon/OG-Bild und Lizenz trägt der Betreiber selbst ein; die Umsetzung verwendet Platzhalter (`[GITHUB-URL]`, `[MAIL-ADRESSE]`, `[Titel der Dissertation]`), `example.com` in `.env.example`, ein schlichtes SVG-Favicon und keine Lizenzdatei.
- LTS-Version von Node zum Umsetzungszeitpunkt.
