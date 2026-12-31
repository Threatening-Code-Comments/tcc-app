# Phasen

## Punkte
<!-- Unsortiert: neue Notizen hier rein. -->

## Idee
- Phasen sind **rein optional**. Man labelt damit Lebensabschnitte oder trägt sie retroaktiv nach, damit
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
- **Nachfolger**: Hat eine Phase einen Nachfolger, ist sie zu Ende. Den direkten Nachfolger zu setzen zeigt
  die **Verwandtschaft** zweier Phasen an (nüchtern → Kiffzeit). Vorgänger und Nachfolger gibt es vor allem,
  damit man **keine Datentypen für Phasen** bauen muss, sonst würde das Feature zu viel.
- **Keine Phasen-Typen**: Etwas wie eine „eigene Art von Phase“ gibt es absichtlich nicht. Was
  zusammengehört, zeigt allein die Nachfolger-Kette. Phasen, die parallel laufen (alkoholfrei und
  nüchtern), sind einfach getrennte Ketten. Sonst müssten Nutzer immer Phasen-Typen anlegen, und das wäre
  umständlicher als nützlich, vor allem weil die Ketten automatisch entstehen.
- **Geplantes Ende**: Es sollte eine Option sein, weil es so einfach einzurichten ist. Genutzt wird es
  wahrscheinlich nicht oft, es gibt nur wenige planbare Phasen.
- **Vorgemerkte Phase**: Eine Phase, die erst in Zukunft startet, kann man vorher notieren. Das kostet ja
  nichts, wenn man es im Vorfeld weiß.

## Hängt ab von
- [rules.md](rules.md): Phasen können die Bewertung einer Regel verändern. Die Einstellungen dafür leben aber
  **in der Regel**, nicht in der Phase (siehe *Bezug zu Rules*).
- [analytics.md](analytics.md): Phasen als Kontext in Auswertungen.

## Stufen
<!-- Validiert 23.12. -->
<!-- Einordnung (23.12.): Phasen sind etwas extra tacked on. Als einziges großes Feature sind sie unabhängig
     von den anderen und rein additiv machbar, deshalb kommen sie nach den Must-have-Features. -->
- **v1:** Phase anlegen mit Start und optional geplantem Ende, „jetzt starten“, in der Zukunft vormerken,
  retroaktiv nachtragen, zentral verwalten, Nachfolger beendet die Phase.
- **v2:**
  - Phasen als Kontext in Analytics (zum Beispiel „seit medicated“).
  - Eine Phase kann Eigenschaften haben, zum Beispiel optional einen Tag. Früher „Taggable Zeiträume
    (#39)“.
  - Mit Nachfolger: Cool wäre auch, wenn „nüchtern“ auf alkoholfrei + kiffend folgen könnte.
- **irgendwann:** Werktage in Phasen, zum Beispiel für Friseur oder Bäcker.
  - Wahrscheinlich zu viel Aufwand für Nutzer. Wenn es keine normalen Werktage sind, ist es meistens Schicht.
  - Trotzdem cool, wenn man wollen würde.
  - Das ist fast schon so dynamisch wie Tiles, aber Tiles sind aktiv. Eher dann sowas wie festgelegte
    Arbeitszeiten, und man kann sich eine Tile „frei gehabt“ o.ä. erstellen.
    - settet lowkey dangerous precedent for future work to do (half joke)

## Offene Fragen

## Bezug zu Rules
- Zum Beispiel „alkoholfrei“: Dort ändert sich eigentlich die Bewertung einer Regel (zum Beispiel einer
  Regel auf dem Alkohol-Tag), weil Regeln sich auf Phasen beziehen können.
- Die Anpassung lebt in der Regel (→ [rules.md](rules.md#phasen-regelanpassung)), damit Phasen nicht
  overbearing werden.
