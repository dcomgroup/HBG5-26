# Flussstadt

## v0.3.1 | 2026-12-08
- Kosten eindeutig als Budgetverbrauch gekennzeichnet; keine vorweggenommene Bewertung.
- Auswirkungen, Modelländerungen und Begründungsfeedback erst nach der Antwort sichtbar.
- Planoptionen in wechselnder Reihenfolge; plausiblere Antwortalternativen für alle 16 Kompetenzen.
- Bestehende Aufgabenkennungen, Antwortindizes und Lernstände bleiben erhalten.
- Supabase-Auswirkung: keine Änderung von Schema, Profilen, Speicherung oder Synchronisierung; Fehlerkontext bildet die angezeigte Reihenfolge ab.

## v0.3.0 | 2026-12-08
- Öffentliches Fun-Modul als lokale Vorschau, getrennt vom Gewi-Klassenarbeitstrainer.
- Lokale Profile und Cloud-URL-Profile lokal getrennt; Rücklink zur Übersicht.
- Zentraler Fehler-melden-Adapter mit Aufgaben-, Antwort- und Modellkontext.
- Chromium-UI-Test mit simulierter Browserspeicherung: KI-Campus, Elbstadt, richtige/falsche Begründungen, Wiederholung, Fortsetzen, Profiltrennung und Tagesreset bestanden. Echte Browsernavigation und zentrale Ende-zu-Ende-Meldung noch nicht abgenommen.
- Supabase-Auswirkung: vorhandener Fehlertracker wird genutzt; kein Schemawechsel, keine Lernstand-Synchronisierung oder Migration. Lokale Dateien haben einen anderen Browser-Origin; keine automatische Übernahme von dortigen Testständen.

## v0.2.0 | 2026-12-08
- KI-Campus mit acht Kompetenzen, Standort, Kühlung, Wasser, Strom, KI-Quellenkritik, Genehmigung und Stresstest.

## v0.1.0 | 2026-12-08
- Drei Stadtplanungsmissionen, Budget, Flusskarte, Tagestraining und Auszeichnungen.
