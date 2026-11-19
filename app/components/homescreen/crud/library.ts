import {HS3Folder, HS3Item, Page, Routine, Tile} from "@homescreen/types";
import {getFolderPath, getNextId, getRandomColor} from "@homescreen/util";
import {syncRoutineFolder} from "@homescreen/crud/routine_folders";

/**
 * The App Drawer's library structure: pages hold routines, routines hold tiles. Pure
 * functions over the lists, so crud/ stays free of the database (see usePersistHomescreen).
 */

//name of the page that gets created when a routine is made while there is no page at all
export const DEFAULT_PAGE_NAME = "Standard"

//ids start at 1: Tile.rootRoutineId 0 means "Ohne Routine" and must never be a real routine
const nextId = (list: { id: number }[]) => list.reduce((max, x) => Math.max(max, x.id), 0) + 1

export const createPage = (name: string, pages: Page[]): Page =>
    ({id: nextId(pages), name, color: getRandomColor()})

export const createRoutine = (name: string, rootPageId: number, routines: Routine[]): Routine =>
    ({id: nextId(routines), name, color: getRandomColor(), rootPageId})

//zero-size layout: where the element goes is decided afterwards by the placement overlay
const UNPLACED_LAYOUT = {x: 0, y: 0, width: 0, height: 0}

//a new item of an existing library tile, ready to be positioned on `parentId`'s level. The id
//is taken from `folders` as it is right now, so build one right before it is placed.
export const newItemForTile = (tileId: number, folders: HS3Folder[], parentId: number | undefined): HS3Item =>
    ({itemId: getNextId("item", folders), tileId, parentId, layout: {...UNPLACED_LAYOUT}})

//a folder live-linked to a routine (name, colour and tiles follow it, see crud/routine_folders.ts),
//pre-filled so the placement preview already shows its contents
export const newFolderForRoutine = (
    routine: Routine, folders: HS3Folder[], tiles: Tile[], routines: Routine[], parentId: number | undefined,
): HS3Folder => syncRoutineFolder({
    folderId: getNextId("folder", folders),
    name: routine.name,
    color: routine.color,
    items: [],
    routineId: routine.id,
    parentId,
    layout: {...UNPLACED_LAYOUT},
}, folders, tiles, routines)

//a folder's place on the homescreen by name, "Konsum / Getränke" — what the place picker shows
export const folderPathLabel = (folder: HS3Folder, folders: HS3Folder[]): string =>
    getFolderPath(folders, folder.folderId).map(f => f.name || "(unnamed)").join(" / ")

//the marked tiles into another routine (0 = "Ohne Routine"); everything else stays the same object
export const moveTilesToRoutine = (tiles: Tile[], tileIds: ReadonlySet<number>, routineId: number): Tile[] =>
    tiles.map(t => tileIds.has(t.id) ? {...t, rootRoutineId: routineId} : t)

//the marked routines onto another page; their tiles come along, since they hang off the routine
export const moveRoutinesToPage = (routines: Routine[], routineIds: ReadonlySet<number>, pageId: number): Routine[] =>
    routines.map(r => routineIds.has(r.id) ? {...r, rootPageId: pageId} : r)
