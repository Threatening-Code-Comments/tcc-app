# Homescreen aufteilen (Entwurf, noch nicht abgestimmt)

Ziel: Logik raus, die Seite bleibt so einfach wie möglich. Pfade ohne Ordner meinen `app/components/homescreen/`. Das Verhalten bleibt gleich,
Features und Redesign kommen erst danach. Löschen, wenn umgesetzt.

## Befund

- `move_algo.tsx`: Die App nutzt nur die Grid-Konstanten und Umrechnungen. `makeSpaceForItem`
  und `placementGrid.ts` werden nur noch von drei Testdateien benutzt.
- Die echte Push-Logik liegt in `util.ts` (`createTempElements` und Umfeld).
- Für das Schieben beim **Drag** und das Erkennen des Folder-Ziels gibt es keine Tests.
  Resize, Persistenz, Routine-Folder und Drop-Anwenden sind abgedeckt.
- `AppDrawer.tsx` ist mit 871 Zeilen die größte Datei (dann `util.ts` 463, `homescreen.tsx` 391,
  `useCreateTileOrFolderPopup.tsx` 375).
- Stand heute: 79 Tests grün, 6 übersprungen (Integrationstest nicht ausgeführt).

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

## AppDrawer

Eine Datei hält heute: Sheet auf- und zuziehen, Suche, Auswahl- und Löschmodus,
Library-Aktionen, drei Ansichten und fünf Unter-Components.

```tsx
<DrawerSheet>             // Ziehen und Snappen (useDrawerSheet)
  <DrawerHeader/>         // Suche, ActionRow
  <SearchResults/>        // oder
  <RoutineView/>          // oder
  <RoutineOverview/>      // PageChips, RoutineGrid
</DrawerSheet>
<CancelBar/>
```

- Eigene Dateien: `PageChips`, `RoutineGrid`, `TileGrid`, `AppDrawerTile`, `CheckBadge`.
- `useSelection`: markierte Tiles und Routinen, Auswahlmodus.
- Reine Funktionen: Tiles nach Routine gruppieren, nach Suchtext und Page filtern.
- Die IIFE im JSX fällt durch die drei Ansichten weg.
- Unabhängig von der Movement-Logik, kann also davor oder danach passieren.
- `clearSelection` gibt absichtlich immer ein neues `Set` zurück, weil die Grids daran
  neu rendern.

## Schritte (jeder ein eigener Commit)

| # | Schritt | PC/Gerät nötig |
|---|---|---|
| 0 | Manuelle Checkliste aus `app/components/homescreen/BEHAVIOR.md`, einmal am heutigen Stand durchgehen | ja |
| 1 | Tests, die das heutige Drag-Verhalten festhalten | nein |
| 2 | Toten Code samt seiner Tests löschen | nein |
| 3 | `planResize` als Pilot | ja, Worklet über Dateigrenze und Performance |
| 4 | `planDrop` | ja |
| 5 | Folder-Operationen ohne Mutation | ja, Re-Renders |
| 6 | `homescreen.tsx` und `util.ts` aufteilen | ja |
| 7 | `AppDrawer.tsx` aufteilen | ja |

Fertig heißt: gleiches Verhalten, Tests grün, Checkliste bestanden, gemerged.

## Bugs

Stehen in [BUGS.md](BUGS.md). Nicht im Umbau fixen: Schritt 1 hält das Verhalten fest, wie es
ist, der Fix kommt danach als eigener Commit.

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
