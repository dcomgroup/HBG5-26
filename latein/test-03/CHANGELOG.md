## v1.1.1 (2026-12-15)
- Normale Latein-Deutsch-Karten als Standard, Rückseite mit Übersetzung und Buchform. Andere Abfragerichtungen bleiben wählbar. Runde und Karte stehen vor den Einstellungen.
- Tagesziel auf 32 Wörter beim Erstlernen bzw. mindestens 24 verschiedene Wörter bei sicherer Wiederholung ausgelegt. Eine Vokabel kann unabhängig von der Abfragerichtung nur einmal zum Tagesziel beitragen; optionale Wiederholungswörter zählen nicht. Fehler verlangsamen den Fortschritt; erfolgreiche Wiederholung kann verlorene Gewichtung wieder erreichen.
- Berlin-Tageswechsel im offenen Trainer, beim Fokus, beim Reload und beim Cloud-Abgleich; neuer Tagesstand wird sofort gespeichert. Alte zu großzügige Prozentwerte werden anhand vorhandener Gutschriften neu berechnet, bereits verdiente Auszeichnungen und Historie bleiben erhalten. Lokale Altversion vor Umrechnung gesichert.
- Supabase-Auswirkung: ja, nur additive Versionierung der Tagesgutschrift innerhalb bestehender Ereignisse. Alte Ereignisse kompatibel, keine Schemaänderung. Regressionstests für Tageswechsel, Erstlernen, Wiederholung, Fehler, alte Cloud-Ereignisse und Profiltrennung.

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
