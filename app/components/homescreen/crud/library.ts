import {Page, Routine, Tile} from "@homescreen/types";
import {getRandomColor} from "@homescreen/util";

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

//the marked tiles into another routine (0 = "Ohne Routine"); everything else stays the same object
export const moveTilesToRoutine = (tiles: Tile[], tileIds: ReadonlySet<number>, routineId: number): Tile[] =>
    tiles.map(t => tileIds.has(t.id) ? {...t, rootRoutineId: routineId} : t)

//the marked routines onto another page; their tiles come along, since they hang off the routine
export const moveRoutinesToPage = (routines: Routine[], routineIds: ReadonlySet<number>, pageId: number): Routine[] =>
    routines.map(r => routineIds.has(r.id) ? {...r, rootPageId: pageId} : r)
