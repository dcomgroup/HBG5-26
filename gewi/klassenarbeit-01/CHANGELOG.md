## v0.3.0 (2026-12-08)
- Zentraler aufgabenbezogener Bugtracker; URL-Profil-Supabase-Sync mit lokaler Altstandssicherung und Offline-Outbox (Entwicklungsbranch, Abnahme ausstehend).

# Changelog

## v0.2.1 (2026-12-07)
- Alle neun vom Nutzer bereitgestellten Originalbilder automatisch über assets.json laden; kein manueller Upload im Trainer nötig. Fallback für Offline-Geräte bleibt erhalten.
- Bildpaket entspricht bytegenau den neun freigegebenen Originaldateien; bestehende Lernstände und Aufgaben-IDs bleiben unverändert.
- Supabase-Auswirkung: keine.

## v0.2.0 (2026-12-07)
- 121 Aufgaben in sechs Modulen, davon 66 mit Bildbezug. Auswahlfragen, Buchstaben-Zuordnung, Sortieren, freie Antworten mit Musterlösung.
- Originalausschnitte über separates Bildpaket (assets.json oder einmaliger lokaler Import); Markierungen werden ohne Neuzeichnung der Geografie eingeblendet. Direkter Binär-Upload nicht verfügbar.
- Lernfortschritt getrennt nach URL-Profil, Berlin-Tagesreset, adaptive Auswahl und vier dauerhafte Auszeichnungen. Lokales freiwilliges Prüfungsfeedback nach dem Termin.
- Tests: JS-Syntax, eindeutige Aufgaben-IDs, erste und spätere Lernrunden, Tageswechsel, Fehler, Badge-Schwellen in isolierter Lernlogik bestanden. Browser-/Mobilabnahme und Deployment-Verifikation noch offen.
- Supabase-Auswirkung: keine; bis UX-Abnahme ausschließlich lokale Speicherung.

## v0.1.0 (2026-12-04)
- Platzhalter für die Klassenarbeit am 09.12.2026; Lernmaterial folgt.
- Supabase-Auswirkung: keine. Keine Lernstandspeicherung.
