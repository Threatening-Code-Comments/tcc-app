# Offene Bugs

Gefunden am 30.12.2026, mit einem Wegwerf-Test nachgestellt, noch nicht am Gerät geprüft.
Beide in `app/components/homescreen/util.ts`.

## 1. Vertikales Schieben nimmt die Breite statt der Höhe

`createTempElements`, Fall `Dirs.moveUp`: `y: targetLayout.y + targetLayout.width`.

Ein 3 breites, 1 hohes Element schiebt den Nachbarn 3 Zeilen nach unten statt 1. Außerdem
schiebt `moveUp` nach unten und `moveDown` nach oben.

## 2. Zwei geschobene Elemente können auf derselben Zelle landen

`generateTempElements` vergleicht die neuen Positionen nicht untereinander. Ein 3 breites
Element über zwei Nachbarn einer Zeile schiebt beide auf dieselbe Zelle, ohne dass etwas als
blockiert gilt.
