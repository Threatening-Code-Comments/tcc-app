# Entscheidungen

Neueste oben. Eine Zeile pro Entscheidung, damit die Frage später nicht neu aufkommt.

| Datum | Thema | Entscheidung | Warum |
|---|---|---|---|
| 23.12.2026 | Release | Sidebar v1 (Home + Settings) und Default-Zeitfenster für Taps (Settings, im Popup sichtbar bzw. pro Tile einstellbar) kommen ins Play-Store-Release | Release soll nicht barebones sein; „Taps gesamt“ allein sagt wenig |
| 23.12.2026 | Analytics | Display-Slots werden erst mit Analytics umgebaut, als KPI aus einer Analytic, mit Default-Zeitfenster in den Einstellungen, pro Tile änderbar. Nicht im Play-Store-Release | „Taps gesamt“ sagt wenig aus; vorher kann man nichts Sinnvolles reinsetzen |
| 23.12.2026 | Planung | Reihenfolge nach dem Rules-Update: Tags v1 → Analytics v1 (Rest) → Phasen v1 | Tags sind die Grundlage vieler Features; Phasen sind rein additiv und weniger dringend |
| 23.12.2026 | Planung | Vision in `docs/vision/`, Umsetzung auf dem Planplace-Board; Board-Äste verweisen auf ihren Doc-Abschnitt | Richtung und Arbeit getrennt halten, Überblick behalten |
| 23.12.2026 | Tags | Verschachtelte Tags gehören zum Grundkonzept (Tags v1); nur ihre Integration (z.B. Analytics) kommt später | Datengrundlage früh herstellen, Stufen trennen Integrationen statt Konzepte |
| 23.12.2026 | Begriffe | Lebensabschnitte heißen „Phasen“ (nicht „Zeiträume“); `zeitraeume.md` → `phasen.md` | „Phase“ ist der korrekte Begriff für Lebensabschnitte |
| 23.12.2026 | Phasen | Keine Phasen-Typen; Verwandtschaft nur über die Nachfolger-Kette, parallele Phasen sind getrennte Ketten. Geplantes Ende und vorgemerkte Phasen als Option in v1 | billig, Feature bleibt klein |
| 23.12.2026 | Analytics | Analytics-Tile auf dem Homescreen schon in v1 (reine Anzeige einer festen Analytic); Auto-Analytics im Popup direkt persistierbar | eng verwandt mit dem Quickviewer |
| 23.12.2026 | UI | Sidebar per Button in der Bottom App Bar statt per Geste | sauberer, keine Kollision mit der Zurück-Geste |
| 23.12.2026 | Kern | Eine Collection ist einfach ein Tag; Routinen/Pages geben einen impliziten Tag mit | keine „n Cases“ für Tile/Routine/Page bauen |
| 23.12.2026 | Events/Tags | Events haben die Tags ihrer Tile live (rückwirkend), plus eigene Extra-Tags | kein Änderungslog / „borderline git“ nötig; kein Gegenbeispiel |
| 23.12.2026 | Begriffe | „Zeitfenster“ = was Rules/Analytics zählen (pro Tag, letzte 7 Tage); Lebensabschnitte siehe Zeile oben | zwei Dinge, zwei Wörter |
| 23.12.2026 | Rules/Phasen | Anpassungen einer Regel pro Phase leben in der Regel (eigener Tab), nicht in der Phase | Phasen nicht overbearing machen |
| 23.12.2026 | Phasen | Ein Nachfolger beendet eine Phase; keine Datentypen für Phasen | Feature klein halten |
| 23.12.2026 | UI | App Drawer bleibt beim Homescreen, kein eigener Sidebar-Bereich | schnell nach App-Start, Suche bleibt griffbereit |
| 14.12.2026 | Rules | Rules kommen im Update nach dem Play-Store-Release; die Zugang-Erinnerung ist dort die erste Regel (Intervall), den Zeitpunkt wählt der Nutzer | Fokus vor dem Release: Events + Homescreen |
