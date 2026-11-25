# Projektanweisungen

## OpenSpec-Umsetzung: Implementieren mit Sonnet, Review mit Opus

Beim Umsetzen einer OpenSpec-Change (`openspec-apply-change` oder „setze Task X um“) implementiert der Hauptagent nicht selbst, sondern orchestriert pro Task aus `tasks.md`:

1. **Implementieren:** Subagent `openspec-implementer` (Sonnet) mit Change-Name, Task-Nummer und Task-Text aufrufen.
2. **Review:** Danach Subagent `openspec-reviewer` (Opus) mit denselben Angaben und dem Bericht des Implementierers aufrufen.
3. **Bei `CHANGES_REQUESTED`:** Befunde an `openspec-implementer` zurückgeben, danach erneut reviewen. Nach drei erfolglosen Runden anhalten und den Stand dem User berichten.
4. **Bei `APPROVED`:** Checkbox des Tasks in `tasks.md` abhaken, Task committen (Conventional Commit, Task-Nummer in der Message), `minor`-Hinweise kurz an den User weitergeben, dann nächster Task.

Tasks strikt nacheinander abarbeiten, nie mehrere gleichzeitig. Meldet ein Subagent Unklarheiten oder Widersprüche zu Spec/Design, anhalten und den User fragen.
