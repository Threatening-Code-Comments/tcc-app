import {createPage, createRoutine, moveRoutinesToPage, moveTilesToRoutine} from '@homescreen/crud/library';
import {Page, Routine, Tile} from '@components/homescreen/types';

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
