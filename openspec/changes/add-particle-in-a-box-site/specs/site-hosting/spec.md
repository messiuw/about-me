# Spec Delta

## Purpose

Beschreibt, wie die Website als Container auf einem VPS betrieben wird und welche Zusagen sie über HTTPS, Weiterleitungen, Sicherheit und Caching gegenüber Besuchern macht.

## ADDED Requirements

### Requirement: Ein Container für den Betrieb
Die Website SHALL als ein einzelnes Container-Image ausgeliefert werden, das die fertige Seite ohne Build-Werkzeuge und ohne Node-Laufzeit enthält, und per `docker compose up -d --build` auf einem VPS startbar sein.

#### Scenario: Start auf frischem VPS
- **GIVEN** ein VPS mit Docker, geklontem Repository und ausgefüllter `.env`
- **WHEN** `docker compose up -d --build` ausgeführt wird
- **THEN** läuft genau ein Container, der die Website ausliefert

#### Scenario: Update
- **WHEN** `git pull && docker compose up -d --build` ausgeführt wird
- **THEN** liefert der Container danach den neuen Stand aus

### Requirement: Konfiguration über Umgebungsvariablen
Domain und ACME-Kontaktadresse MUST über Umgebungsvariablen (`SITE_DOMAIN`, `ACME_EMAIL`) gesetzt werden; das Repository MUST NOT konkrete Betreiberwerte oder Secrets enthalten.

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
Jede Antwort MUST HSTS, `X-Content-Type-Options: nosniff`, eine Referrer-Policy, eine Permissions-Policy und eine Content-Security-Policy setzen, die nur Ressourcen der eigenen Herkunft erlaubt und Einbettung in fremde Seiten verbietet. Der `Server`-Header MUST NOT gesendet werden.

#### Scenario: Header-Prüfung
- **WHEN** `curl -I https://<SITE_DOMAIN>/` ausgeführt wird
- **THEN** sind `Strict-Transport-Security`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` und `Content-Security-Policy` mit `frame-ancestors 'none'` gesetzt und es gibt keinen `Server`-Header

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
