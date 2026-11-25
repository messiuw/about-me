# Tasks

## 1. Projekt-Setup

- [ ] 1.1 `git init`, Astro-Projekt (static output, `tsconfig` erweitert `astro/tsconfigs/strict`) mit `@astrojs/react` anlegen, Versionen exakt pinnen; `npm run dev` startet und `npm run build` erzeugt `dist/`
- [ ] 1.2 ESLint, Prettier, Vitest (jsdom) und Testing Library einrichten; Skripte `dev`, `build`, `preview`, `check`, `lint`, `format`, `test` in `package.json`; `npm run lint`, `npm run check` und `npm test` (leerer Lauf) sind grün
- [ ] 1.3 `.gitignore` (inkl. `.env`, `dist`, `node_modules`) und `README.md`-Grundgerüst (Zweck, lokale Entwicklung); Datei vorhanden und `git status` zeigt keine Build-Artefakte

## 2. Physik- und Geometriefunktionen

- [ ] 2.1 `src/lib/particleInBox.ts` mit Konstanten und `energyFactor`, `nodeCount`, `levelY`, `wavePoints`, `subscript`, `wavefunctionLabel`, `energyLabel` (D4) implementieren; `RangeError` für ungültiges `n`
- [ ] 2.2 `particleInBox.test.ts`: `levelY(1..5)` = 482.8/431.2/345.2/224.8/70.0, `wavePoints` mit 121 Punkten, Endpunkte auf der Grundlinie, Extremum n = 1 bei x = 250, Knotenzahl n − 1, `subscript(12)`, Formel n = 1 ohne Vorfaktor, `RangeError` für 0/−1/1.5; `npm test` grün

## 3. Inhalte und Styles

- [ ] 3.1 `src/content/profile.ts` und `career.ts` mit Typen und den fünf Stationen wortgleich aus `Box.dc.html`; Platzhalter vorerst stehen lassen; `npm run check` grün
- [ ] 3.2 `src/styles/tokens.css` (D5) und `global.css` (Reset, Millimeterpapier-Hintergrund, Fokusring); Fonts über `@fontsource/space-grotesk` und `@fontsource/ibm-plex-mono` einbinden; im Dev-Server werden beide Fonts von localhost geladen (Netzwerk-Tab)

## 4. Seitenrahmen (site-layout)

- [ ] 4.1 `BaseLayout.astro` mit `lang="de"`, `<title>`, `<meta name="description">`, Viewport; gebautes `dist/index.html` enthält alle drei Angaben
- [ ] 4.2 `SiteHeader.astro` (Formelzeile, einzige `h1`, Untertitel, H1-Größe per `clamp()`) und `SiteFooter.astro` (GitHub, Mail, LinkedIn, rechtsbündig gedämpft „Login“ aus `profile.loginLink`); visuell gegen Artboard bei 1280 px geprüft
- [ ] 4.3 Login-Easter-Egg prüfen: Im gebauten `dist/index.html` zeigt „Login“ auf `https://www.youtube.com/watch?v=dQw4w9WgXcQ` ohne `target`; Klick öffnet das Video im selben Tab; beim Laden der Seite kein Request an YouTube (Netzwerk-Tab)
- [ ] 4.4 `pages/index.astro` (zunächst ohne Insel) und `pages/404.astro` im selben Layout mit Link zur Startseite; `npm run build` erzeugt `index.html` und `404.html`

## 5. Career Explorer (career-explorer)

- [ ] 5.1 `EnergyLevel.tsx` + `EnergyDiagram.tsx`: SVG mit Kasten, Wänden, Achsenbeschriftung, Niveaus aus `particleInBox`; Hit-Flächen 44 px, `aria-hidden`, nicht fokussierbar; SVG mit `role="img"` und `aria-label`
- [ ] 5.2 `LevelPanel.tsx`: gestapelte Panels (D6) mit Zeitraum, `energyLabel`, „n = {n} · {tag}“, `wavefunctionLabel`, Titel, Text; `aria-live="polite"`
- [ ] 5.3 `LevelSelector.tsx`: Button-Gruppe „ZUSTAND WÄHLEN“ mit `aria-pressed`, min. 44 px Höhe, sichtbarer `:focus-visible`-Ring
- [ ] 5.4 `CareerExplorer.tsx` als einziger Zustandsbesitzer (Start n = 1), in `index.astro` mit `client:load` einbinden; Layout wie Artboard (Diagramm `flex: 1 1 460px`, Panel `flex: 1 1 360px`)
- [ ] 5.5 `CareerExplorer.test.tsx`: Startzustand n = 1; Klick auf „n=4 2022–2025“ zeigt „Senior Software Ingenieur“ und „E₄ = 16 E₁ · 3 Knoten“, nur dieser Button gedrückt; Klick auf Hit-Fläche n = 2 wählt Promotion; erneuter Klick behält Auswahl; Tastatur (Enter/Space) wählt; `npm test` grün
- [ ] 5.6 Manuell prüfen: Panelhöhe bleibt bei Wechsel n = 1 → n = 5 gleich; bei deaktiviertem JS sind Diagramm, Panel n = 1 und Footer sichtbar; bei 360 px kein horizontales Scrollen

## 6. Container und Caddy (site-hosting)

- [ ] 6.1 `Dockerfile` (Multi-Stage, gepinnte Versionen), `.dockerignore`, `Caddyfile` (D9), `compose.yaml`, `.env.example`; `docker compose config` ist gültig und `docker build .` läuft durch
- [ ] 6.2 Astro so konfigurieren, dass keine Inline-Skripte/-Styles entstehen (oder CSP-Hashes nutzen); lokal mit `SITE_DOMAIN=localhost` starten und prüfen: Niveau-Auswahl funktioniert, Konsole ohne CSP-Verletzung
- [ ] 6.3 Lokal per `curl -kI` prüfen: Security-Header gesetzt, kein `Server`-Header, `/_astro/*` mit `immutable`-Cache, gzip-Antwort, `/irgendwas` liefert 404-Seite mit Status 404
- [ ] 6.4 `npm run check:placeholders` (D12): Skript durchsucht `dist/` nach Platzhaltern, gibt Funde mit Datei aus und endet mit Exit-Code ≠ 0; Vitest-Test mit Fixture-Verzeichnis deckt „Platzhalter gefunden“ und „keine Platzhalter“ ab; gegen den aktuellen Build schlägt es mit den drei Platzhaltern fehl
- [ ] 6.5 README um Deployment ergänzen (DNS, Firewall, `.env`, Platzhalter ersetzen, `npm run check:placeholders`, `docker compose up -d --build`, Update, Rollback) und auflisten, welche Platzhalter wo stehen; Befehle im README entsprechen den getesteten

## 7. CI

- [ ] 7.1 GitHub-Actions-Workflow: `npm ci`, `lint`, `check`, `test`, `build`, `docker build .` auf Push/PR gegen `main`, ohne Platzhalter-Prüfung; Workflow ist nach dem ersten Push trotz Platzhaltern grün

## 8. Integration

- [ ] 8.1 Lighthouse (mobil) auf `npm run preview`: Performance, Accessibility, Best Practices, SEO jeweils ≥ 95, keine Kontrastfehler, keine Drittanbieter-Requests

## Workflow follow-up

- Betreiber: Platzhalter, Domain, Favicon/OG-Bild und Lizenz einpflegen; `npm run check:placeholders` ist grün.
- Betreiber: Deployment auf dem VPS nach README; Szenarien aus `specs/site-hosting` gegen die echte Domain prüfen (HTTPS, HTTP- und www-Weiterleitung, Header, Zertifikat übersteht `docker compose up -d --build`).
- Reviewer-Durchlauf vor dem ersten PR.
- Change nach Go-live archivieren (`openspec archive add-particle-in-a-box-site`) und die entstandenen Hauptspecs prüfen.
