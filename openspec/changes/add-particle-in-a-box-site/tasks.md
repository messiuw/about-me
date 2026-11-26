# Tasks

## 1. Projekt-Setup

- [x] 1.1 `git init`, Astro-Projekt (static output, `tsconfig` erweitert `astro/tsconfigs/strict`) mit `@astrojs/react` anlegen, Versionen exakt pinnen; `npm run dev` startet und `npm run build` erzeugt `dist/`
- [x] 1.2 ESLint, Prettier, Vitest (jsdom) und Testing Library einrichten; Skripte `dev`, `build`, `preview`, `check`, `lint`, `format`, `test` in `package.json`; `npm run lint`, `npm run check` und `npm test` (leerer Lauf) sind grün
- [x] 1.3 `.gitignore` (inkl. `.env`, `dist`, `node_modules`) und `README.md`-Grundgerüst (Zweck, lokale Entwicklung); Datei vorhanden und `git status` zeigt keine Build-Artefakte

## 2. Physik- und Geometriefunktionen

- [x] 2.1 `src/lib/particleInBox.ts` mit Konstanten und `energyFactor`, `nodeCount`, `levelY`, `wavePoints`, `subscript`, `wavefunctionLabel`, `energyLabel` (D4) implementieren; `RangeError` für ungültiges `n`
- [x] 2.2 `particleInBox.test.ts`: `levelY(1..5)` = 482.8/431.2/345.2/224.8/70.0, `wavePoints` mit 121 Punkten, Endpunkte auf der Grundlinie, Extremum n = 1 bei x = 250, Knotenzahl n − 1, `subscript(12)`, Formel n = 1 ohne Vorfaktor, `RangeError` für 0/−1/1.5; `npm test` grün

## 3. Inhalte und Styles

- [x] 3.1 `src/content/profile.ts` und `career.ts` mit Typen und den fünf Stationen wortgleich aus `Box.dc.html`; Platzhalter vorerst stehen lassen; `npm run check` grün
- [x] 3.2 `src/styles/tokens.css` (D5) und `global.css` (Reset, Millimeterpapier-Hintergrund, Fokusring); Fonts über `@fontsource/space-grotesk` und `@fontsource/ibm-plex-mono` einbinden; im Dev-Server werden beide Fonts von localhost geladen (Netzwerk-Tab)

## 4. Seitenrahmen (site-layout)

- [x] 4.1 `BaseLayout.astro` mit `lang="de"`, `<title>`, `<meta name="description">`, Viewport; gebautes `dist/index.html` enthält alle drei Angaben
- [x] 4.2 `SiteHeader.astro` (Formelzeile, einzige `h1`, Untertitel, H1-Größe per `clamp()`) und `SiteFooter.astro` (GitHub, Mail, LinkedIn, rechtsbündig gedämpft „Login“ aus `profile.loginLink`); visuell gegen Artboard bei 1280 px geprüft
- [x] 4.3 Login-Easter-Egg prüfen: Im gebauten `dist/index.html` zeigt „Login“ auf `https://www.youtube.com/watch?v=dQw4w9WgXcQ` ohne `target`; Klick öffnet das Video im selben Tab; beim Laden der Seite kein Request an YouTube (Netzwerk-Tab)
- [x] 4.4 `pages/index.astro` (zunächst ohne Insel) und `pages/404.astro` im selben Layout mit Link zur Startseite; `npm run build` erzeugt `index.html` und `404.html`

## 5. Career Explorer (career-explorer)

- [x] 5.1 `EnergyLevel.tsx` + `EnergyDiagram.tsx`: SVG mit Kasten, Wänden, Achsenbeschriftung, Niveaus aus `particleInBox`; Hit-Flächen 44 SVG-Einheiten hoch, `aria-hidden`, nicht fokussierbar; SVG mit `role="img"` und `aria-label`
- [x] 5.2 `LevelPanel.tsx`: gestapelte Panels (D6) mit Zeitraum, `energyLabel`, „n = {n} · {tag}“, `wavefunctionLabel`, Titel, Text; `aria-live="polite"`
- [x] 5.3 `LevelSelector.tsx`: Button-Gruppe „ZUSTAND WÄHLEN“ mit `aria-pressed`, min. 44 px Höhe, sichtbarer `:focus-visible`-Ring
- [x] 5.4 `CareerExplorer.tsx` als einziger Zustandsbesitzer (Start n = 1), in `index.astro` mit `client:load` einbinden; Layout wie Artboard (Diagramm `flex: 1 1 460px`, Panel `flex: 1 1 360px`)
- [x] 5.5 `CareerExplorer.test.tsx`: Startzustand n = 1; Klick auf „n=4 2022–2025“ zeigt „Senior Software Ingenieur“ und „E₄ = 16 E₁ · 3 Knoten“, nur dieser Button gedrückt; Klick auf Hit-Fläche n = 2 wählt Promotion; erneuter Klick behält Auswahl; Tastatur (Enter/Space) wählt; `npm test` grün
- [x] 5.6 Manuell prüfen: Panelhöhe bleibt bei Wechsel n = 1 → n = 5 gleich; bei deaktiviertem JS sind Diagramm, Panel n = 1 und Footer sichtbar; bei 360 px kein horizontales Scrollen

## 6. Container und Caddy (site-hosting)

- [x] 6.1 `Dockerfile` (Multi-Stage, gepinnte Versionen), `.dockerignore`, `Caddyfile` (D9), `compose.yaml` (Image aus GHCR, `IMAGE_TAG` Pflicht), `compose.dev.yaml` (`build: .`), `.env.example` mit `SITE_DOMAIN`, `ACME_EMAIL`, `IMAGE_TAG`; `docker compose config` ist gültig, ohne `IMAGE_TAG` bricht es mit klarer Meldung ab, und `docker build --platform linux/amd64 .` läuft durch
- [x] 6.2 CSP nach D13: `security.csp` in `astro.config.mjs` mit den Direktiven aus D13, Caddy-CSP auf `frame-ancestors`/`base-uri`/`form-action` reduzieren, eigene Integration `externalize-inline` entfernen; gebautes `dist/index.html` enthält `<meta http-equiv="content-security-policy">` mit Hashes und ohne `'unsafe-inline'`; lokal mit `SITE_DOMAIN=localhost` prüfen: Niveau-Auswahl funktioniert, Konsole ohne CSP-Verletzung
- [ ] 6.3 Lokal per `curl -kI` prüfen: Security-Header gesetzt, kein `Server`-Header, `/_astro/*` mit `immutable`-Cache, gzip-Antwort, `/irgendwas` liefert 404-Seite mit Status 404
- [ ] 6.4 `npm run check:placeholders` (D12): Skript durchsucht `dist/` nach Platzhaltern, gibt Funde mit Datei aus und endet mit Exit-Code ≠ 0; Vitest-Test mit Fixture-Verzeichnis deckt „Platzhalter gefunden“ und „keine Platzhalter“ ab; gegen den aktuellen Build schlägt es mit den drei Platzhaltern fehl
## 7. CI und Release

- [ ] 7.1 Wiederverwendbarer Workflow (`workflow_call`) mit Node-Setup, `npm ci`, `lint`, `check`, `test`, `build`; `ci.yml` ruft ihn auf Push/PR gegen `main` auf und baut danach das Image für `linux/amd64` ohne Push; nach dem Push des Branches ist der Lauf trotz Platzhaltern grün
- [ ] 7.2 `release.yml` (D11/D12) auf Tags `v[0-9]+.[0-9]+.[0-9]+`: gemeinsamer Workflow, `check:placeholders`, Login bei ghcr.io mit `GITHUB_TOKEN`, Tags `{{version}}`, `{{major}}.{{minor}}`, `latest`, OCI-Labels, Push für `linux/amd64`; Berechtigungen nur `contents: read`, `packages: write`; `actionlint` meldet keine Fehler. Echter Lauf erst nach Ersetzen der Platzhalter (Betreiber)
- [ ] 7.3 README: Entwicklung, lokaler Container (`compose.dev.yaml`), Release (Tag setzen, Platzhalter vorher ersetzen, ggf. „Manage Actions access“ des Pakets), Deployment auf dem VPS (DNS, Firewall, PAT mit `read:packages`, `docker login ghcr.io`, `.env`, `docker compose pull && docker compose up -d`), Update, Rollback, PAT-Erneuerung; Liste, welche Platzhalter wo stehen; Befehle im README entsprechen den getesteten

## 8. Integration

- [ ] 8.1 Lighthouse (mobil) auf `npm run preview`: Performance, Accessibility, Best Practices, SEO jeweils ≥ 95, keine Kontrastfehler, keine Drittanbieter-Requests

## Workflow follow-up

- Betreiber: Platzhalter, Domain, Favicon/OG-Bild und Lizenz einpflegen; `npm run check:placeholders` ist grün.
- Betreiber: erstes Release mit Tag `v1.0.0` auf `main`; Paket `ghcr.io/messiuw/about-me` ist privat und enthält `1.0.0`, `1.0`, `latest`.
- Betreiber: Deployment auf dem VPS nach README; Szenarien aus `specs/site-hosting` gegen die echte Domain prüfen (HTTPS, HTTP- und www-Weiterleitung, Header, Zertifikat übersteht `docker compose up -d`, Update und Rollback per `IMAGE_TAG`).
- Reviewer-Durchlauf vor dem ersten PR.
- Change nach Go-live archivieren (`openspec archive add-particle-in-a-box-site`) und die entstandenen Hauptspecs prüfen.
