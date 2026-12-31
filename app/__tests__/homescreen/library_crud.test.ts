import {
    createPage,
    createRoutine,
    moveRoutinesToPage,
    moveTilesToRoutine,
    canDeletePage,
    deletePage,
    folderPathLabel,
    newFolderForRoutine,
    newItemForTile,
    updatePage,
    updateRoutine,
    updateTile
} from '@homescreen/crud/library';
import {HS3Folder, Page, Routine, Tile} from '@components/homescreen/types';

const tile = (id: number, rootRoutineId: number): Tile =>
    ({id, name: `t${id}`, mode: 0, color: '#000000', rootRoutineId, events: []})
const routine = (id: number, rootPageId: number): Routine => ({id, name: `r${id}`, color: '#111111', rootPageId})
const page = (id: number): Page => ({id, name: `p${id}`, color: '#222222'})

describe('createRoutine / createPage', () => {
    it('never hands out routine id 0, which stands for "Ohne Routine"', () => {
        expect(createRoutine('Neu', 1, []).id).toBe(1)
        expect(createRoutine('Neu', 1, [routine(1, 1), routine(7, 1)]).id).toBe(8)
    })

    it('puts the new routine on the given page', () => {
        expect(createRoutine('Neu', 3, [routine(1, 1)])).toMatchObject({name: 'Neu', rootPageId: 3})
    })

    it('numbers pages after the highest existing one', () => {
        expect(createPage('Neu', [])).toMatchObject({id: 1, name: 'Neu'})
        expect(createPage('Neu', [page(1), page(4)]).id).toBe(5)
    })
})

describe('elements to place on the homescreen', () => {
    const root = (items: HS3Folder['items'] = [], folderId: number | undefined = undefined): HS3Folder =>
        ({folderId, name: '', color: '#888888', parentId: undefined, layout: undefined, items})

    it('builds an unplaced item of a library tile with the next free item id', () => {
        const folders = [root([{itemId: 4, tileId: 1, parentId: undefined, layout: {x: 0, y: 0, width: 1, height: 1}}])]
        expect(newItemForTile(9, folders, undefined)).toEqual(
            {itemId: 5, tileId: 9, parentId: undefined, layout: {x: 0, y: 0, width: 0, height: 0}})
    })

    it('hands out different ids once the previous element is part of the list', () => {
        const first = newItemForTile(1, [root()], undefined)
        const second = newItemForTile(2, [root([first])], undefined)
        expect(second.itemId).toBe(first.itemId + 1)
    })

    it('builds a folder linked to the routine, filled with the routine tiles', () => {
        const routines = [routine(3, 1)]
        const tiles = [tile(10, 3), tile(11, 3), tile(12, 9)]
        const folder = newFolderForRoutine(routines[0], [root()], tiles, routines, undefined)
        expect(folder).toMatchObject({routineId: 3, name: 'r3', color: '#111111', parentId: undefined})
        expect(folder.items.map(i => i.tileId)).toEqual([10, 11])
        expect(folder.layout).toEqual({x: 0, y: 0, width: 0, height: 0})
    })
})

describe('editing routines and pages', () => {
    it('renames and recolours only the routine asked for', () => {
        const routines = [routine(1, 1), routine(2, 1)]
        const updated = updateRoutine(routines, 2, {name: 'Neu', color: '#ff0000'})
        expect(updated[1]).toMatchObject({id: 2, name: 'Neu', color: '#ff0000', rootPageId: 1})
        expect(updated[0]).toBe(routines[0])
    })

    it('renames and recolours only the tile asked for, and keeps its routine', () => {
        const tiles = [tile(1, 4), tile(2, 4)]
        const updated = updateTile(tiles, 1, {name: 'Kaffee', color: '#ff0000'})
        expect(updated[0]).toMatchObject({id: 1, name: 'Kaffee', color: '#ff0000', rootRoutineId: 4})
        expect(updated[1]).toBe(tiles[1])
    })

    it('renames and recolours only the page asked for', () => {
        const pages = [page(1), page(2)]
        const updated = updatePage(pages, 1, {name: 'Work'})
        expect(updated[0]).toMatchObject({id: 1, name: 'Work', color: '#222222'})
        expect(updated[1]).toBe(pages[1])
    })

    it('deletes a page only when no routine is left on it', () => {
        const pages = [page(1), page(2)]
        const routines = [routine(7, 1)]
        expect(canDeletePage(1, routines)).toBe(false)
        expect(deletePage(pages, 1, routines)).toBe(pages)
        expect(canDeletePage(2, routines)).toBe(true)
        expect(deletePage(pages, 2, routines).map(p => p.id)).toEqual([1])
    })
})

describe('folderPathLabel', () => {
    const folder = (folderId: number, name: string, parentId?: number): HS3Folder =>
        ({folderId, name, color: '#123456', parentId, layout: {x: 0, y: 0, width: 1, height: 1}, items: []})

    it('names a folder by its way down from the homescreen', () => {
        const folders = [folder(1, 'Konsum'), folder(2, 'Getränke', 1), folder(3, 'Kaffee', 2)]
        expect(folderPathLabel(folders[0], folders)).toBe('Konsum')
        expect(folderPathLabel(folders[2], folders)).toBe('Konsum / Getränke / Kaffee')
    })

    it('does not leave a nameless folder as an empty gap', () => {
        const folders = [folder(1, '')]
        expect(folderPathLabel(folders[0], folders)).toBe('(unnamed)')
    })
})

describe('moving', () => {
    it('moves only the marked tiles into the routine, and leaves the others untouched', () => {
        const tiles = [tile(1, 1), tile(2, 1), tile(3, 2)]
        const moved = moveTilesToRoutine(tiles, new Set([2, 3]), 9)
        expect(moved.map(t => t.rootRoutineId)).toEqual([1, 9, 9])
        expect(moved[0]).toBe(tiles[0])
    })

    it('can move tiles to "Ohne Routine"', () => {
        expect(moveTilesToRoutine([tile(1, 4)], new Set([1]), 0)[0].rootRoutineId).toBe(0)
    })

    it('moves only the marked routines onto the page', () => {
        const routines = [routine(1, 1), routine(2, 1), routine(3, 2)]
        const moved = moveRoutinesToPage(routines, new Set([1, 3]), 5)
        expect(moved.map(r => r.rootPageId)).toEqual([5, 1, 5])
        expect(moved[1]).toBe(routines[1])
    })
})
