# Homescreen aufteilen (Entwurf, noch nicht abgestimmt)

Ziel: Logik raus, die Seite bleibt so einfach wie möglich. Das Verhalten bleibt gleich,
Features und Redesign kommen erst danach. Löschen, wenn umgesetzt.

## Befund

- `move_algo.tsx`: Die App nutzt nur die Grid-Konstanten und Umrechnungen. `makeSpaceForItem`
  und `placementGrid.ts` werden nur noch von drei Testdateien benutzt.
- Die echte Push-Logik liegt in `util.ts` (`createTempElements` und Umfeld).
- Für das Schieben beim **Drag** und das Erkennen des Folder-Ziels gibt es keine Tests.
  Resize, Persistenz, Routine-Folder und Drop-Anwenden sind abgedeckt.
- Stand heute: 61 Tests grün, 3 übersprungen (Integrationstest nicht ausgeführt).

## Ziel

```
features/homescreen/logic/    reines TS, kein React, kein Reanimated, kein react-native
  grid.ts                     Grid-Maße und Umrechnung, Zellgröße kommt als Parameter
  planDrop.ts                 Drag -> Plan
  planResize.ts               Resize -> Plan
  folders.ts                  anlegen, verschieben, löschen
```

```ts
planDrop({elements, drag, heldFolder, folderChoice}) // -> {preview, pushed, blocked, target}
applyPlan(folders, plan)                             // -> folders
```

Preview und Drop benutzen denselben Plan.

Die Seite als Gerüst:

```tsx
<HomescreenBackground/>   // Dot-Grid, Long Press
<DragPreview/>
<PushedElements/>
<Elements/>
<ElementPopup/>
<CreateControls/>
```

Pro Interaktion ein Hook (`useElementDrag`, `useElementResize`): Shared Values lesen,
eine `plan…`-Funktion aufrufen, Ergebnis schreiben.

## Schritte (jeder ein eigener Commit)

| # | Schritt | PC/Gerät nötig |
|---|---|---|
| 0 | Manuelle Checkliste aus `BEHAVIOR.md`, einmal am heutigen Stand durchgehen | ja |
| 1 | Tests, die das heutige Drag-Verhalten festhalten | nein |
| 2 | Toten Code samt seiner Tests löschen | nein |
| 3 | `planResize` als Pilot | ja, Worklet über Dateigrenze und Performance |
| 4 | `planDrop` | ja |
| 5 | Folder-Operationen ohne Mutation | ja, Re-Renders |
| 6 | `homescreen.tsx` und `util.ts` aufteilen | ja |

Fertig heißt: gleiches Verhalten, Tests grün, Checkliste bestanden, gemerged.

## Bugs (mit Test nachgestellt, nicht im Umbau fixen)

1. **Vertikales Schieben nimmt die Breite statt der Höhe** (`createTempElements`,
   `Dirs.moveUp`): Ein 3 breites, 1 hohes Element schiebt den Nachbarn 3 Zeilen nach unten
   statt 1. `moveUp` schiebt außerdem nach unten, die Namen sind vertauscht.
2. **Zwei geschobene Elemente können auf derselben Zelle landen**, ohne als blockiert zu
   gelten: `generateTempElements` vergleicht nicht die neuen Positionen untereinander.

Schritt 1 hält beides zuerst so fest, wie es ist. Der Fix kommt danach als eigener Commit.

## Pitfalls

- `mountKey` erzwingt Remounts, damit Elemente zurückschnappen.
- `setRefreshTick` im `AppDrawer` stößt Renders von Hand an.
- `useLevelView` vergleicht teils per Referenz, teils per `JSON.stringify`.
- `moveElementsToFolder`, `getModifiedTempElements` und `onConfirm` in
  `create-element-controls.tsx` mutieren ihre Eingaben. `Item` und `Folder` sind per Referenz
  memoized, das Entfernen der Mutation kann also das Re-Rendering ändern.
- Funktionen, die auf dem UI-Thread laufen, brauchen weiter `"worklet"`.
- `planDrop` braucht das zuletzt gehaltene Folder-Ziel als Input.

## Offen

- `logic/` gleich unter `features/homescreen/` anlegen (braucht Alias und Jest-Mapping)
  oder erst im alten Ordner?
