import {useEffect, useRef, useState} from "react";
import {runOnJS, useAnimatedReaction, useSharedValue} from "react-native-reanimated";
import {HS3Folder, Page, Routine, Tile, TileEventStats} from "@homescreen/types";
import {
    getFoldersFromDb,
    getPagesFromDb,
    getRoutinesFromDb,
    getTileEventStatsFromDb,
    getTilesFromDb,
    HOMESCREEN_DATA_SOURCE,
    insertTileEventInDb
} from "@components/homescreen/data-source";
import {
    AppDrawerDropHandler,
    DragPreview,
    PendingPlace,
    PlaceRequestHandler
} from "@components/homescreen/homescreen-data-context";
import {syncRoutineFolders} from "@homescreen/crud/routine_folders";
import {HomescreenSnapshot, toSnapshot} from "@homescreen/persistence/rows";
import {usePersistHomescreen} from "@homescreen/hooks/usePersistHomescreen";

/**
 * Loads the folder tree + tile library once, and owns the App-Drawer-drag bridge state.
 * Lives above both the navigator and App Drawer (they're peers that both need this), not
 * inside either of them.
 */
export function useHomescreenLibraryData() {
    const folders = useSharedValue<HS3Folder[]>([]);
    const tiles = useSharedValue<Tile[]>([]);
    const routines = useSharedValue<Routine[]>([]);
    const pages = useSharedValue<Page[]>([]);
    const dragPreview = useSharedValue<DragPreview | undefined>(undefined);
    const homescreenAreaBounds = useSharedValue<{ x: number, y: number, width: number, height: number } | undefined>(undefined);
    const appDrawerDrop = useRef<AppDrawerDropHandler | undefined>(undefined);
    const placeHandlers = useRef(new Map<number | undefined, PlaceRequestHandler>());
    const pendingPlace = useRef<PendingPlace | undefined>(undefined);
    const navigateToFolder = useRef<((folderId: number | undefined) => void) | undefined>(undefined);
    const [dataLoaded, setDataLoaded] = useState(false)
    //what the database held at load time — the persistence baseline (only with the real db)
    const [loadedSnapshot, setLoadedSnapshot] = useState<HomescreenSnapshot | undefined>(undefined)
    //plain React state, deliberately not a SharedValue — see TileEventStats
    const [tileEventStats, setTileEventStats] = useState<TileEventStats>(new Map())
    //a tap on a tile: the event is written first, and only then do the stats move, so what
    //is shown never gets ahead of what is saved. Rejects when the write fails.
    const logTileEvent = async (tileId: number) => {
        const timestamp = new Date()
        await insertTileEventInDb(tileId, timestamp)
        setTileEventStats(prev => {
            const next = new Map(prev)
            next.set(tileId, {count: (prev.get(tileId)?.count ?? 0) + 1, lastAt: timestamp})
            return next
        })
    }
    //JS-side mirror of `tiles` for rendering. Reading tiles.value during render is a
    //synchronous call into the UI runtime that copies the whole library back — once per
    //item and per folder-preview child, on every re-render while dragging. The mirror is
    //refreshed once per actual change of `tiles` instead.
    const [tileById, setTileById] = useState<Map<number, Tile>>(new Map())
    const mirrorTiles = (list: Tile[]) => setTileById(new Map(list.map(t => [t.id, t])))
    useAnimatedReaction(
        () => tiles.value,
        (current, previous) => {
            if (current !== previous) runOnJS(mirrorTiles)(current)
        }, [tiles]
    )

    useEffect(() => {
        Promise.all([getFoldersFromDb(), getTilesFromDb(), getRoutinesFromDb(), getTileEventStatsFromDb(), getPagesFromDb()])
            .catch(err => {
                console.log(err)
                return undefined
            })
            .then(res => {
                if (!!res) {
                    const [loadedFolders, loadedTiles, loadedRoutines, loadedStats, loadedPages] = res
                    folders.value = loadedFolders
                    tiles.value = loadedTiles
                    routines.value = loadedRoutines
                    pages.value = loadedPages
                    mirrorTiles(loadedTiles)
                    setTileEventStats(loadedStats)
                    if (HOMESCREEN_DATA_SOURCE === "db") {
                        setLoadedSnapshot(toSnapshot(loadedFolders, loadedTiles, loadedRoutines, loadedPages))
                    }
                    setDataLoaded(true)
                }
            })
    }, []);

    //keeps routine-linked folders live: whenever tiles, routines or the folder tree change,
    //linked folders are re-synced. Lives here (not in a Homescreen level) so it also runs
    //for changes made from the App Drawer. The sync returns undefined once everything is in
    //line, so its own write doesn't loop.
    const syncLinkedFolders = () => {
        const synced = syncRoutineFolders(folders.value, tiles.value, routines.value)
        if (synced) folders.value = synced
    }
    useAnimatedReaction(
        () => ({folders: folders.value, tiles: tiles.value, routines: routines.value}),
        (current, previous) => {
            if (current !== previous) runOnJS(syncLinkedFolders)()
        }, [folders, tiles, routines]
    )

    usePersistHomescreen(folders, tiles, routines, pages, loadedSnapshot)

    return {folders, tiles, tileById, routines, pages, tileEventStats, logTileEvent, dragPreview, homescreenAreaBounds, appDrawerDrop, placeHandlers, pendingPlace, navigateToFolder, dataLoaded}
}
