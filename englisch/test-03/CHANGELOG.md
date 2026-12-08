## v1.3.0 (2026-12-08)
- Zentraler aufgabenbezogener Bugtracker mit optionalem Kommentar und Antwortkontext; bestehende Lernspeicherung unverändert.

# Changelog

## v1.2.0 · 2026-12-05
- Theme 2: At school um Seite 216 ergänzt: 46 neue Vokabeleinträge; vorhandene Einträge mit zusätzlichen Bedeutungen erweitert. Insgesamt 109 Einträge und 218 Übersetzungskarten.
- Seitenangabe aktualisiert; der frühere Prüfungstermin wurde aus der App-Überschrift entfernt.
- Bestehende Kartennummern, Lernstände und Profilzuordnung bleiben erhalten; neue Einträge wurden angehängt. Supabase-Auswirkung: vorhandene Event-RPCs speichern neue Karten-IDs, keine Schemaänderung oder Migration.
- Verifikation: JavaScript-Syntax und Karten-ID-/Vokabeleintragsprüfung; keine Datenbankänderung.

## v1.1.0 · 2026-12-03
- Der Tagesfortschritt startet jeden Tag in der Zeitzone Europe/Berlin bei 0; der Langzeit-Lernstand und Auszeichnungen bleiben erhalten.
- Richtig erinnerte, bereits gelernte Karten bringen bei Wiederholungen schneller Fortschritt. Pro Karte zählt pro Tag höchstens ein richtiger Abruf; Fehler bremsen den weiteren Tagesfortschritt.
- Dauerhafte Auszeichnungen: erste Trainingsrunde, erster 100-%-Tag, 100 % an drei Tagen und erneute 100 % nach mindestens sieben Tagen.
- Bestehende Eventdaten und die getrennten Profile bleiben erhalten. Tagesfortschritt und Rundenabschluss nutzen die bestehenden generischen Supabase-Events; keine Schemaänderung.
- Verifikation: JavaScript-Syntax; deterministische Logikprüfung für täglichen Reset, schnellere Wiederholung, Begrenzung auf einen Fortschrittsbeitrag je Karte/Tag, Auszeichnungen und profilgetrennte Speicherung.

## v1.0.0 · 2026-12-02
- Erstveröffentlichung: Theme 2: At school, Seiten 214–215; 63 Einträge, 126 getrennte Übersetzungskarten, acht Karten pro Runde.
- Profilzugriff über die persönliche URL `?p=<profilkennung>`; eigener App-Namensraum `englisch-test-03`.
- Bestehende Supabase-Eventtabelle und RPCs, Offline-Outbox und erneuter Abgleich bei Verbindung. Keine Schemaänderung und keine Übernahme aus der getrennten UX-Vorschau.
- Vokabeltest 02, Englisch-Übersicht und Prüfungsübersicht bleiben erhalten.
- Supabase-Auswirkung: ja, Nutzung der bestehenden generischen Event-RPCs; keine Migration und keine Schemaänderung.
- Verifikation: JavaScript-Syntax; lokale Browserharness für Aufdecken, Bewertung, lokale Speicherung und Cloud-Roundtrip; transaktionaler Datenbankcheck für UUID-Deduplizierung und App-Isolation bestanden. Live-Browser-/Zwei-Geräte-Abnahme nicht ausgeführt.
