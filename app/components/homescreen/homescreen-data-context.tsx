import React, {createContext, MutableRefObject, useContext} from "react";
import {SharedValue} from "react-native-reanimated";
import {HS3Folder, Page, Routine, Tile, TileEventStats} from "@components/homescreen/types";

/**
 * The central, relatively-stable data both the navigator and every homescreen level
 * need: the whole folder tree, and the tile library. Deliberately doesn't carry
 * tileEvents — those change on every tap and shouldn't force this (widely consumed)
 * context to re-render; components that need events pull them separately.
 */
//an in-flight App-Drawer-tile-onto-homescreen drag: which tile, and where the finger
//currently is (window-absolute coordinates — the root Homescreen converts them into its
//own local coordinates via homescreenAreaBounds below, and runs its normal drag with them).
export type DragPreview = {
    tile: Tile,
    x: number,
    y: number,
}

//hands an App Drawer drop to the root Homescreen, which owns the drag it resolves into.
//`cancelled` = dropped on the cancel bar / off the homescreen. Returns whether the tile
//actually got placed.
export type AppDrawerDropHandler = (cancelled: boolean) => boolean

//what the App Drawer's "Platzieren" hands to the homescreen's creation flow: library tiles
//and routines (placed as linked folders), positioned one after the other
export type PlaceTarget = { tileId: number } | { routineId: number }
export type PlaceRequestHandler = (targets: PlaceTarget[]) => void
//asked for a folder that isn't open yet: the folder is opened, and its creation controls
//pick this up as soon as they mount
export type PendingPlace = { folderId: number | undefined, targets: PlaceTarget[] }

//an event a homescreen tap just logged, which the toast can still take back
export type LoggedEvent = { tileId: number, eventId: number }

export type HomescreenDataValue = {
    folders: SharedValue<HS3Folder[]>,
    tiles: SharedValue<Tile[]>,
    //read-only JS mirror of `tiles` — what components look tiles up in while rendering
    //(tiles.value during render is a sync copy from the UI runtime, see useHomescreenLibraryData)
    tileById: Map<number, Tile>,
    routines: SharedValue<Routine[]>,
    pages: SharedValue<Page[]>,
    //tap count + last tap per tile — plain JS, not a SharedValue (see TileEventStats)
    tileEventStats: TileEventStats,
    //writes one event for the tile and moves its stats; resolves with the new event's id,
    //rejects if it couldn't be saved
    logTileEvent: (tileId: number) => Promise<number>,
    //a tap on a tile on the homescreen: logs an event (a quick second tap is ignored) and
    //offers it for undo in a toast. Never rejects — a failed write shows its own toast.
    tapTile: (tileId: number) => Promise<void>,
    //the App-Drawer-drag-onto-homescreen bridge: AppDrawer and the Homescreen area are
    //siblings (not parent/child), so this is how a drag started in one reaches the other.
    dragPreview: SharedValue<DragPreview | undefined>,
    //window-absolute bounds of the view that hosts both the homescreen and the App Drawer
    //— the shared coordinate origin a cross-drag's absolute drop point gets converted
    //against (homescreen item positions are already relative to this same origin).
    homescreenAreaBounds: SharedValue<{ x: number, y: number, width: number, height: number } | undefined>,
    //registered by the root Homescreen, called by the App Drawer when its drag ends
    appDrawerDrop: MutableRefObject<AppDrawerDropHandler | undefined>,
    //the App Drawer's "Platzieren": every level that is open has registered its creation
    //controls here, keyed by its folderId (undefined = the root)
    placeHandlers: MutableRefObject<Map<number | undefined, PlaceRequestHandler>>,
    pendingPlace: MutableRefObject<PendingPlace | undefined>,
    //registered by the navigator: opens a folder (undefined = back to the root)
    navigateToFolder: MutableRefObject<((folderId: number | undefined) => void) | undefined>,
}

const HomescreenDataContext = createContext<HomescreenDataValue | undefined>(undefined)

export const HomescreenDataProvider = HomescreenDataContext.Provider

export function useHomescreenData(): HomescreenDataValue {
    const ctx = useContext(HomescreenDataContext)
    if (!ctx) throw new Error("useHomescreenData must be used within a HomescreenDataProvider")
    return ctx
}

export function getTileById(tiles: Tile[], tileId: number): Tile | undefined {
    return tiles.find(t => t.id === tileId)
}
