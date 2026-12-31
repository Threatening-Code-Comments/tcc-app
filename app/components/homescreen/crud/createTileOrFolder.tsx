import {HS3Element, HS3Folder, HS3Item, HS3LayoutParams, Tile} from '../types'
import {calculateNextPositionInFolder, moveElementsToFolder} from "@components/homescreen/crud/move_elements";
import {getNextId, getNextTileId, getRandomColor, isSameElement} from "@homescreen/util";

/**
 * A brand new library tile, not placed anywhere yet. `rootRoutineId` 0 = uncategorized in
 * the App Drawer. Shared by the "+" FAB (which then places it) and the App Drawer's own
 * create button (which only adds it to the library).
 */
export function createLibraryTile(name: string, tiles: Tile[], rootRoutineId: number = 0): Tile {
    return {
        id: getNextTileId(tiles),
        name,
        color: getRandomColor(),
        mode: 0,
        rootRoutineId,
        events: [],
    }
}

export const addToNewFolder = (
    draggedElement: HS3Element,
    stationaryElement: HS3Element,
    folders: HS3Folder[],
    currentLevel: number
) => {
    const currentFolder = folders.find(f => f.folderId === currentLevel)
    const existingLayouts = [
        ...(currentFolder?.items ?? []),
        ...folders.filter(f => f.parentId === currentLevel && f.folderId !== currentLevel)
    ]
        .filter(e => !isSameElement(e, draggedElement) && !isSameElement(e, stationaryElement))
        .map(e => e.layout)

    const location = calculateNextPositionInFolder(existingLayouts, 1, 1)

    return createFolder(
        [draggedElement, stationaryElement],
        folders, currentLevel, {...location, width: 1, height: 1}
    );
}

/**
 * Creates a folder in the folders, and returns the new ones
 * @param children items to add to the new folder
 * @param folders original folders coming in
 * @param currentLevel future parent
 * @param location place to put the new folder
 * @returns Updated folders
 */
export function createFolder(children: HS3Element[], folders: HS3Folder[], currentLevel: number, location: HS3LayoutParams | undefined): HS3Folder[] {
    let newFolders = folders.map(f => f)

    const newFolder: HS3Folder = {
        //getNextId skips the root level's undefined id — a hand-rolled max here used to
        //yield NaN whenever the root was the only folder yet
        folderId: getNextId("folder", folders),
        layout: location,
        parentId: currentLevel,
        name: 'New Folder',
        color: getRandomColor(),
        //all items are already added here
        items: children.filter(e => "itemId" in e) as HS3Item[]
    }
    newFolders.push(newFolder)
    newFolders = moveElementsToFolder(children, newFolders, newFolder);


    return newFolders
}