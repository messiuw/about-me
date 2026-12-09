# Projektanweisungen

## OpenSpec-Umsetzung: Implementieren mit Sonnet, Review mit Opus

Beim Umsetzen einer OpenSpec-Change (`openspec-apply-change` oder „setze Task X um“) implementiert der Hauptagent nicht selbst, sondern orchestriert pro Task aus `tasks.md`:

1. **Implementieren:** Globalen Subagenten `implementer` (Sonnet) mit Change-Name, Task-Nummer und Task-Text aufrufen. Er committet seine Änderungen selbst, hakt den Task aber nicht ab.
2. **Review:** Danach globalen Subagenten `reviewer` (Opus) mit denselben Angaben und dem Bericht des Implementierers (inkl. Commit-Hashes) aufrufen.
3. **Bei `CHANGES_REQUESTED`:** Befunde an `implementer` zurückgeben, danach erneut reviewen. Nach drei erfolglosen Runden anhalten und den Stand dem User berichten.
4. **Bei `APPROVED`:** Checkbox des Tasks in `tasks.md` abhaken und committen (Conventional Commit, Task-Nummer in der Message), `minor`-Hinweise kurz an den User weitergeben, dann nächster Task.

Prüfungen für Implementer und Reviewer, soweit vorhanden: `npm run lint`, `npm run check`, `npm test`.

Tasks strikt nacheinander abarbeiten, nie mehrere gleichzeitig. Meldet ein Subagent Unklarheiten oder Widersprüche zu Spec/Design, anhalten und den User fragen.
