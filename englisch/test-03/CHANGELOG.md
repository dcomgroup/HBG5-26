# Changelog

## v1.0.0 · 2026-12-02
- Erstveröffentlichung: Theme 2: At school, Seiten 214–215; 63 Einträge, 126 getrennte Übersetzungskarten, acht Karten pro Runde.
- Profilzugriff über die persönliche URL `?p=<profilkennung>`; eigener App-Namensraum `englisch-test-03`.
- Bestehende Supabase-Eventtabelle und RPCs, Offline-Outbox und erneuter Abgleich bei Verbindung. Keine Schemaänderung und keine Übernahme aus der getrennten UX-Vorschau.
- Vokabeltest 02, Englisch-Übersicht und Prüfungsübersicht bleiben erhalten.
- Supabase-Auswirkung: ja, Nutzung der bestehenden generischen Event-RPCs; keine Migration und keine Schemaänderung.
- Verifikation: JavaScript-Syntax; lokale Browserharness für Aufdecken, Bewertung, lokale Speicherung und Cloud-Roundtrip; transaktionaler Datenbankcheck für UUID-Deduplizierung und App-Isolation bestanden. Live-Browser-/Zwei-Geräte-Abnahme nicht ausgeführt.
