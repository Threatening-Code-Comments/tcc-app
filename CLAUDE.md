# tcc-app

Expo (SDK 54) / React Native App mit Expo Router, Drizzle + SQLite, Reanimated und
Gesture Handler.

## Zuerst lesen, je nach Aufgabe

| Aufgabe | Datei |
|---|---|
| Neues Feature oder neue UI | `FEATURES.md` (Entwurf) |
| Umbau von Homescreen oder AppDrawer | `docs/restructure/SPLIT_PLAN.md`, `docs/restructure/BUGS.md` |
| Verhalten des Homescreens | `app/components/homescreen/BEHAVIOR.md` |
| Was die App können soll | `docs/vision/README.md`, dann nur die passende Themen-Datei |

Die Vision Docs nicht komplett lesen.

## Befehle

- `npm run dev`: Metro mit `APP_VARIANT=development`
- `npm test`: Jest (`npm run test:integration` braucht einen Emulator)
- `npx tsc --noEmit`: meldet am 1.1.2027 schon 17 Fehler; keine neuen dazubringen

## Begriffe im Homescreen

- **Tile**: Eintrag in der Library, mit Name, Farbe und Events.
- **Item** (`HS3Item`): Platzierung eines Tiles auf dem Homescreen.
- **Folder** (`HS3Folder`): Gruppe von Items und Foldern.
- **Element** (`HS3Element`): Item oder Folder.

## Regeln

- Umbau und Verhaltensänderung nie im selben Commit.
- Kommentare sagen, warum der Code so ist, nicht was er früher getan hat.
- Der Homescreen ist kein Stil-Vorbild. Vorbild ist die Form der App vor dem Dashboard
  (Commit `2d8beef`).
