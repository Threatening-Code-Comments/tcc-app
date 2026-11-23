import {sql} from "drizzle-orm";
import {HS3Folder, Page, Routine, Tile, TileEventStats} from "@components/homescreen/types";
import {db} from "@db/database";
import {hsFolders, hsItems, pages, routines, tileEvents, tiles} from "@db/schema";
import {rowsToFolders} from "@homescreen/persistence/rows";

//the real homescreen repository — same signatures as db-mock, so data-source.ts can swap
//between the two. Reads only; writing back is the persistence observer's job.

export async function getFoldersFromDb(): Promise<HS3Folder[]> {
    const [folderRows, itemRows] = await Promise.all([
        db().select().from(hsFolders),
        db().select().from(hsItems),
    ])
    return rowsToFolders(folderRows, itemRows)
}

//the library without its events — those are summed up by getTileEventStatsFromDb instead
//(see TileEventStats for why they must stay out of the tiles list)
export async function getTilesFromDb(): Promise<Tile[]> {
    const rows = await db().select().from(tiles)
    return rows.map(t => ({
        id: t.id,
        name: t.name,
        mode: t.mode,
        color: t.color,
        rootRoutineId: t.rootRoutineId,
        events: [],
    }))
}

export async function getTileEventStatsFromDb(): Promise<TileEventStats> {
    const rows = await db()
        .select({
            tileId: tileEvents.tileId,
            count: sql<number>`count(*)`,
            lastAt: sql<number>`max(${tileEvents.timestamp})`,
        })
        .from(tileEvents)
        .groupBy(tileEvents.tileId)
    return new Map(rows.map(r => [r.tileId, {count: Number(r.count), lastAt: new Date(Number(r.lastAt))}]))
}

//one tap on a tile: an event without extra data, like the old tiles screen wrote it
export async function insertTileEventInDb(tileId: number, timestamp: Date): Promise<void> {
    await db().insert(tileEvents).values({tileId, timestamp, data: ""})
}

export async function getRoutinesFromDb(): Promise<Routine[]> {
    return db().select({id: routines.id, name: routines.name, color: routines.color, rootPageId: routines.rootPageId}).from(routines)
}

export async function getPagesFromDb(): Promise<Page[]> {
    return db().select({id: pages.id, name: pages.name, color: pages.color}).from(pages)
}
