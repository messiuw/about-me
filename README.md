# about-me

Persönliche Website mit dem Werdegang als Startseite und einer Publikationsseite (`/publikationen`): Der Werdegang wird als fünf Energieniveaus eines Teilchens im Kasten dargestellt. Die Seite ist statisch mit Astro gebaut und enthält eine interaktive React-Insel für Diagramm, Infopanel und Niveau-Auswahl.

## Voraussetzungen

- Node.js in der Version aus `.nvmrc`
- Empfohlen: [nvm](https://github.com/nvm-sh/nvm)

```bash
nvm use
```

## Lokale Entwicklung

```bash
npm ci
npm run dev
```

Der Dev-Server läuft anschließend unter `http://localhost:4321`.

## Lokaler Container

Baut das Image lokal und startet Caddy mit der gebauten Seite. Der Befehl belegt die Ports 80, 443/tcp und 443/udp.

```bash
IMAGE_TAG=dev SITE_DOMAIN=localhost ACME_EMAIL=dev@example.com docker compose -f compose.yaml -f compose.dev.yaml up --build
```

- Ohne `IMAGE_TAG` bricht Compose bewusst ab, weil `compose.yaml` die Variable vor dem Zusammenführen der Dateien als Pflicht auswertet.
- Bei `localhost` stellt Caddy ein Zertifikat seiner internen CA aus, Browser warnen deshalb.
- Aufruf unter `https://localhost`.

## npm-Skripte

| Skript                 | Zweck                              |
| ---------------------- | ---------------------------------- |
| `npm run dev`          | Dev-Server starten                 |
| `npm run build`        | Statische Seite nach `dist/` bauen |
| `npm run preview`      | Gebaute Seite lokal ansehen        |
| `npm run check`        | Typprüfung mit `astro check`       |
| `npm run lint`         | ESLint ausführen                   |
| `npm run format`       | Dateien mit Prettier formatieren   |
| `npm run format:check` | Formatierung prüfen                |
| `npm test`             | Tests mit Vitest ausführen         |

## Platzhalter

Diese Inhalte sind vor dem ersten Release durch echte Werte zu ersetzen. Es gibt dafür keine automatische Prüfung.

| Platzhalter                | Ort                                                            |
| -------------------------- | -------------------------------------------------------------- |
| `[GITHUB-URL]`             | `src/content/profile.ts` (Footer-Link „GitHub“)                |
| `[MAIL-ADRESSE]`           | `src/content/profile.ts` (Footer-Link `mailto:[MAIL-ADRESSE]`) |
| `[Titel der Dissertation]` | `src/content/career.ts` (Station Promotion)                    |

Selbstprüfung, es darf keine Ausgabe erscheinen:

```bash
grep -rn '\[GITHUB-URL\]\|\[MAIL-ADRESSE\]\|\[Titel der Dissertation\]' src/
```

## Release

Ein Release entsteht durch einen Versions-Tag `vX.Y.Z`. Konvention: Der Tag zeigt auf `main`, der Workflow erzwingt das nicht. Vorher die Platzhalter ersetzen und die Änderungen nach `main` bringen.

```bash
git tag v1.0.0
git push origin v1.0.0
```

Der Release-Workflow führt zuerst die Checks aus und baut dann das Image. Er pusht `X.Y.Z`, `X.Y` und `latest` nach `ghcr.io/messiuw/about-me`.

- Der erste Release legt das Paket privat an und verknüpft es mit dem Repository.
- „Manage Actions access“ (bzw. „Connect repository“) in den Paketeinstellungen auf GitHub ist nur nötig, wenn das Paket bereits unverknüpft existiert, etwa durch einen manuellen Push.
- Ein fehlerhaftes Release nicht überschreiben, sondern eine neue Patch-Version taggen.
- Wird ein Patch einer älteren Linie getaggt, zeigt `latest` auf diese ältere Version. Der VPS setzt deshalb ein festes `IMAGE_TAG` und nutzt nicht `latest`.

## Deployment auf dem VPS

Das Caddyfile steckt im Image. Auf den VPS gehören nur `compose.yaml` und `.env`.

Voraussetzung am VPS: Docker mit Compose-Plugin (`docker compose`). Das Repository ist privat, eine Raw-URL ohne Anmeldung funktioniert daher nicht. `compose.yaml` und `.env.example` werden vom lokalen Checkout kopiert:

```bash
ssh <user>@<vps> mkdir -p ~/about-me
scp compose.yaml .env.example <user>@<vps>:~/about-me/
```

Die folgenden Schritte laufen am VPS im Verzeichnis `~/about-me`.

1. DNS: A- und AAAA-Einträge für `<deine-domain>` und `www.<deine-domain>` auf den VPS setzen.
2. Firewall: 22/tcp (SSH) offen lassen, zusätzlich 80/tcp, 443/tcp und 443/udp freigeben.
3. Auf GitHub ein Personal Access Token (classic) mit ausschließlich dem Scope `read:packages` erstellen.
4. Am VPS bei GHCR anmelden. Das Token nicht im Klartext in die Shell schreiben, sondern verdeckt einlesen und per Stdin übergeben:

   ```bash
   read -s CR_PAT
   echo "$CR_PAT" | docker login ghcr.io -u <github-user> --password-stdin
   unset CR_PAT
   ```

   Alternativ interaktiv mit `docker login ghcr.io -u <github-user>` und das Token als Passwort eingeben. Ohne Credential-Helper legt Docker das Token nur base64-kodiert in `~/.docker/config.json` ab.

5. `.env` aus `.env.example` anlegen und `SITE_DOMAIN`, `ACME_EMAIL` und `IMAGE_TAG` (Version ohne `v`, z. B. `1.0.0`) setzen.
6. Starten:

   ```bash
   docker compose pull && docker compose up -d
   ```

Caddy holt die Zertifikate beim Start selbst, für die Domain und für `www`. Der DNS muss vorher auf den VPS zeigen, sonst gibt es Fehlversuche und möglicherweise Let's-Encrypt-Rate-Limits.

Die Zertifikate liegen in den Volumes `caddy_data` und `caddy_config`. Compose präfixt sie mit dem Projektnamen (Verzeichnisname), z. B. `about-me_caddy_data`. Deshalb nicht `docker compose down -v` verwenden und das Verzeichnis nicht umbenennen, sonst entstehen neue Zertifikate.

## Update und Rollback

Update: `IMAGE_TAG` in `.env` auf die neue Version setzen, dann

```bash
docker compose pull && docker compose up -d
```

Rollback: `IMAGE_TAG` in `.env` auf die vorherige Version setzen und denselben Befehl ausführen.

## PAT-Erneuerung

Läuft das Token ab, ein neues mit `read:packages` erzeugen und die Anmeldung wiederholen:

```bash
read -s CR_PAT
echo "$CR_PAT" | docker login ghcr.io -u <github-user> --password-stdin
unset CR_PAT
```

Bestehende Container laufen weiter, nur neue Pulls schlagen bis dahin fehl.

## Sicherheit

Die Content-Security-Policy ist aufgeteilt: Ressourcen-Direktiven stehen als `<meta>` in den HTML-Seiten (Astro, mit Hashes für Inline-Code), `frame-ancestors`, `base-uri` und `form-action` im Caddy-Header. Anfragen für fremde Hosts weist Caddy per `abort` ab.

## Lizenz

Der Code steht unter der [MIT-Lizenz](LICENSE). Ausgenommen sind die persönlichen Inhalte in `src/content/` (Name, Kontaktdaten, Werdegang, Publikationen) und das visuelle Design der Seite; daran behält der Urheber alle Rechte.
