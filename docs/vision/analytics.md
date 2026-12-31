# Analytics

## Punkte
<!-- Unsortiert: neue Notizen hier rein. -->

## Idee
- Analytics muss „leben“ können (→ [00-kern.md](00-kern.md#prinzipien)) in:
  - Tile-Popup
  - Routinen-Popup
  - vielleicht auch einem Page-Popup, je nachdem, ob das ein Konzept wird
  - Homescreen (Display-Slots auf den Items, siehe unten, und später Analytics-Tiles)
  - vielleicht ein schlankeres Ordner-Popup für Homescreen-Ordner: Zusammenfassung der enthaltenen Tiles
    (Summen, letzte Events …) (Board, 02.10.)
- Tag-basierte Analytics müssen auch möglich sein. Dann gibt es für die Themen ja nur single | collection.
- Bei Collection-Analytics kann man auch umschalten zwischen kumulierten und einzelnen Daten. Beispiel beim
  Weed-Tag: „weed amount per day“, oder zusätzlich die Dimension „grün für Joint, braun für Bong, orange für
  Blunt“ usw.

## Beispiele
- Taps pro (Tag | Monat | usw.)
- Muster (Wochentag | Tageszeit | Monat)
  - eigentlich nur ein groupby
  - cool wäre auch sowas wie Werktage/Wochenenden o.ä.

## Begriffe
- **Zeitfenster**: worüber gezählt wird (→ [00-kern.md](00-kern.md#kernmodell)).
- **Auto-Analytics**: was ein Tile- oder Routinen-Popup von selbst zeigt. Das ist eng verwandt mit dem
  Quickviewer: eine Vorschau, die man direkt persistieren können sollte.
- **feste Analytic**: eine persistierte Analytic. Sie kann woanders leben, zum Beispiel als Analytics-Tile.
- **Scoping**: Zeitfenster und Ansichtsform einer Analytic, oben rechts zum Beispiel „Month“, „Week“,
  „Custom timeframe“ (Entwurf Tile-Popup, 14.12.).
- **Display-Slots**: die Werte, die ein Homescreen-Item direkt anzeigt (siehe unten).

## Hängt ab von
- [tags.md](tags.md): Collection-Analytics.
- [phasen.md](phasen.md): Phasen als Kontext.
- [rules.md](rules.md): Auswertung von Regel-Ergebnissen (siehe unten).

## Stufen
<!-- Validiert 23.12. -->
- **v1:**
  - pro Tile im Tile-Popup: Auto-Analytics mit Taps pro Zeitfenster, Muster per groupby, Kalender-Heatmap
  - eine Auto-Analytic direkt **persistieren** (= eine feste Analytic)
  - **Display-Slots** als KPI aus einer Analytic, mit Default-Zeitfenster in den Einstellungen, pro Tile
    änderbar (23.12.)
  - **Analytics-Tile** auf dem Homescreen: zeigt eine bestimmte feste Analytic an, ist reine Anzeige
- **v2:**
  - Tag- bzw. Collection-Analytics, kumuliert oder einzeln, zuerst für flache Tags
  - danach Analytics für **verschachtelte Tags**. Die sind tatsächlich schwerer, die Datengrundlage gibt es
    aber schon seit Tags v1
  - Ergebnisse von Regeln (siehe *Bezug zu Rules*)
  - Analytics im Routinen-Popup
  - Quickviewer als eigener Bereich (→ [ui.md](ui.md#sidebar))
- **irgendwann:**
  - Namen automatisch erzeugen lassen, aber auch selbst vergeben können

## Offene Fragen
- Sollen Regeln im Analytics-Widget integriert oder getrennt angezeigt werden? (14.12.)
- Bei zu vielen oder doppelten Farben vielleicht andere Formen oder sogar Farbmischungen (Outlines,
  alternierend o.ä.)?

## Display-Slots
Die kleinste Form von „Analytics lebt auf dem Homescreen“: Ein Item zeigt je nach Größe ein paar Werte.
- User (14.12.):
  - **Taps gesamt** sind bei fast allen Tiles egal. Interessant sind **zeitbezogene** Zählungen, zum Beispiel
    „Döner in den letzten 2 Wochen“.
  - **„Zuletzt“** ist fast immer interessant.
  - Die Gesamtzahl gehört eher ins Popup.
- **Ein Slot zeigt später eine Art KPI aus einer Analytic** (23.12.). Deshalb kommt der Umbau erst, wenn
  Analytics da ist und man damit etwas Sinnvolles machen kann. „Taps gesamt“ bleibt als Option, ist aber
  meistens wenig aussagekräftig.
- **Default-Zeitfenster:** In den Einstellungen wählt man ein Default-Zeitfenster für Tiles, zum Beispiel
  „letzte 2 Wochen“. Für einzelne Tiles kann man es ändern. Das ist schon fast reines Analytics-Thema.
  Es kommt **schon ins Play-Store-Release** (23.12.): Sidebar → Settings, das Zeitfenster der Tile ist im
  Display-State des Popups sichtbar und im Edit-State pro Tile einstellbar. Die KPI-Slots kommen später.
- Ein früherer Vorschlag (Claude, 14.12.) für feste Defaults war: 1 breit = Name + zuletzt, 2 breit = + letzte
  7 Tage, 3 breit = + letzte 30 Tage. Er ist durch das KPI-Konzept überholt.
- Früher auf dem Board: „mehr Slot-Kategorien, einfache Stats über Rohsummen hinaus“, „Custom Views /
  Tile-Analytics (#47)“.

**Offene Fragen**
- **Tile, Instanz oder global?** Hier vermischt sich „das Popup ist für die Tile selbst“ mit der Platzierung
  der Tile auf dem Homescreen. Mögliche Lösungen:
  - ein extra State für Instanzen (Platzierungen)
  - die Analytics-Tiles stärker dafür nutzen
  - ein paar Dropdowns für den Slot-Typ, die auch global gesetzt sein könnten (eine Einstellung für alle Items)
- **Counter-Reset, automatisch oder manuell?** Eine Idee, die der User schon lange mit sich trägt:
  - Auf der Tile zählt der Wert „seit dem letzten Reset“, die Gesamtzahl steht dann im Popup.
  - Das hängt mit Zeitfenster-Zählern zusammen: „letzte 2 Wochen“ ist im Grunde ein rollierender
    Auto-Reset. Ein bisschen hängt es auch mit Rules zusammen.
  - Komplexes Thema, der User denkt noch darüber nach.

## Bezug zu Rules
- Rules haben unterschiedliche Result-Types. Deshalb gibt es Analytics, die (fail | success) zeigen, und
  welche mit einem Spektrum (zum Beispiel gut–schlecht) (→ [rules.md](rules.md#begriffe)).
- Interessant wären beide: Analytics für die Ergebnisse der Regel selbst, und dazu die Daten (zum Beispiel
  als Kurve).
- Beispiele:
  - Wieder meine beliebte Kalender-Heatmap mit grünen Punkten bei Success, oder eine, die nur Failure-Tage
    bzw. -Stunden anzeigt.
  - Ein Graph, in dem an den Tagen oben pass/fail steht, oder eine Kurve mit einem Gradienten von unten nach
    oben.
