# career-explorer Specification

## Purpose
Stellt den beruflichen Werdegang als Teilchen im Kasten dar: fünf Energieniveaus entsprechen fünf Stationen, deren Details der Besucher auswählt.

## Requirements

### Requirement: Fünf Stationen als Energieniveaus
Die Seite SHALL genau fünf Stationen als Energieniveaus n = 1 bis 5 zeigen, in dieser Reihenfolge: Studium, Promotion, 2017–2022, 2022–2025, seit 2025.

#### Scenario: Niveaus im Diagramm
- **WHEN** die Seite geladen ist
- **THEN** zeigt das Diagramm einen Kasten mit fünf Niveaus, beschriftet „n=1 · E₁ = 1E₁“ bis „n=5 · E₅ = 25E₁“

#### Scenario: Auswahlbuttons
- **WHEN** die Seite geladen ist
- **THEN** stehen unter „ZUSTAND WÄHLEN“ fünf Buttons „n=1 Studium“, „n=2 Promotion“, „n=3 2017–2022“, „n=4 2022–2025“, „n=5 seit 2025“

### Requirement: Physikalisch korrekte Darstellung
Die Höhe jedes Niveaus über dem Kastenboden MUST proportional zu n² sein, und jede Wellenfunktion MUST die Form sin(nπx/L) mit n − 1 Knoten im Inneren des Kastens haben.

#### Scenario: Energieabstände
- **WHEN** die Niveaus n = 1 und n = 2 verglichen werden
- **THEN** liegt n = 2 viermal so hoch über dem Boden wie n = 1

#### Scenario: Knoten der Wellenfunktion
- **WHEN** die Wellenfunktion für n = 3 betrachtet wird
- **THEN** berührt sie die Grundlinie an beiden Wänden und schneidet sie im Inneren genau zweimal

### Requirement: Startzustand
Beim Laden SHALL n = 1 (Studium) gewählt sein.

#### Scenario: Erster Aufruf
- **WHEN** die Seite geladen wird
- **THEN** ist „n=1 Studium“ als gedrückt markiert und das Infopanel zeigt „Chemie an der Goethe-Universität Frankfurt“

#### Scenario: Ohne JavaScript
- **GIVEN** JavaScript ist im Browser deaktiviert
- **WHEN** die Seite geladen wird
- **THEN** sind Diagramm, Infopanel für n = 1 und Footer vollständig sichtbar

### Requirement: Niveau auswählen
Der Besucher SHALL ein Niveau sowohl über den zugehörigen Button als auch per Klick oder Tipp auf das Niveau im Diagramm auswählen können. Es ist immer genau ein Niveau gewählt.

#### Scenario: Auswahl per Button
- **WHEN** der Besucher „n=4 2022–2025“ anklickt
- **THEN** ist dieser Button gedrückt, alle anderen nicht, und das Infopanel zeigt Station 4

#### Scenario: Auswahl im Diagramm
- **WHEN** der Besucher im Diagramm auf das Niveau n = 2 klickt
- **THEN** ist n = 2 (Promotion) gewählt

#### Scenario: Erneuter Klick
- **GIVEN** n = 3 ist gewählt
- **WHEN** der Besucher erneut n = 3 anklickt
- **THEN** bleibt n = 3 gewählt

### Requirement: Hervorhebung des gewählten Niveaus
Das gewählte Niveau MUST im Diagramm und in der Auswahl in der Akzentfarbe hervorgehoben sein; alle anderen Niveaus erscheinen gedämpft.

#### Scenario: Hervorhebung nach Wechsel
- **WHEN** n = 5 gewählt wird
- **THEN** sind Grundlinie, Wellenfunktion (dickerer Strich) und Beschriftung von n = 5 in Akzentfarbe, der Button n = 5 ist gefüllt, n = 1 bis 4 sind gedämpft

### Requirement: Infopanel
Das Infopanel SHALL für das gewählte Niveau Zeitraum, Energie- und Knotenangabe, „n = {n} · {Kürzel}“, die Wellenfunktion als Formel, Titel und Beschreibungstext der Station zeigen.

#### Scenario: Inhalt für n = 4
- **WHEN** n = 4 gewählt ist
- **THEN** zeigt das Panel „2022 – 2025“, „E₄ = 16 E₁ · 3 Knoten“, „n = 4 · 2022–2025“, „ψ₄(x) = √(2/L) · sin(4πx/L)“, „Senior Software Ingenieur“ und den zugehörigen Text

#### Scenario: Formel für n = 1
- **WHEN** n = 1 gewählt ist
- **THEN** lautet die Formel „ψ₁(x) = √(2/L) · sin(πx/L)“ ohne Vorfaktor vor π

### Requirement: Stabile Panelhöhe
Ein Wechsel des Niveaus MUST NOT die Höhe des Infopanels verändern.

#### Scenario: Wechsel zwischen kurzem und langem Text
- **WHEN** von n = 1 auf n = 5 gewechselt wird
- **THEN** bleibt die Höhe der Panelkarte gleich und der Inhalt darunter verschiebt sich nicht

### Requirement: Tastaturbedienung
Jedes Niveau MUST per Tastatur auswählbar sein, mit genau einem Tab-Stopp pro Niveau und sichtbarem Fokus.

#### Scenario: Auswahl per Tastatur
- **WHEN** der Besucher per Tab auf „n=3 2017–2022“ fokussiert und Enter oder Leertaste drückt
- **THEN** ist n = 3 gewählt und der Fokusrahmen ist sichtbar

#### Scenario: Keine doppelten Tab-Stopps
- **WHEN** der Besucher durch die Seite tabbt
- **THEN** erreicht er die Niveaus nur über die fünf Buttons, nicht zusätzlich über das Diagramm

### Requirement: Screenreader-Unterstützung
Auswahlzustand und Panelwechsel MUST für Screenreader wahrnehmbar sein, und das Diagramm MUST eine Textalternative haben.

#### Scenario: Wechsel wird angesagt
- **WHEN** ein anderes Niveau gewählt wird
- **THEN** kündigt ein Screenreader den neuen Panelinhalt höflich an (`aria-live="polite"`) und der gewählte Button meldet sich als gedrückt

#### Scenario: Textalternative
- **WHEN** ein Screenreader das Diagramm erreicht
- **THEN** liest er „Energieniveaus und Wellenfunktionen eines Teilchens im Kasten, n = 1 bis 5“

### Requirement: Klickflächen
Die Buttons der Niveau-Auswahl MUST mindestens 44 px hoch sein und sind die verlässliche Touch-Bedienung. Die Klickflächen der Diagramm-Niveaus SHALL 44 Einheiten des SVG-Koordinatensystems hoch sein und skalieren mit dem Diagramm; auf schmalen Bildschirmen dürfen sie daher kleiner als 44 px sein.

#### Scenario: Touch-Bedienung
- **WHEN** die Seite auf einem Smartphone geöffnet ist
- **THEN** sind die Buttons der Niveau-Auswahl jeweils mindestens 44 px hoch antippbar

#### Scenario: Diagramm-Niveaus auf schmalem Bildschirm
- **WHEN** das Diagramm auf einem 360 px breiten Bildschirm verkleinert dargestellt wird
- **THEN** wählt ein Tippen auf ein Diagramm-Niveau weiterhin dieses Niveau, auch wenn seine Klickfläche kleiner als 44 px ist
