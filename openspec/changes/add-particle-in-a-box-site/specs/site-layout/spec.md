# Spec Delta

## Purpose

Legt den Rahmen der Website fest: Header, Footer, Darstellung auf allen Bildschirmgrößen, Fonts, Meta-Daten, Fehlerseite und Datensparsamkeit gegenüber Drittanbietern.

## ADDED Requirements

### Requirement: Einzige Seite
Die Website SHALL genau eine Inhaltsseite unter `/` ausliefern. Weitere Routen außer der Fehlerseite MUST NOT existieren.

#### Scenario: Startseite
- **WHEN** `/` aufgerufen wird
- **THEN** erscheint die Seite „Teilchen im Kasten“

#### Scenario: Unbekannter Pfad
- **WHEN** `/irgendwas` aufgerufen wird
- **THEN** antwortet der Server mit Status 404 und einer Fehlerseite im Layout der Website mit Link zur Startseite

### Requirement: Header
Der Header SHALL die Formelzeile „Ĥψₙ = Eₙψₙ · Eₙ = n²h² / 8mL²“, die Hauptüberschrift „Matthias“ und den Untertitel „Softwareentwickler · Dr. rer. nat. in theoretischer Chemie“ zeigen.

#### Scenario: Überschriftenstruktur
- **WHEN** die Seite geladen ist
- **THEN** gibt es genau eine `h1` mit dem Text „Matthias“

### Requirement: Footer-Links
Der Footer SHALL Links zu GitHub, Mail und LinkedIn sowie einen abgesetzten Link „Login“ enthalten.

#### Scenario: Links vorhanden
- **WHEN** die Seite geladen ist
- **THEN** enthält der Footer genau die Links „GitHub“, „Mail“ (`mailto:`), „LinkedIn“ und „Login“, wobei „Login“ rechtsbündig und gedämpft dargestellt ist

### Requirement: Login-Easter-Egg
Der Link „Login“ SHALL wie ein gewöhnlicher Login-Link aussehen und MUST auf das offizielle Musikvideo „Never Gonna Give You Up“ von Rick Astley auf YouTube führen (`https://www.youtube.com/watch?v=dQw4w9WgXcQ`). Die Seite MUST NOT Audio, Video oder Einbettungen dafür ausliefern.

#### Scenario: Klick auf Login
- **WHEN** der Besucher auf „Login“ klickt
- **THEN** öffnet sich im selben Tab das Musikvideo auf YouTube

#### Scenario: Kein vorzeitiger Request
- **WHEN** die Seite geladen wird, ohne dass „Login“ angeklickt wird
- **THEN** geht kein Request an YouTube oder eine andere fremde Domain

#### Scenario: Ohne JavaScript
- **GIVEN** JavaScript ist im Browser deaktiviert
- **WHEN** der Besucher auf „Login“ klickt
- **THEN** führt der Link trotzdem zum Musikvideo

### Requirement: Platzhalter für fehlende Angaben
Noch unbekannte Angaben (GitHub-URL, Mail-Adresse, Dissertationstitel) SHALL als Platzhalter in eckigen Klammern im Inhalt stehen, z. B. `[MAIL-ADRESSE]`. Eine Prüfung MUST vor dem Deployment verhindern, dass die Seite mit Platzhaltern live geht; Build und CI MUST mit Platzhaltern weiterhin erfolgreich sein.

#### Scenario: Entwicklung mit Platzhaltern
- **GIVEN** im Inhalt steht noch `[Titel der Dissertation]`
- **WHEN** die CI läuft
- **THEN** ist sie grün

#### Scenario: Prüfung vor dem Deployment
- **GIVEN** im Inhalt steht noch `[MAIL-ADRESSE]`
- **WHEN** die Platzhalter-Prüfung ausgeführt wird
- **THEN** schlägt sie fehl und nennt den gefundenen Platzhalter

#### Scenario: Alle Angaben ersetzt
- **GIVEN** alle Platzhalter sind durch echte Werte ersetzt
- **WHEN** die Platzhalter-Prüfung ausgeführt wird
- **THEN** ist sie erfolgreich

### Requirement: Responsive Darstellung
Die Seite MUST von 360 px bis mindestens 1440 px Breite ohne horizontales Scrollen bedienbar sein.

#### Scenario: Desktop
- **WHEN** die Seite bei 1280 px Breite angezeigt wird
- **THEN** stehen Diagramm und Infopanel nebeneinander, wie im Design

#### Scenario: Smartphone
- **WHEN** die Seite bei 360 px Breite angezeigt wird
- **THEN** steht das Infopanel unter dem Diagramm, die Überschrift ist verkleinert und es gibt keinen horizontalen Scrollbalken

### Requirement: Keine Drittanbieter-Requests
Die Seite MUST alle Ressourcen, einschließlich Fonts, von der eigenen Domain laden.

#### Scenario: Netzwerkanalyse
- **WHEN** die Seite in einem Browser mit leerem Cache geladen wird
- **THEN** gehen alle Requests an die eigene Domain

### Requirement: Sprache und Meta-Daten
Das Dokument SHALL als deutschsprachig ausgezeichnet sein und einen Seitentitel sowie eine Meta-Description haben.

#### Scenario: Head-Angaben
- **WHEN** das HTML der Startseite gelesen wird
- **THEN** hat `<html>` das Attribut `lang="de"`, und `<title>` sowie `<meta name="description">` sind gesetzt

### Requirement: Lesbarer Kontrast
Text MUST das Kontrastverhältnis nach WCAG 2.1 AA erfüllen (4,5:1, große Schrift 3:1).

#### Scenario: Automatische Prüfung
- **WHEN** ein Accessibility-Audit (z. B. Lighthouse oder axe) auf der Seite läuft
- **THEN** meldet es keine Kontrastfehler
