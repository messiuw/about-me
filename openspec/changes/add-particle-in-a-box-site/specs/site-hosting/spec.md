# Spec Delta

## Purpose

Beschreibt, wie die Website als Container auf einem VPS betrieben wird und welche Zusagen sie über HTTPS, Weiterleitungen, Sicherheit und Caching gegenüber Besuchern macht.

## ADDED Requirements

### Requirement: Ein Container für den Betrieb
Die Website SHALL als ein einzelnes Container-Image für `linux/amd64` ausgeliefert werden, das die fertige Seite ohne Build-Werkzeuge und ohne Node-Laufzeit enthält.

#### Scenario: Inhalt des Images
- **WHEN** ein Release-Image gestartet wird
- **THEN** liefert genau ein Container die Website aus, ohne dass im Container Node installiert ist

### Requirement: Versioniertes Release per Git-Tag
Ein Git-Tag der Form `v<MAJOR>.<MINOR>.<PATCH>` SHALL ein Release auslösen, das das Image in das private Paket `ghcr.io/messiuw/about-me` pusht, mit den Tags `<MAJOR>.<MINOR>.<PATCH>`, `<MAJOR>.<MINOR>` und `latest`. Ein Release MUST nur entstehen, wenn alle Prüfungen der CI und die Platzhalter-Prüfung bestehen.

#### Scenario: Erfolgreiches Release
- **WHEN** der Tag `v1.2.3` gepusht wird und alle Prüfungen bestehen
- **THEN** liegen in GHCR die Image-Tags `1.2.3`, `1.2` und `latest`, die auf dasselbe Image zeigen

#### Scenario: Release mit Platzhaltern
- **GIVEN** im Inhalt steht noch `[MAIL-ADRESSE]`
- **WHEN** der Tag `v1.0.0` gepusht wird
- **THEN** bricht das Release ab und es wird kein Image gepusht

#### Scenario: Release mit fehlschlagenden Tests
- **WHEN** ein Versions-Tag gepusht wird und ein Test fehlschlägt
- **THEN** wird kein Image gepusht

#### Scenario: Kein Release ohne Versions-Tag
- **WHEN** auf `main` gepusht, ein PR geöffnet oder ein Tag wie `test` gepusht wird
- **THEN** wird das Image höchstens gebaut, aber nicht nach GHCR gepusht

### Requirement: Betrieb aus GHCR mit fester Version
Der VPS SHALL das Image aus GHCR pullen, ohne Quellcode oder Build-Werkzeuge; die laufende Version MUST über `IMAGE_TAG` fest eingestellt sein. Der Zugriff auf das private Paket MUST mit einem Token erfolgen, das nur Pakete lesen darf.

#### Scenario: Start auf frischem VPS
- **GIVEN** ein VPS mit Docker, `compose.yaml`, ausgefüllter `.env` und `docker login ghcr.io` mit einem Token mit `read:packages`
- **WHEN** `docker compose pull && docker compose up -d` ausgeführt wird
- **THEN** läuft genau ein Container mit der in `IMAGE_TAG` eingestellten Version

#### Scenario: Update
- **WHEN** `IMAGE_TAG` auf eine neuere Version gesetzt und `docker compose pull && docker compose up -d` ausgeführt wird
- **THEN** liefert der Container danach die neue Version aus

#### Scenario: Rollback
- **WHEN** `IMAGE_TAG` auf die vorherige Version zurückgesetzt und `docker compose up -d` ausgeführt wird
- **THEN** liefert der Container wieder die vorherige Version aus

#### Scenario: Ohne Anmeldung
- **GIVEN** auf dem VPS ist keine Anmeldung bei `ghcr.io` hinterlegt
- **WHEN** `docker compose pull` ausgeführt wird
- **THEN** schlägt der Pull mit einem Zugriffsfehler fehl

### Requirement: Konfiguration über Umgebungsvariablen
Domain, ACME-Kontaktadresse und Image-Version MUST über Umgebungsvariablen (`SITE_DOMAIN`, `ACME_EMAIL`, `IMAGE_TAG`) gesetzt werden; das Repository MUST NOT konkrete Betreiberwerte oder Secrets enthalten.

#### Scenario: Beispielkonfiguration
- **WHEN** das Repository ausgecheckt wird
- **THEN** enthält es eine `.env.example` mit Platzhalterwerten, während `.env` ignoriert wird

### Requirement: HTTPS mit gültigem Zertifikat
Die Website SHALL unter `https://<SITE_DOMAIN>` mit einem automatisch bezogenen und erneuerten, öffentlich vertrauenswürdigen Zertifikat erreichbar sein.

#### Scenario: Erster Aufruf
- **GIVEN** DNS für die Domain zeigt auf den VPS und Ports 80 und 443 sind offen
- **WHEN** `https://<SITE_DOMAIN>` aufgerufen wird
- **THEN** wird die Seite mit gültigem Zertifikat ausgeliefert

#### Scenario: Neustart des Containers
- **WHEN** der Container neu erstellt wird
- **THEN** bleibt das bestehende Zertifikat erhalten und es wird kein neues angefordert

### Requirement: Kanonische Adresse
Aufrufe über HTTP oder über `www.<SITE_DOMAIN>` MUST dauerhaft auf `https://<SITE_DOMAIN>` mit gleichem Pfad umgeleitet werden.

#### Scenario: HTTP-Aufruf
- **WHEN** `http://<SITE_DOMAIN>/` aufgerufen wird
- **THEN** antwortet der Server mit einer permanenten Weiterleitung auf `https://<SITE_DOMAIN>/`

#### Scenario: www-Aufruf
- **WHEN** `https://www.<SITE_DOMAIN>/404-test` aufgerufen wird
- **THEN** antwortet der Server mit einer permanenten Weiterleitung auf `https://<SITE_DOMAIN>/404-test`

### Requirement: Security-Header
Jede Antwort MUST HSTS, `X-Content-Type-Options: nosniff`, eine Referrer-Policy, eine Permissions-Policy und eine Content-Security-Policy mit `frame-ancestors 'none'` setzen. HTML-Seiten MUST zusätzlich per `<meta http-equiv="content-security-policy">` eine Policy enthalten, die Skripte, Styles, Fonts und Bilder auf die eigene Herkunft beschränkt; Inline-Code ist nur per Hash erlaubt, `'unsafe-inline'` MUST NOT verwendet werden. Der `Server`-Header MUST NOT gesendet werden.

#### Scenario: Header-Prüfung
- **WHEN** `curl -I https://<SITE_DOMAIN>/` ausgeführt wird
- **THEN** sind `Strict-Transport-Security`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` und `Content-Security-Policy` mit `frame-ancestors 'none'` gesetzt und es gibt keinen `Server`-Header

#### Scenario: Ressourcen-Policy im HTML
- **WHEN** `dist/index.html` gebaut ist
- **THEN** enthält es ein `<meta http-equiv="content-security-policy">` mit `default-src 'self'`, `script-src 'self'` und `style-src 'self'` samt `sha256-`-Hashes aller Inline-Skripte und -Styles und ohne `'unsafe-inline'`

#### Scenario: Keine CSP-Verletzung
- **WHEN** die Seite im Browser geladen und ein Niveau gewählt wird
- **THEN** meldet die Konsole keine Content-Security-Policy-Verletzung und die Auswahl funktioniert

### Requirement: Kompression und Caching
Antworten SHALL komprimiert ausgeliefert werden; Assets mit Inhalts-Hash im Dateinamen MUST ein Jahr lang als unveränderlich cachebar sein, HTML MUST NOT langfristig gecacht werden.

#### Scenario: Gehashtes Asset
- **WHEN** ein Asset unter `/_astro/` abgerufen wird
- **THEN** trägt die Antwort `Cache-Control: public, max-age=31536000, immutable`

#### Scenario: HTML nach Update
- **WHEN** nach einem Update die Startseite neu geladen wird
- **THEN** sieht der Besucher den neuen Stand ohne Cache-Leerung

#### Scenario: Komprimierung
- **WHEN** die Startseite mit `Accept-Encoding: gzip` abgerufen wird
- **THEN** ist die Antwort komprimiert
