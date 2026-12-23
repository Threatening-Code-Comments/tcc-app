# Zeiträume

## Punkte
<!-- Unsortiert: neue Notizen hier rein. -->

## Idee
- Zeiträume sind **rein optional**. Man labelt damit Lebensabschnitte oder trägt sie retroaktiv nach, damit
  Analytics mehr Kontext hat.
- Sie werden zentral verwaltet. Dass das viel extra ist, ist klar.
- Es braucht auch ein „**jetzt starten**“, zum Beispiel für Entzug oder Reduzierung.
- Nicht verwechseln mit **Zeitfenstern** (pro Tag, letzte 7 Tage …), die Rules und Analytics zählen
  (→ [00-kern.md](00-kern.md#kernmodell)).

## Beispiele
- 'arbeitslos', 'cimt ag', 'fsj' usw.
- alkohol- bzw. grasfrei
- Medikation
- Damit möglich: „Seit ich seit Feb medicated bin, mit 'xxxx' in meinen kifffreien Zeiten“
  - dann wären auch Moods usw. besser möglich
    - (wenn Spektrum-Rules + Homescreen-Placeability statt der 'alten App', wo desc timeCreated)
- **Nachfolger:** Wenn ich wieder anfange zu rauchen, beende ich „nüchtern“, indem ich „Kiffzeit“ (neu oder
  wieder) als Nachfolger setze. „Alkoholfrei“ läuft dabei weiter, denn das stimmt ja noch. Nur „nüchtern“ als
  Ganzes stimmt nicht mehr.

## Begriffe
- **Nachfolger**: Hat ein Zeitraum einen Nachfolger, ist er zu Ende. Vorgänger und Nachfolger gibt es vor
  allem, damit man **keine Datentypen für Zeiträume** bauen muss, sonst würde das Feature zu viel.
- **Ende**: Es gibt so wenige planbare Zeiträume, dass ein vorher festlegbares Ende zwar möglich sein
  sollte, aber nicht viel Extra-Arbeit braucht.

## Hängt ab von
- [rules.md](rules.md): Zeiträume können die Bewertung einer Regel verändern. Die Einstellungen dafür leben
  aber **in der Regel**, nicht im Zeitraum (siehe *Bezug zu Rules*).
- [analytics.md](analytics.md): Zeiträume als Kontext in Auswertungen.

## Stufen
<!-- Vorschlag (23.12.), noch nicht validiert -->
- **v1:** Zeitraum anlegen mit Start/Ende, „jetzt starten“, retroaktiv nachtragen, zentral verwalten,
  Nachfolger beendet.
- **v2:**
  - Zeiträume als Kontext in Analytics (zum Beispiel „seit medicated“).
  - Ein Zeitraum kann Eigenschaften haben, zum Beispiel optional einen Tag.
  - Mit Nachfolger: Cool wäre auch, wenn „nüchtern“ auf alkoholfrei + kiffend folgen könnte.
- **irgendwann:** Werktage in Zeiträumen, zum Beispiel für Friseur oder Bäcker.
  - Wahrscheinlich zu viel Aufwand für Nutzer. Wenn es keine normalen Werktage sind, ist es meistens Schicht.
  - Trotzdem cool, wenn man wollen würde.
  - Das ist fast schon so dynamisch wie Tiles, aber Tiles sind aktiv. Eher dann sowas wie festgelegte
    Arbeitszeiten, und man kann sich eine Tile „frei gehabt“ o.ä. erstellen.
    - settet lowkey dangerous precedent for future work to do (half joke)

## Offene Fragen
- Ist „nüchtern“ ein eigener Zeitraum, der parallel zu „alkoholfrei“ läuft, oder setzt er sich aus
  „alkoholfrei“ + „kifffrei“ zusammen? Nach dem Beispiel oben eher der eigene parallele Zeitraum.

## Bezug zu Rules
- Zum Beispiel „alkoholfrei“: Dort ändert sich eigentlich die Bewertung einer Regel (zum Beispiel einer
  Regel auf dem Alkohol-Tag), weil Regeln auf Zeiträume bezogen sein können.
- Die Anpassung lebt in der Regel (→ [rules.md](rules.md#zeitraum-anpassungen)), damit Zeiträume nicht
  overbearing werden.
