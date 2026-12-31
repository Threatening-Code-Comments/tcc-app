# UI-Gedanken

## Punkte
<!-- Unsortiert: neue Notizen hier rein. -->
- **Homescreen, Ketten-Aufrücken:** Zieht man ein Element auf eine belegte Zelle, rücken auch die
  dahinter mit auf, solange am Ende Platz ist. `| 1 2 3 _ |`, neues Element auf Spalte 1 →
  `| n 1 2 3 |`. Ohne Platz wird der Drop abgelehnt.

## Sidebar
- Bereiche, jeweils der Main-Bereich eines Themas (→ [00-kern.md](00-kern.md#prinzipien)):
  - Home (wie jetzt)
  - Analytics
  - Rules
  - Events
  - Phasen
  - Tags
  - Quickviewer: quasi eine schnelle Vorschau für Analytics, ohne dass man eine ganze erstellen muss. Einen
    guten Quickview sollte man aber immer in eine „feste“ Analytic umwandeln können.
  - Settings
- Der **App Drawer gehört zum Homescreen** und ist kein eigener Sidebar-Bereich. Eine zentrale
  Tile-Verwaltung soll er bereitstellen, ohne dass man direkt nach dem App-Start viel navigieren muss. Allein
  schon wegen der Suche ist es praktischer, ihn da zu lassen, wo er ist. Sonst würden sich zu viele Features
  gegenseitig bedingen.

## Navigation
- Ein Tag ist direkt zugänglich: Tipp auf den Tag → Tags-Main → bestimmter Tag → Back-Button für alle
  (→ [tags.md](tags.md#ui)).
- Das Problem wird geringer, wenn man von überall fast überall hinkommt.

## Hängt ab von
- Jedes Thema bringt seinen Bereich mit. Die Sidebar wächst mit den Releases.

## Stufen
<!-- Validiert 23.12. -->
- **v1:** Sidebar mit Home + Settings, jeder weitere Bereich kommt mit seinem Thema.
- **v2:** Quickviewer.
- **irgendwann:**

## Offene Fragen
- Sidebar eigentlich auf der rechten Seite? Bzw. LTR-Support? Oder ist das unsauber?
  - Ich möchte vermeiden, dass man so oft rüberreichen muss für zentrale Funktionen.
  - Claude (23.12.): Wenn es um die Reichweite geht, wäre eine Navigation unten wahrscheinlich besser als
    jede Seite. Auf Android kollidieren außerdem beide Ränder mit der Zurück-Geste.
  - **Entschieden (23.12.):** Die Sidebar öffnet über einen **Button unten in der Bottom App Bar (BAB)**,
    nicht über eine Geste. Das ist sowieso sauberer.
