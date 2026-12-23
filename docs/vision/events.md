# Events

## Punkte
<!-- Unsortiert: neue Notizen hier rein. -->

## Idee
- Aux-Infos wären schön, hauptsächlich über die Tags der Tiles.
- Man soll Tags auch an einzelne Events hängen können. Wenn etwas nur 1× gebraucht wird, gibt es so weniger
  Tile-Bloat.
- Früher „Extra-Infos für Tile-Events (#34)“. Heute behilft man sich mit einer **extra Tile** für die
  Zusatzinfo, wie in der Automatentheorie: ein Zustandsübergang in einen Zustand überführt. Diese
  Hilfs-Tiles später wieder zusammenführen zu können, gehört dazu (14.12.).

## Beispiele
- **Trinken mit Freunden:** Heute sind „Alkohol“ und „mit Person getrunken“ zwei unabhängige Tiles. Besser
  wäre ein Event, an dem auch eine Person hängt, am besten mit wenig Aufwand. Zum Beispiel pro Person die
  Tile „mit <Person> getrunken“ mit dem Extra-Tag „Alkohol“, oder bei einem Joint-Event einmalig eine Person
  taggen.

## Begriffe
- **Event-Tags**: Ein Event hat **live** die Tags seiner Tile, dazu eigene Extra-Tags (zum Beispiel eine
  Person).

## Hängt ab von
- [tags.md](tags.md): Tags an Tiles und Events.

## Stufen
<!-- Validiert 23.12. -->
- **v1:** Event per Tap loggen + Undo (umgesetzt), Zeit bearbeiten, Event-Liste der Tile (Events-State im
  Popup). Die Liste ist nach Datum absteigend, nach Tagen bzw. Einheiten gruppiert und eingeklappt, filterbar
  nach Kalenderdatum (Details auf dem Board).
- **v2:** Extra-Tags an einzelnen Events (Personen usw.). Events erben die Tags der Tile live.
- **irgendwann:**
  - Tiles oder Tags zusammenführen. Auseinanderziehen ist retroaktiv ja schwer möglich. Es wäre hauptsächlich
    für weniger Bloat, die aktuelle Organisation ist aber wahrscheinlich so gut, dass es nicht so nötig wird.
    Ein Beispiel: „Ich kiffe so selten, dass ich nicht mehr logge, ob Joint oder Blunt.“ Das macht die Suche
    allerdings auch wieder hinfällig.

## Offene Fragen
- Ein Event, das zu mehreren Tiles gehört (n Tiles „verbinden“)? Die Extra-Tags an Events (Beispiel oben)
  decken das wahrscheinlich ab. Das muss sich zeigen.

## Entschieden
- **Tags live statt kopiert** (23.12.): Ändert man die Tags einer Tile, gilt das rückwirkend für ihre
  Events. Es gibt kein Änderungslog und keine Rückfrage beim Ändern. Das hätte ultra gebloatet, man hätte
  quasi ein borderline git einbauen müssen.
