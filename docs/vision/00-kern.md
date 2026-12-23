# Kern: Grundidee & Kernmodell

## Punkte
<!-- Unsortiert: neue Notizen hier rein, sie werden später in die Abschnitte unten einsortiert. -->

## Grundidee
- Für Power-User ist die App quasi ein **privates ERP-System**. Man kann aber auch einfach **eine einzelne
  random Sache mit einer einzigen Tile** tracken.
- Der zweite Fall soll **ridiculously easy and quick** sein. Der erste soll so einfach wie möglich sein.
  Einrichten passiert in spare times, danach ist es nur kurzes Muscle Memory: **max. 3 s**, dann ist das Event
  geloggt, das Handy wieder weg, und alles ist erfasst.

## Prinzipien
<!-- Muster, die in fast jedem Thema vorkommen. -->
- **Main-Bereich + „leben können“:** Jedes große Thema (Analytics, Rules, Tags, Phasen, Events) hat einen
  eigenen Main-Bereich, in dem man es voll konfiguriert. Daneben kann es woanders leben: im Popup, auf dem
  Homescreen usw. (→ [ui.md](ui.md#sidebar))
- **Zentral verwaltet:** Tags, Phasen und Rules werden jeweils an einer zentralen Stelle verwaltet.
- **Konzept vollständig, Integration gestaffelt:** Ein Grundkonzept kommt mit seinem vollen Datenmodell,
  zum Beispiel Tags gleich mit Verschachtelung. Die Stufen trennen erst die Integrationen in andere Themen,
  zum Beispiel Analytics für verschachtelte Tags. Die Datengrundlage lässt sich so jederzeit schon herstellen.
- **single | collection:** Das Ziel einer Regel oder Auswertung ist eine einzelne Tile oder eine Collection.
  Eine Collection ist einfach ein **Tag** (siehe Kernmodell). Dadurch muss man keine „n Cases“ bauen.

## Kernmodell
- **Tile**: das Ding, das man antippt. Ein Tap loggt ein Event.
- **Event**: ein Tap auf eine Tile zu einem Zeitpunkt, mit Extra-Infos über Tags. → [events.md](events.md)
- **Tag**: gruppiert Tiles (= Collection). Eine Tile kann mehrere Tags haben, ein Event zusätzlich eigene.
  → [tags.md](tags.md)
- **Page / Routine**: geben einen **impliziten Tag** mit. Tags können Tags enthalten (rekursiv), zum Beispiel
  „Konsum“ ⊃ „Koffein“ + „Substanzen“ ⊃ Routine „Gras“ + Routine „Alkohol“. Begriffs-Idee: „Topic“ / „Category“?
- **Zeitfenster**: das, was Rules und Analytics zählen, zum Beispiel pro Tag, alle 3 Tage, letzte 7 Tage.
  Es wird zentral gebraucht (Display-Slots, Rules, Analytics).
- **Phase**: ein Lebensabschnitt mit Label, zum Beispiel FSJ, alkoholfrei, medicated. Sie ist optional.
  → [phasen.md](phasen.md)
- **Regel**: ein Ziel auf einer Tile oder einem Tag pro Zeitfenster, mit Ergebnis. → [rules.md](rules.md)

## Begriffe
- **leben können**: Etwas kann woanders angezeigt werden. Man kommt aber immer (auf einem beliebig
  umständlichen Weg) zu seiner Main-Seite.
- **Main-Seite / Main-Bereich**: meistens nicht die Homepage, sondern der Screen, in dem man das Thema
  (z.B. Analytics oder Tags) voll konfigurieren kann. Bei Einstellungen wäre das zum Beispiel der
  Einstellungs-Screen.
- **Collection**: ein Tag, als Ziel einer Regel oder Auswertung.
- **Zeitfenster** und **Phase**: bewusst zwei Wörter für zwei Dinge (siehe Kernmodell).

## Offene Fragen
- **Begriffe „Topic“ / „Category“** für Pages/Routinen (14.12.): Sie gefallen dem User. „Tile“ ist eher ein
  UI-Begriff als ein Nutzerbegriff. Vorerst bleibt es bei Pages/Routinen/Tiles. Falls es kommt: UI-Texte und
  Code-Namen getrennt entscheiden. Umbenennen im Code ist ein eigener großer Schritt, eventuell beim
  Code-Stil-Umbau.
