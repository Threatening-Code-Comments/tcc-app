# Tags

## Punkte
<!-- Unsortiert: neue Notizen hier rein. -->

## Idee
- Ein Tag gruppiert Tiles. Er ist die **Collection** für Rules und Analytics (→ [00-kern.md](00-kern.md#kernmodell)).
- Routinen und Pages geben quasi „implizite“ Tags mit.
- Tags müssen in einem eigenen Screen zentral verwaltet werden können: mehr Übersicht, Ordnung usw.
- Ein Tag hängt an einer Tile. Ein Event bekommt live die Tags seiner Tile, dazu eigene Extra-Tags
  (→ [events.md](events.md)).

## Beispiele
- Personen als Extra-Tag an einem Event (→ [events.md](events.md#beispiele)).
- **Tags in Tags:** „Konsum“ enthält „Koffein“ und „Substanzen“. „Koffein“ ist der (feste oder implizite) Tag
  einer Routine mit zum Beispiel Energy Drink und Kaffee. „Substanzen“ enthält die Routinen „Gras“ und
  „Alkohol“, also deren implizite Tags. Absichtlich ein schwereres Beispiel, es ist aber relevant.

## Begriffe
- **impliziter Tag**: kommt aus einer Routine oder Page.
- **fester Tag**: selbst vergeben.

## Hängt ab von
- Ist selbst die Grundlage für Collection-Rules, Collection-Analytics und Event-Tags.

## Stufen
<!-- Validiert 23.12. -->
- **v1:** feste Tags an Tiles, zentraler Tags-Screen, implizite Tags aus Routinen und Pages, **Tags in Tags**
  (verschachtelt) als Teil des Grundkonzepts. Die Datengrundlage steht damit von Anfang an. Was später kommt,
  ist die Integration: Analytics für verschachtelte Tags (→ [analytics.md](analytics.md#stufen)).
- **v2:**
  - Extra-Tags an einzelnen Events.
  - Implizite Tags in feste umwandeln, beim Verschieben oder normal über die Popups bzw. den Main-Bereich.
- **irgendwann:** Tags zusammenführen.

## Offene Fragen
- Integration, beim Abgleich mit dem Board aufgefallen: Die Event-Liste filtert im Release nur nach Datum.
  Ein Filter nach Tags käme mit den Tags dazu.

## Herkunft
- GitHub-Issues #48, #49 (Tags implementieren), #50

## UI
- Ein Tag muss auch direkt zugänglich sein: Tipp auf den Tag → Tags-Main → bestimmter Tag → Back-Button für
  alle (→ [ui.md](ui.md)).
