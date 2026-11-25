# about-me

Persönliche Website als einzelne Seite: Der Werdegang wird als fünf Energieniveaus eines Teilchens im Kasten dargestellt. Die Seite ist statisch mit Astro gebaut und enthält eine interaktive React-Insel für Diagramm, Infopanel und Niveau-Auswahl.

## Voraussetzungen

- Node.js in der Version aus `.nvmrc`
- Empfohlen: [nvm](https://github.com/nvm-sh/nvm)

```sh
nvm use
```

## Lokale Entwicklung

```sh
npm ci
npm run dev
```

Der Dev-Server läuft anschließend unter `http://localhost:4321`.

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
