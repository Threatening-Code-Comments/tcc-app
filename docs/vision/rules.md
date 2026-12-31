# Rules

## Punkte
<!-- Unsortiert: neue Notizen hier rein. -->

## Idee
- Eine Regel setzt ein Ziel auf einem **Target** (single | collection = Tile oder Tag) pro **Zeitfenster**
  und liefert ein Ergebnis.
- Regeln brauchen einen eigenen Main-Bereich (→ [ui.md](ui.md#sidebar)).
- Es ist nicht unbedingt ein hartes Limit, sondern eher „viel ist gut“ oder „wenig ist gut“.

## Beispiele
- **Events pro Zeitfenster:** Zugang wechseln alle 3 Tage, Medikamente täglich nehmen.
- **Events max. pro Zeitfenster:** weniger Koffein (zum Beispiel max. 2× pro Tag), Konsumreduzierung o.ä.
- **Abstand maximieren:** möglichst viel Zeit zwischen Energy-Drink-Käufen. Das ist eher ein Trend oder Rekord
  als ein Grenzwert, also „viel ist gut“ (14.12.).
- Inspo: Google- bzw. Samsung-Kalender, „Termin wiederholen“.

## Begriffe
- **Zeitfenster** (in den Notizen „timeframe“): zum Beispiel Tage, Woche, n Wochen. Wird auch zentraler
  gebraucht (→ [analytics.md](analytics.md)). Bewusst anders benannt als das größere Feature
  [Phasen](phasen.md).
- **Ziel-Arten:** Events pro Zeitfenster | Events max. pro Zeitfenster.
- **Target:** single | collection.
- **Result-Types:**
  - **fail / success**
  - **Spektrum**, zum Beispiel gut bis schlecht. Es gibt zwei Arten, beide sind gemeint:
    - **dynamisch/generisch:** Wie gut ist die Regel erfüllt? Liegt irgendwo zwischen dynamisch und
      generisch. Vielleicht generell setzen oder diskret verteilen können?
    - **diskret:** Die Tiles einer Collection bekommen eine Rangfolge. Beispiel Mood: Die Tiles der
      Collection „Tag Mood“ wie eine Liste sortieren können, welches besser ist als das andere. Dazu dann
      mehrere Rules, um sie richtig in Analytics einbinden zu können.

## Hängt ab von
- [tags.md](tags.md): Collection als Target.
- [phasen.md](phasen.md): Anpassungen pro Phase (siehe unten).
- Zeitfenster aus dem Kern.

## Stufen
<!-- Validiert 23.12. -->
- **v1:** „Events pro Zeitfenster“ auf einer Tile, fail/success, mit Erinnerung. Die erste Regel ist die
  Zugang-Erinnerung, den Zeitpunkt stellt der Nutzer ein.
- **v2:** „max. pro Zeitfenster“, Collection als Target, Spektrum (beide Arten), Anpassungen pro Phase.
- **irgendwann:** Regeln als Target von Regeln? Aktuell gibt es kein Beispiel. Wenn es erlaubt wäre, wäre es
  aber nicht schlecht, solange die UI nicht überladen wird. Offen ist, ob eine Regel oder mehrere Regeln
  Target sein können.

## Offene Fragen
- Ist „Abstand maximieren“ eine eigene Ziel-Art, oder ein Spektrum auf „Abstand seit dem letzten Event“?
- Wie sieht der Rules-State im Tile-Popup aus (Liste + Anlegen/Bearbeiten)? Im Release vor Rules gibt es dort
  bewusst keinen Rules-Button (14.12.).
- Welche Notifications gibt es pro Regeltyp? Bei der Zugang-Erinnerung stellt der Nutzer den Zeitpunkt selbst
  ein (14.12.).
- Regeln im Analytics-Widget integriert oder getrennt? (→ [analytics.md](analytics.md#offene-fragen))

## Phasen-Regelanpassung
- Die Einstellungen dafür leben **in der Regel**, damit Phasen nicht overbearing werden.
- Ein Eintrag „Phasen-Regelanpassung hinzufügen“ öffnet einen eigenen Tab: ein frischer Bildschirm für die
  Regel in dieser Phase.
- Beispiel: „alkoholfrei“ verändert die Bewertung einer Regel auf dem Alkohol-Tag (→ [phasen.md](phasen.md#bezug-zu-rules)).

## Bezug zu Analytics
- Die Auswertungen von Regel-Ergebnissen (Heatmap mit Success-Punkten, pass/fail im Graph usw.) stehen in
  [analytics.md](analytics.md#bezug-zu-rules).
- Eine Regel braucht aus den Auswertungen: die Zählung pro Zeitfenster und den Abstand seit dem letzten Event.
