import {HS3Folder, HS3Item, Page, Routine, Tile} from "@homescreen/types";
import {getFolderPath, getNextId, getRandomColor} from "@homescreen/util";
import {syncRoutineFolder} from "@homescreen/crud/routine_folders";

/**
 * The App Drawer's library structure: pages hold routines, routines hold tiles. Pure
 * functions over the lists, so crud/ stays free of the database (see usePersistHomescreen).
 */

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

//name/colour of one routine or page changed; the rest of the list stays the same objects. A
//routine-linked folder on the homescreen follows by itself (syncLinkedFolders).
export const updateRoutine = (routines: Routine[], id: number, patch: Partial<Pick<Routine, "name" | "color">>): Routine[] =>
    routines.map(r => r.id === id ? {...r, ...patch} : r)

export const updateTile = (tiles: Tile[], id: number, patch: Partial<Pick<Tile, "name" | "color">>): Tile[] =>
    tiles.map(t => t.id === id ? {...t, ...patch} : t)

export const updatePage = (pages: Page[], id: number, patch: Partial<Pick<Page, "name" | "color">>): Page[] =>
    pages.map(p => p.id === id ? {...p, ...patch} : p)

//a page can only go when nothing hangs off it: its routines would have no page left
export const canDeletePage = (pageId: number, routines: Routine[]): boolean =>
    !routines.some(r => r.rootPageId === pageId)

export const deletePage = (pages: Page[], pageId: number, routines: Routine[]): Page[] =>
    canDeletePage(pageId, routines) ? pages.filter(p => p.id !== pageId) : pages

//the marked tiles into another routine (0 = "Ohne Routine"); everything else stays the same object
export const moveTilesToRoutine = (tiles: Tile[], tileIds: ReadonlySet<number>, routineId: number): Tile[] =>
    tiles.map(t => tileIds.has(t.id) ? {...t, rootRoutineId: routineId} : t)

//the marked routines onto another page; their tiles come along, since they hang off the routine
export const moveRoutinesToPage = (routines: Routine[], routineIds: ReadonlySet<number>, pageId: number): Routine[] =>
    routines.map(r => routineIds.has(r.id) ? {...r, rootPageId: pageId} : r)
