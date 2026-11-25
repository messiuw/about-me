# Proposal

## Why

Es gibt noch keine persönliche Website. Das Design „Teilchen im Kasten“ (Design-Canvas „About me – Matthias“, Artboard `Box.dc.html`) steht fest und soll als einzige Seite umgesetzt werden: Der Werdegang wird als fünf Energieniveaus eines Teilchens im Kasten dargestellt. Die Seite soll als Docker-Container mit Caddy auf einem VPS laufen und über eine registrierte Domain per HTTPS erreichbar sein.

## What Changes

- Neues Projekt `about-me`: statische Website mit Astro, eine interaktive React-Insel für Diagramm, Infopanel und Niveau-Auswahl.
- Eine einzige Seite (`/`) plus 404-Seite. Die übrigen Varianten des Canvas (ψ-Link, Frag mich, Element) werden nicht umgesetzt.
- Inhalte (Profil, fünf Karrierestationen) liegen typisiert getrennt vom Markup.
- Wellenfunktionen und Energieniveaus werden aus Formeln berechnet statt aus hartkodierten Polylinien übernommen.
- Fonts (Space Grotesk, IBM Plex Mono) werden selbst gehostet; die Seite lädt nichts von Drittanbietern.
- Auslieferung über ein Multi-Stage-Docker-Image (Node-Build → `caddy:2-alpine`), `compose.yaml`, Caddyfile mit automatischem HTTPS, `www`-Weiterleitung und Security-Headern.
- CI mit Lint, Typecheck, Tests, Build und Docker-Build (ohne Push).
- Releases per Git-Tag `v<MAJOR>.<MINOR>.<PATCH>`: Ein eigener Workflow baut das Image für `linux/amd64` und pusht es in das private GHCR-Paket `ghcr.io/messiuw/about-me`. Der VPS pullt eine fest eingestellte Version; er braucht weder Quellcode noch Build-Werkzeuge.
- Noch unbekannte Angaben stehen als Platzhalter im Inhalt und werden vom Betreiber selbst gepflegt; die Platzhalter-Prüfung im Release verhindert, dass ein Image mit Platzhaltern entsteht.
- Der „Login“-Link aus dem Design wird ein Easter-Egg: Er führt auf das offizielle Musikvideo „Never Gonna Give You Up“ auf YouTube (Rickroll). Es gibt keinen echten Login.
- Bewusst weggelassen: die Akzentfarben-Auswahl des Canvas (Akzent ist ein fester Token).

## Capabilities

### New Capabilities
- `career-explorer`: Interaktive Darstellung des Werdegangs als Teilchen im Kasten – Diagramm, Infopanel, Auswahl, Tastatur- und Screenreader-Verhalten.
- `site-layout`: Seitenrahmen – Header, Footer, Responsivität, Fonts, Meta-Daten, 404, keine Drittanbieter-Requests.
- `site-hosting`: Betrieb als Container auf einem VPS – HTTPS, Weiterleitungen, Security-Header, Caching, Konfiguration über Umgebungsvariablen.

### Modified Capabilities
<!-- Keine: neues Projekt. -->

## Impact

- Neues Repository `~/Development/about-me` (bisher nur OpenSpec-Struktur).
- Abhängigkeiten: Astro, `@astrojs/react`, React, `@fontsource/space-grotesk`, `@fontsource/ibm-plex-mono`, Vitest, Testing Library, ESLint, Prettier.
- Infrastruktur: VPS (`linux/amd64`) mit Docker + Compose, DNS-Einträge (`A`/`AAAA` für Domain und `www`), offene Ports 80/tcp, 443/tcp, 443/udp.
- GitHub: privates Container-Paket `ghcr.io/messiuw/about-me`, Release-Workflow mit `packages: write`; auf dem VPS ein Personal Access Token mit nur `read:packages`.
- Pflegt der Betreiber selbst (Umsetzung nutzt Platzhalter bzw. Beispielwerte): GitHub-URL, Mail-Adresse, Dissertationstitel, Domain (`.env`), Favicon/OG-Bild, Lizenz.
- Bewusst nicht enthalten: Impressum und Datenschutzerklärung (Entscheidung des Betreibers).
