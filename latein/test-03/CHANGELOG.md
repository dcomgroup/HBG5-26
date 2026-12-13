## v1.1.0 (2026-12-13) – Produktionsfreigabe vorbereitet
- URL-only Cloud-Synchronisierung über bestehende RPCs; Test-03-Fortschritt und Prüfungsfeedback separat, Latein-Übersetzungshistorie gemeinsam.
- Lokale Vorschau vor Migration gesichert, idempotente Offline-Warteschlange; keine Schemaänderung. Neue Tagesantworten werden per eindeutiger ID zusammengeführt. Bei historischen Vorschau-Zählständen aus mehreren Geräten wird der größere Zählstand erhalten.
- Freigabe am 13.12.2026; Browserprüfung vor Veröffentlichung erforderlich. Originalfotos nicht erneut verfügbar, Archiv als freigegebene Stoffbasis.

# Changelog

## v1.0.0 (2026-12-13) – lokale UX-Vorschau
- Lektion 4: 32 Archiv-Einträge; zwei optionale Wiederholungswörter (ergänzte Buchformen noch abgleichen).
- Karten für beide Übersetzungsrichtungen und Buchformen, acht Aufgaben pro Runde, adaptive Wiederholung, Tagesfortschritt und vier Auszeichnungen.
- Lokale profilgetrennte Vorschau; gemeinsame bestehende Historie für unveränderte Übersetzungen von magister und incipere nur lesend übernehmen. Keine Überschreibung produktiver Lernstände. Spätere Migration nach Freigabe prüfen.
- Bestehenden zentralen Fehlertracker eingebunden; keine Schemaänderung. Browser-Ende-zu-Ende-Abnahme und Originalfoto-Abgleich noch offen.
- Prüfungsfeedback zunächst lokal, historische Daten unbekannt. Supabase-Auswirkung: bestehende Fehlermeldetabelle wird genutzt, keine Änderungen an Schema oder Cloud-Lernständen.
