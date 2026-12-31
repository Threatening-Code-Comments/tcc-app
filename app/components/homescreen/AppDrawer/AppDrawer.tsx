import React, {createContext, useContext, useEffect, useRef, useState} from "react";
import {Alert, FlatList, Keyboard, Pressable, ScrollView, StyleSheet, TextInput as NativeTextInput, ToastAndroid, TouchableOpacity, View} from "react-native";
import {Text, TextInput, useTheme} from "react-native-paper";
import Animated, {
    Extrapolation,
    interpolate,
    runOnJS,
    useAnimatedReaction,
    useAnimatedStyle,
    useSharedValue,
    withSpring
} from "react-native-reanimated";
import {Gesture, GestureDetector} from "react-native-gesture-handler";
import * as Haptics from "expo-haptics";
import {IconButton} from "@components/IconButton";
import {hideTooltip} from "@components/Tooltip";
import {getContrastColor} from "@components/Colors";
import {Page, Routine, Tile} from "@components/homescreen/types";
import {useHomescreenData} from "@components/homescreen/homescreen-data-context";
import {getAppDrawerDragPoint} from "@homescreen/util";
import {DRAWER_CANCEL_ZONE_HEIGHT} from "@homescreen/constants";
import {RemoveBadge} from "@homescreen/ui/components/remove-badge";
import {useCreateLibraryTilePopup} from "@homescreen/hooks/useCreateTileOrFolderPopup";
import {useMoveTilesPopup} from "@homescreen/hooks/useMoveTilesPopup";
import {useMoveRoutinesPopup} from "@homescreen/hooks/useMoveRoutinesPopup";
import {usePlaceTargetPopup} from "@homescreen/hooks/usePlaceTargetPopup";
import {useLibraryInfoPopup} from "@homescreen/hooks/useLibraryInfoPopup";
import {PlaceTarget} from "@components/homescreen/homescreen-data-context";
import {
    createPage,
    createRoutine,
    moveRoutinesToPage,
    moveTilesToRoutine
} from "@homescreen/crud/library";
import {Icon} from "@components/Icon";

//fixed column count rather than a fixed tile size — a fixed 88px tile plus gaps came out
//at 3 columns on narrower phones and 4 on wider ones. Tile size is derived from the
//measured content width instead, so it's always exactly 4.
const COLUMNS = 4
const GAP = 10
const FALLBACK_TILE_SIZE = 80
const TileSizeContext = createContext(FALLBACK_TILE_SIZE)
const UNCATEGORIZED = 0
const DRAWER_OPEN_HEIGHT = 560
//a tile only starts dragging after being held this long — an instant pan took every touch
//away from the list, so a full routine was barely scrollable without grabbing a tile
const TILE_DRAG_DELAY_MS = 350
//how far the finger has to move after the hold before it counts as a drag; letting go
//before that selects the tile instead (same hold-then-move split as the homescreen items)
const HOLD_MOVE_SLOP = 8
//after the hold, a finger that stays this long without moving marks the tile instead
const SELECT_STILL_MS = 150
//same as the cancel bar that takes its place while dragging a tile out
const DRAWER_CLOSED_HEIGHT = DRAWER_CANCEL_ZONE_HEIGHT
//a fling faster than this (px/s) decides open/close on its own, regardless of how far it got
const FLING_VELOCITY = 500
const SNAP_SPRING = {damping: 22, stiffness: 220, overshootClamping: true}
//sentinel for the "no routine" bucket, distinct from a real routine.id and from
//Tile.rootRoutineId's own UNCATEGORIZED (0) value used for tile-to-routine matching.
const UNCATEGORIZED_KEY = "uncategorized"

type RoutineGroup = { key: number | typeof UNCATEGORIZED_KEY, routine?: Routine, tiles: Tile[] }

/**
 * The tile library, browsable/searchable. One level of grouping (by routine), shown as
 * flat "folders" you tap into — not everything expanded inline at once. With hundreds of
 * tiles, a flat list alone isn't enough, but a second nested level (routines inside pages,
 * like the production app) would add more complexity than it's worth here. Search ignores
 * the grouping and flattens across everything, the same way "open + search" already
 * substitutes for page-level quick access.
 * Tiles drag out onto the homescreen; the edit toggle next to search switches to deleting
 * tiles from the library instead (the homescreen's own "×" only removes placements).
 */
export function AppDrawer() {
    const {
        tiles, routines, pages, folders, dragPreview, homescreenAreaBounds, appDrawerDrop,
        placeHandlers, pendingPlace, navigateToFolder
    } = useHomescreenData()
    const {colors} = useTheme()
    const [isOpen, setIsOpen] = useState(false)
    const [query, setQuery] = useState("")
    const [activeRoutine, setActiveRoutine] = useState<number | typeof UNCATEGORIZED_KEY | undefined>(undefined)
    //the page chip that narrows the routine overview; undefined = "Alle"
    const [activePage, setActivePage] = useState<number | undefined>(undefined)
    const [tileSize, setTileSize] = useState(FALLBACK_TILE_SIZE)
    const [isDeleteMode, setDeleteMode] = useState(false)

    //select mode: tapping a tile (or, in the routine overview, a routine) marks it — the
    //"Auswählen" button turns it on, and so does holding one still. The marked ones are kept
    //across routine changes and searches — that is what makes "collect, then move" possible —
    //and cleared when the drawer closes. Tiles and routines go to different places (a
    //routine, a page), so only one of the two kinds is marked at a time: marking the other
    //kind starts over.
    const [isSelectMode, setSelectMode] = useState(false)
    const [selectedIds, setSelectedIds] = useState<ReadonlySet<number>>(new Set())
    const [selectedRoutineIds, setSelectedRoutineIds] = useState<ReadonlySet<number>>(new Set())
    const toggleIn = (prev: ReadonlySet<number>, id: number) => {
        const next = new Set(prev)
        if (!next.delete(id)) next.add(id)
        return next
    }
    //a set that's already empty stays the same object, so that doesn't re-render for nothing
    const emptied = (prev: ReadonlySet<number>) => prev.size > 0 ? new Set<number>() : prev
    const toggleSelected = (tileId: number) => {
        setSelectMode(true)
        setSelectedRoutineIds(emptied)
        setSelectedIds(prev => toggleIn(prev, tileId))
    }
    const toggleSelectedRoutine = (routineId: number) => {
        setSelectMode(true)
        setSelectedIds(emptied)
        setSelectedRoutineIds(prev => toggleIn(prev, routineId))
    }
    //always a fresh Set, also when empty: the grids only re-render their tiles/cards when this
    //reference changes, and that is how they learn that select mode was turned on or off
    const clearSelection = () => {
        setSelectedIds(new Set())
        setSelectedRoutineIds(new Set())
    }
    const enterSelectMode = () => {
        setDeleteMode(false)
        clearSelection()
        setSelectMode(true)
    }
    const exitSelectMode = () => {
        clearSelection()
        setSelectMode(false)
    }

    //the real delete: the tiles leave the library, and every placement of them on the
    //homescreen goes with them — an item pointing at a tile that no longer exists is useless.
    const deleteTiles = (toDelete: Tile[]) => {
        const ids = new Set(toDelete.map(t => t.id))
        const placements = folders.value.flatMap(f => f.items).filter(i => ids.has(i.tileId)).length
        Alert.alert(
            toDelete.length === 1 ? `Delete "${toDelete[0].name}"?` : `Delete ${toDelete.length} tiles?`,
            placements > 0
                ? `They're also removed from the homescreen (${placements} placement(s)). This can't be undone.`
                : "This can't be undone.",
            [
                {text: "Cancel", style: "cancel"},
                {
                    text: "Delete", style: "destructive", onPress: () => {
                        folders.value = folders.value.map(f => ({...f, items: f.items.filter(i => !ids.has(i.tileId))}))
                        tiles.value = tiles.value.filter(t => !ids.has(t.id))
                        setSelectedIds(prev => new Set([...prev].filter(id => !ids.has(id))))
                    }
                },
            ]
        )
    }
    const deleteTile = (tile: Tile) => deleteTiles([tile])

    //moves the marked tiles into another routine. Only rootRoutineId changes, which the
    //persistence already writes; routine-linked folders on the homescreen follow by themselves
    //(see syncLinkedFolders), so a moved tile leaves the folder of its old routine.
    const moveSelectedTiles = (routineId: number, routineName: string) => {
        const ids = selectedIds
        tiles.value = moveTilesToRoutine(tiles.value, ids, routineId)
        ToastAndroid.show(
            `${ids.size} ${ids.size === 1 ? "tile" : "tiles"} → ${routineName}`, ToastAndroid.SHORT)
        exitSelectMode()
    }

    //"Platzieren": hands the marked tiles (or routines, as linked folders) to the creation flow
    //of the chosen level, which positions them one after the other, in the order they were
    //marked. The root takes them right away; a folder is opened first, and its level starts
    //on the request left in pendingPlace once it has mounted. The drawer gets out of the
    //way, and the selection is spent.
    const placeIn = (folderId: number | undefined) => {
        const targets: PlaceTarget[] = hasRoutineSelection
            ? [...selectedRoutineIds].map(routineId => ({routineId}))
            : [...selectedIds].map(tileId => ({tileId}))
        const handler = placeHandlers.current.get(folderId)
        if (handler) {
            handler(targets)
        } else if (folderId !== undefined && navigateToFolder.current) {
            pendingPlace.current = {folderId, targets}
            navigateToFolder.current(folderId)
        } else {
            ToastAndroid.show("Can't place right now", ToastAndroid.SHORT)
            return
        }
        exitSelectMode()
        close()
    }
    //with no folders there's nothing to choose, it goes onto the homescreen
    const placeSelected = () => {
        if (folders.value.some(f => f.folderId !== undefined)) placeTargetPopup.setVisible(true)
        else placeIn(undefined)
    }

    //"+ New page…" in the tile picker: just the page — the picker steps into it, so a routine
    //can be made there and the tiles moved into that
    const createPageForPicker = (name: string): Page => {
        const page = createPage(name, pages.value)
        pages.value = [...pages.value, page]
        return page
    }
    //"+ New routine…" inside a page of the tile picker: make it, and the marked tiles go
    //straight into it
    const createRoutineAndMoveTiles = (name: string, pageId: number) => {
        const routine = createRoutine(name, pageId, routines.value)
        routines.value = [...routines.value, routine]
        moveSelectedTiles(routine.id, routine.name)
    }

    //moves the marked routines onto another page, their tiles come along. Linked folders on
    //the homescreen don't care which page a routine is on (the sync doesn't know pages).
    const moveSelectedRoutines = (pageId: number, pageName: string) => {
        const ids = selectedRoutineIds
        routines.value = moveRoutinesToPage(routines.value, ids, pageId)
        ToastAndroid.show(
            `${ids.size} ${ids.size === 1 ? "routine" : "routines"} → ${pageName}`, ToastAndroid.SHORT)
        exitSelectMode()
    }
    const createPageAndMoveRoutines = (name: string) => {
        const page = createPage(name, pages.value)
        pages.value = [...pages.value, page]
        moveSelectedRoutines(page.id, page.name)
    }

    //a tile dragged out of the drawer is resolved by the root Homescreen, which runs it
    //through its normal drag (preview, pushing neighbours away, folder create/move-into).
    //Dropping back onto the drawer's cancel bar (or off-screen) cancels — a no-op.
    const handleDrop = (tile: Tile, absX: number, absY: number) => {
        const cancelled = !getAppDrawerDragPoint({x: absX, y: absY}, homescreenAreaBounds.value)
        const placed = appDrawerDrop.current?.(cancelled) ?? false
        if (placed) close() //placed it — get out of the way and show the result
    }

    //select mode ends by itself once the last marked element is unmarked (or deleted). Entering
    //it with the button starts empty on purpose, so it only counts after something was marked.
    const hadSelection = useRef(false)
    useEffect(() => {
        if (selectedIds.size > 0 || selectedRoutineIds.size > 0) {
            hadSelection.current = true
        } else if (hadSelection.current) {
            hadSelection.current = false
            setSelectMode(false)
        }
    }, [selectedIds, selectedRoutineIds])

    //a tooltip goes away with any interaction. Touches on buttons dismiss it by themselves
    //(see tooltipDismissTouchProps); gestures don't go through that, so everything the drawer
    //does is covered here: it opening/closing, a mode or selection change, navigating, searching
    useEffect(() => {
        hideTooltip()
    }, [isOpen, isSelectMode, isDeleteMode, selectedIds, selectedRoutineIds, activeRoutine, activePage, query])

    //bridges tiles/routines/pages changes (e.g. a new tile created elsewhere) into
    //a re-render, same pattern used throughout the homescreen for SharedValue-backed reads.
    const [, setRefreshTick] = useState(false)
    useAnimatedReaction(
        () => tiles.value.length + routines.value.length + pages.value.length,
        (current, previous) => {
            if (current !== previous) runOnJS(setRefreshTick)(t => !t)
        }, [tiles, routines, pages]
    )

    //the drawer's height is driven directly (drag, then spring to open/closed), isOpen only
    //decides whether the content is mounted: it goes true as soon as the drawer starts moving
    //up and back to false once it has fully settled closed.
    const drawerHeight = useSharedValue(DRAWER_CLOSED_HEIGHT)
    const dragStartHeight = useSharedValue(DRAWER_CLOSED_HEIGHT)

    const finishClose = () => {
        setIsOpen(false)
        setDeleteMode(false)
        exitSelectMode()
    }
    const animateTo = (open: boolean) => {
        if (open) setIsOpen(true)
        else {
            setDeleteMode(false)
            //every way of closing (arrow, clickaway, pull down, placing a tile) ends here —
            //a still-focused search field would otherwise leave the keyboard up
            Keyboard.dismiss()
        }
        drawerHeight.value = withSpring(open ? DRAWER_OPEN_HEIGHT : DRAWER_CLOSED_HEIGHT, SNAP_SPRING, finished => {
            if (finished && !open) runOnJS(finishClose)()
        })
    }
    const toggleModal = () => animateTo(!isOpen)
    const close = () => animateTo(false)
    const open = () => {
        if (!isOpen) animateTo(true)
    }

    //pull the header up to open, down to close — the height follows the finger, then snaps
    //to whichever end the fling points at (or the nearer one for a slow release). Vertical
    //only, so taps on the arrow / search field and horizontal cursor drags still go through.
    const headerDragGesture = Gesture.Pan()
        .activeOffsetY([-10, 10])
        .failOffsetX([-20, 20])
        .onStart(() => {
            dragStartHeight.value = drawerHeight.value
            runOnJS(setIsOpen)(true)
        })
        .onUpdate(e => {
            drawerHeight.value = Math.min(DRAWER_OPEN_HEIGHT, Math.max(DRAWER_CLOSED_HEIGHT,
                dragStartHeight.value - e.translationY))
        })
        .onEnd(e => {
            const shouldOpen = Math.abs(e.velocityY) > FLING_VELOCITY
                ? e.velocityY < 0
                : drawerHeight.value > (DRAWER_OPEN_HEIGHT + DRAWER_CLOSED_HEIGHT) / 2
            runOnJS(animateTo)(shouldOpen)
        })

    //collapsed, the search field doesn't take touches itself (a native TextInput would
    //swallow them and the whole bar should pull up) — a plain tap focuses it instead, which
    //opens the drawer. Moving further than a tap fails it and leaves the drag to the pan.
    const searchInputRef = useRef<NativeTextInput>(null)
    const focusSearch = () => searchInputRef.current?.focus()
    const searchTapGesture = Gesture.Tap()
        .maxDistance(10)
        .onEnd((_e, success) => {
            if (success) runOnJS(focusSearch)()
        })

    const allTiles = tiles.value
    const allRoutines = routines.value
    const matchesQuery = (t: Tile) => t.name.toLowerCase().includes(query.trim().toLowerCase())

    const isSearching = query.trim().length > 0
    const searchResults = isSearching ? allTiles.filter(matchesQuery) : []
    const nameMatches = (name: string) => name.toLowerCase().includes(query.trim().toLowerCase())

    const groups: RoutineGroup[] = [
        ...allRoutines.map((routine): RoutineGroup => ({
            key: routine.id,
            routine,
            tiles: allTiles.filter(t => t.rootRoutineId === routine.id)
        })),
        {key: UNCATEGORIZED_KEY, routine: undefined, tiles: allTiles.filter(t => t.rootRoutineId === UNCATEGORIZED)} as RoutineGroup,
    ].filter(g => g.tiles.length > 0)

    const activeGroup = groups.find(g => g.key === activeRoutine)

    //Pages are only a filter on the routine overview, never a level of their own, and the
    //chips appear only once there is more than one page — a fresh install stays flat. A page
    //that has gone away falls back to "Alle". "Ohne Routine" belongs to no page, so it only
    //shows under "Alle". Search and an opened routine ignore the filter on purpose.
    const allPages = pages.value
    const showPageChips = allPages.length > 1
    const pageFilter = showPageChips && allPages.some(p => p.id === activePage) ? activePage : undefined
    const overviewGroups = pageFilter === undefined
        ? groups
        : groups.filter(g => g.routine?.rootPageId === pageFilter)

    //The search finds pages and routines as well as tiles: they show above the tiles, and
    //opening one ends the search. Pages only count when chips exist (one page isn't shown),
    //and a routine without tiles is as hidden here as in the overview.
    const matchedPages = isSearching && showPageChips ? allPages.filter(p => nameMatches(p.name)) : []
    const matchedGroups = isSearching ? groups.filter(g => g.routine && nameMatches(g.routine.name)) : []
    const openFromSearch = (open: () => void) => {
        setQuery("")
        Keyboard.dismiss()
        open()
    }

    //a new tile goes into the routine that's open right now; from the routine overview or a
    //search there is none, so it lands in "Ohne Routine"
    const createTilePopup = useCreateLibraryTilePopup({
        rootRoutineId: activeGroup?.routine?.id ?? UNCATEGORIZED,
        routineName: activeGroup?.routine?.name,
    })
    const moveTilesPopup = useMoveTilesPopup({
        count: selectedIds.size, onPick: moveSelectedTiles,
        onCreateRoutine: createRoutineAndMoveTiles, onCreatePage: createPageForPicker,
        defaultPageId: pageFilter,
    })
    const moveRoutinesPopup = useMoveRoutinesPopup({
        count: selectedRoutineIds.size, onPick: moveSelectedRoutines, onCreate: createPageAndMoveRoutines,
    })

    const libraryInfoPopup = useLibraryInfoPopup()
    const openTilePopup = (tileId: number) => libraryInfoPopup.open({kind: "tile", id: tileId})
    const placeTargetPopup = usePlaceTargetPopup({
        count: selectedRoutineIds.size > 0 ? selectedRoutineIds.size : selectedIds.size, onPick: placeIn,
    })

    //what the select mode is about right now: routines in the overview, tiles everywhere else
    const isRoutineOverview = !isSearching && !activeGroup
    const hasRoutineSelection = selectedRoutineIds.size > 0
    const selectionCount = hasRoutineSelection ? selectedRoutineIds.size : selectedIds.size

    //hidden (not unmounted, so isOpen/activeRoutine/query all survive) while one of its own
    //tiles is being dragged — it's just in the way of seeing the homescreen underneath.
    //Dropping back into this same area (still there, just invisible) still cancels the drag.
    const drawerStyle = useAnimatedStyle(() => ({
        height: drawerHeight.value,
        opacity: dragPreview.value ? 0 : 1,
    }))
    //the clickaway dims in step with how far the drawer is pulled up
    const clickawayStyle = useAnimatedStyle(() => ({
        opacity: dragPreview.value ? 0 : interpolate(drawerHeight.value,
            [DRAWER_CLOSED_HEIGHT, DRAWER_OPEN_HEIGHT], [0, 1], Extrapolation.CLAMP),
    }))
    //shown in the drawer's place while dragging — the visible, discoverable version of the
    //same cancel zone getAppDrawerDragPoint checks (dropping anywhere in this bar cancels).
    const cancelBarStyle = useAnimatedStyle(() => ({
        opacity: dragPreview.value ? 1 : 0,
    }))
    //grows the button when the drag is actually hovering the cancel zone — the same
    //localY math getAppDrawerDragPoint uses to decide whether a drop there cancels.
    const cancelButtonStyle = useAnimatedStyle(() => {
        if (!dragPreview.value || !homescreenAreaBounds.value) return {transform: [{scale: 1}]}
        const localY = dragPreview.value.y - homescreenAreaBounds.value.y
        const hovering = localY > homescreenAreaBounds.value.height - DRAWER_CANCEL_ZONE_HEIGHT
        return {transform: [{scale: hovering ? 1.15 : 1}]}
    })

    return (
        <>
        {createTilePopup.component}
        {moveTilesPopup.component}
        {moveRoutinesPopup.component}
        {placeTargetPopup.component}
        {libraryInfoPopup.component}
        {/*clickaway: while open, a tap anywhere above the drawer closes it instead of
            reaching the homescreen underneath. Faded out along with the drawer while one of
            its tiles is dragged (the drag's own gesture keeps the touch either way).*/}
        {isOpen && (
            <Animated.View style={[StyleSheet.absoluteFill, {zIndex: 1998}, clickawayStyle]}>
                <Pressable style={{flex: 1, backgroundColor: 'rgba(0,0,0,0.2)'}} onPress={close}/>
            </Animated.View>
        )}
        <Animated.View
            pointerEvents="none"
            style={[{
                position: 'absolute',
                bottom: 0,
                left: 0,
                width: "100%",
                height: DRAWER_CANCEL_ZONE_HEIGHT,
                zIndex: 1999,
                alignItems: "center",
                justifyContent: "center",
            }, cancelBarStyle]}
        >
            <Animated.View style={[{
                paddingHorizontal: 28,
                paddingVertical: 14,
                borderRadius: 24,
                backgroundColor: colors.errorContainer,
                borderWidth: 2,
                borderColor: colors.error,
            }, cancelButtonStyle]}>
                <Text style={{color: colors.onErrorContainer, fontWeight: "700"}}>Abbrechen</Text>
            </Animated.View>
        </Animated.View>
        <Animated.View
            style={[{
                position: 'absolute',
                bottom: 0,
                left: 0,
                width: "100%",
                zIndex: 2000,
                overflow: "hidden",
                borderTopLeftRadius: 16,
                borderTopRightRadius: 16,
                backgroundColor: colors.elevation.level2,
                elevation: 8,
            }, drawerStyle]}
        >
            {/*header: grab handle + expand arrow + search, always visible — also the drag
                area for pulling the drawer open/closed. Focusing (or typing into) the search
                opens the drawer, so searching works straight from the collapsed bar.*/}
            <GestureDetector gesture={headerDragGesture}>
                <View style={{paddingHorizontal: 12, paddingBottom: 12}}>
                    <View style={{alignItems: "center", paddingVertical: 6}}>
                        <View style={{width: 36, height: 4, borderRadius: 2, backgroundColor: colors.onSurfaceVariant, opacity: 0.4}}/>
                    </View>
                    <View style={{flexDirection: "row", alignItems: "center", gap: 8}}>
                        <IconButton iconName={isOpen ? "arrowDown" : "arrowUp"} type={"transparent"}
                                    tooltip={isOpen ? "Drawer schließen" : "Drawer öffnen"}
                                    onPress={toggleModal}/>
                        <GestureDetector gesture={searchTapGesture}>
                        <View style={{flex: 1}} pointerEvents={isOpen ? "auto" : "box-only"}>
                        <TextInput
                            ref={searchInputRef}
                            mode="outlined"
                            dense
                            outlineStyle={{borderRadius: 24}}
                            placeholder="Tiles suchen..."
                            //a way to empty the search without selecting its text first
                            right={query.length > 0 ? <TextInput.Icon icon="close" onPress={() => setQuery("")}/> : undefined}
                            value={query}
                            onChangeText={text => {
                                setQuery(text)
                                open()
                            }}
                            onFocus={open}
                        />
                        </View>
                        </GestureDetector>
                    </View>
                    {/*action row under the search: the drawer's modes. In select mode the same
                        row turns into the bulk actions ("Verschieben nach…" joins here), so
                        nothing shifts when marking starts.*/}
                    {isOpen && (
                        <View style={{flexDirection: "row", alignItems: "center", gap: 8, marginTop: 8}}>
                            {isSelectMode ? <>
                                {/*short on purpose: count + three actions + ✕ have to fit one row*/}
                                <Text variant="titleMedium" numberOfLines={1} style={{flex: 1}}>
                                    {hasRoutineSelection ? `${selectionCount} Routinen`
                                        : selectionCount > 0 ? `${selectionCount} gewählt`
                                            : "Antippen"}
                                </Text>
                                <IconButton iconName={"place"} type={"transparent"} tooltip={"Auf Homescreen platzieren"}
                                            disabled={selectionCount === 0} onPress={placeSelected}/>
                                <IconButton iconName={"moveToFolder"} type={"transparent"} tooltip={"Verschieben nach…"}
                                            disabled={selectionCount === 0}
                                            onPress={() => (hasRoutineSelection ? moveRoutinesPopup : moveTilesPopup).setVisible(true)}/>
                                {/*deleting routines (with their tiles) is left out for now*/}
                                {!hasRoutineSelection && (
                                    <IconButton iconName={"delete"} type={"error"} tooltip={"Löschen"}
                                                disabled={selectionCount === 0}
                                                onPress={() => deleteTiles(allTiles.filter(t => selectedIds.has(t.id)))}/>
                                )}
                                <IconButton iconName={"close"} type={"transparent"} tooltip={"Auswahl beenden"}
                                            onPress={exitSelectMode}/>
                            </> : isDeleteMode ? (
                                <IconButton iconName={"close"} text={"Fertig"} type={"error"}
                                            onPress={() => setDeleteMode(false)}/>
                            ) : <>
                                <IconButton iconName={"add"} text={"Neu"} type={"transparent"}
                                            onPress={() => createTilePopup.setVisible(true)}/>
                                <IconButton iconName={"select"} text={"Auswählen"} type={"transparent"}
                                            onPress={enterSelectMode}/>
                                <IconButton iconName={"delete"} text={"Löschen"} type={"transparent"}
                                            onPress={() => {
                                                exitSelectMode()
                                                setDeleteMode(true)
                                            }}/>
                            </>}
                        </View>
                    )}
                </View>
            </GestureDetector>

            {isOpen && (
                <View style={{flex: 1, paddingHorizontal: 12}}>
                    <TileSizeContext.Provider value={tileSize}>
                    {(() => {
                        //tile size still measured off the container's own width — a plain
                        //View onLayout, shared by whichever of the three views below mounts.
                        const measureTileSize = (width: number) => {
                            const size = Math.floor((width - GAP * (COLUMNS - 1)) / COLUMNS)
                            if (size > 0 && size !== tileSize) setTileSize(size)
                        }
                        const onLayout = e => measureTileSize(e.nativeEvent.layout.width)

                        if (isSearching) {
                            const found = matchedPages.length + matchedGroups.length
                            const header = found > 0 ? (
                                <View>
                                    {matchedPages.length > 0 && (
                                        <PageChips pages={matchedPages} active={pageFilter} withAll={false}
                                                   onSelect={pageId => openFromSearch(() => {
                                                       setActiveRoutine(undefined)
                                                       setActivePage(pageId)
                                                   })}/>
                                    )}
                                    {matchedGroups.length > 0 && (
                                        <RoutineGrid groups={matchedGroups}
                                                     onSelect={key => openFromSearch(() => setActiveRoutine(key))}
                                                     selectMode={isSelectMode} selectedIds={selectedRoutineIds}
                                                     onToggleSelect={toggleSelectedRoutine}/>
                                    )}
                                </View>
                            ) : undefined
                            return <TileGrid tiles={searchResults} header={header}
                                              emptyLabel={found > 0 ? undefined : "Nichts gefunden."}
                                              onOpenTile={openTilePopup}
                                              dragPreview={dragPreview} onDrop={handleDrop}
                                              selectMode={isSelectMode} selectedIds={selectedIds} onToggleSelect={toggleSelected}
                                              onDelete={isDeleteMode ? deleteTile : undefined} onLayout={onLayout}/>
                        }
                        if (activeGroup) {
                            const routineId = activeGroup.routine?.id
                            const header = (
                                <View style={{flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 8}}>
                                    {/*a full-width, 52 px high target: this is how you leave the routine*/}
                                    <TouchableOpacity onPress={() => setActiveRoutine(undefined)}
                                                      style={{flexDirection: "row", alignItems: "center", gap: 10, minHeight: 52, flex: 1}}>
                                        <Icon iconName={"back"} iconSize={30}/>
                                        <Text variant="titleLarge" numberOfLines={1} style={{flex: 1}}>
                                            {activeGroup.routine?.name ?? "Ohne Routine"}
                                        </Text>
                                    </TouchableOpacity>
                                    {/*"Ohne Routine" isn't a routine, there's nothing to show or edit*/}
                                    {routineId !== undefined && (
                                        <IconButton iconName={"info"} type={"transparent"} tooltip={"Routinen-Info"}
                                                    onPress={() => libraryInfoPopup.open({kind: "routine", id: routineId})}/>
                                    )}
                                </View>
                            )
                            return <TileGrid tiles={activeGroup.tiles} dragPreview={dragPreview} onDrop={handleDrop}
                                              onOpenTile={openTilePopup}
                                              selectMode={isSelectMode} selectedIds={selectedIds} onToggleSelect={toggleSelected}
                                              onDelete={isDeleteMode ? deleteTile : undefined} header={header} onLayout={onLayout}/>
                        }
                        //~20 routines max, cheap TouchableOpacity items — a plain ScrollView
                        //is fine here, unlike the (up to 180+) individually pan-gesture-wrapped
                        //tiles above, which need a FlatList's windowing to not overwhelm the
                        //gesture handler with hundreds of simultaneously mounted recognizers.
                        return (
                            <ScrollView style={{flex: 1}} onLayout={onLayout}>
                                {showPageChips && (
                                    <PageChips pages={allPages} active={pageFilter} onSelect={setActivePage}
                                               onInfo={pageId => libraryInfoPopup.open({kind: "page", id: pageId})}/>
                                )}
                                <RoutineGrid groups={overviewGroups} onSelect={setActiveRoutine}
                                             selectMode={isSelectMode} selectedIds={selectedRoutineIds}
                                             onToggleSelect={toggleSelectedRoutine}/>
                            </ScrollView>
                        )
                    })()}
                    </TileSizeContext.Provider>
                </View>
            )}
        </Animated.View>
        </>
    )
}

//the "marked" tick in a card's top-right corner: a disc in `color` with the tick in `checkColor`
const CheckBadge = ({color, checkColor}: { color: string, checkColor: string }) => (
    <View style={{
        position: "absolute", top: 4, right: 4,
        width: 20, height: 20, borderRadius: 10,
        backgroundColor: color,
        alignItems: "center", justifyContent: "center",
    }}>
        <Text style={{color: checkColor, fontSize: 13, fontWeight: "800", lineHeight: 16}}>✓</Text>
    </View>
)

//"Alle | <page> | <page> …" above the routine overview. The selected chip is filled with its
//page's colour (the same colour language as the routines below), the others are outlined.
const PageChips = ({pages, active, onSelect, onInfo, withAll = true}: {
    pages: Page[]
    active: number | undefined
    onSelect: (pageId: number | undefined) => void
    //an ⓘ after the chips that opens the selected page (nothing selected, no ⓘ)
    onInfo?: (pageId: number) => void
    //the "Alle" chip (not among search results, where it would match nothing)
    withAll?: boolean
}) => {
    const {colors} = useTheme()
    const chip = (key: string, label: string, color: string, selected: boolean, onPress: () => void) => (
        <TouchableOpacity key={key} onPress={onPress}>
            <View style={{
                paddingHorizontal: 16, minHeight: 40, justifyContent: "center",
                borderRadius: 20, borderWidth: 2, borderColor: color,
                backgroundColor: selected ? color : "transparent",
            }}>
                <Text style={{color: selected ? getContrastColor(color) : color, fontWeight: "600"}}>{label}</Text>
            </View>
        </TouchableOpacity>
    )
    return (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}
                    style={{flexGrow: 0, marginBottom: 12}} contentContainerStyle={{gap: 8, alignItems: "center"}}>
            {withAll && chip("all", "Alle", colors.onSurfaceVariant, active === undefined, () => onSelect(undefined))}
            {pages.map(p => chip(String(p.id), p.name, p.color, active === p.id, () => onSelect(p.id)))}
            {onInfo && active !== undefined && (
                <IconButton iconName={"info"} type={"transparent"} tooltip={"Page-Info"} onPress={() => onInfo(active)}/>
            )}
        </ScrollView>
    )
}

//Routines are organizational "folders", not content — shown as an outline (base surface
//fill, colored stroke + text) so they read as distinct from the filled, color-coded tiles
//they contain.
const RoutineGrid = ({groups, onSelect, selectMode, selectedIds, onToggleSelect}: {
    groups: RoutineGroup[]
    onSelect: (key: number | typeof UNCATEGORIZED_KEY) => void
} & SelectProps) => {
    const {colors} = useTheme()
    const tileSize = useContext(TileSizeContext)

    return (
        <View style={{flexDirection: "row", flexWrap: "wrap", gap: GAP, paddingBottom: 12}}>
            {groups.map(group => {
                const color = group.routine?.color ?? colors.onSurfaceVariant
                const routineId = group.routine?.id
                //"Ohne Routine" isn't a routine: it can be opened but never marked or moved
                const markable = routineId !== undefined
                const selected = markable && !!selectedIds?.has(routineId)
                return (
                    <TouchableOpacity key={group.key}
                                      //in select mode a tap marks instead of opening; holding a routine
                                      //marks it too (and turns select mode on), like holding a tile still
                                      onPress={() => {
                                          if (!selectMode) onSelect(group.key)
                                          else if (markable) onToggleSelect?.(routineId)
                                      }}
                                      onLongPress={() => {
                                          if (!markable || !onToggleSelect) return
                                          Haptics.selectionAsync()
                                          onToggleSelect(routineId)
                                      }}
                                      delayLongPress={TILE_DRAG_DELAY_MS}>
                        <View style={{
                            width: tileSize, height: tileSize,
                            backgroundColor: selected ? color : colors.elevation.level3,
                            borderRadius: 12,
                            borderWidth: 2,
                            borderColor: color,
                            alignItems: 'center', justifyContent: 'center',
                            padding: 6,
                            opacity: selectMode && !markable ? 0.4 : 1,
                        }}>
                            <Text style={{
                                color: selected ? getContrastColor(color) : color,
                                fontSize: 13, fontWeight: "600", textAlign: 'center'
                            }} numberOfLines={2}>
                                {group.routine?.name ?? "Ohne Routine"}
                            </Text>
                            <Text style={{color: selected ? getContrastColor(color) : color, fontSize: 11, opacity: 0.8}}>
                                {group.tiles.length}
                            </Text>
                            {selected && <CheckBadge color={getContrastColor(color)} checkColor={color}/>}
                        </View>
                    </TouchableOpacity>
                )
            })}
            {groups.length === 0 && (
                <Text style={{opacity: 0.6}}>Keine Tiles vorhanden.</Text>
            )}
        </View>
    )
}

type DragProps = {
    dragPreview: ReturnType<typeof useHomescreenData>["dragPreview"]
    onDrop: (tile: Tile, absX: number, absY: number) => void
}

type DeleteProps = {
    //set = delete mode: tiles show an "×" and aren't draggable
    onDelete?: (tile: Tile) => void
}

type SelectProps = {
    //holding a tile still marks it; in select mode a plain tap toggles tiles too
    selectMode?: boolean
    selectedIds?: ReadonlySet<number>
    onToggleSelect?: (tileId: number) => void
    //outside select mode a plain tap opens the tile's popup
    onOpenTile?: (tileId: number) => void
}

//a routine can hold 50+ tiles, and a broad search can match all of them at once — each
//AppDrawerTile carries its own GestureDetector/Pan recognizer, and mounting hundreds of
//those simultaneously (as the previous plain View+map inside a ScrollView did) overwhelms
//react-native-gesture-handler. FlatList only ever mounts what's near the viewport.
const TileGrid = ({tiles, emptyLabel, dragPreview, onDrop, onDelete, selectMode, selectedIds, onToggleSelect, onOpenTile, header, onLayout}: {
    tiles: Tile[], emptyLabel?: string, header?: React.ReactNode, onLayout?: (e: any) => void
} & Partial<DragProps> & DeleteProps & SelectProps) => (
    <FlatList
        style={{flex: 1}}
        onLayout={onLayout}
        data={tiles}
        //renderItem closes over the selection, which FlatList doesn't see as a data change
        extraData={selectedIds}
        keyExtractor={tile => String(tile.id)}
        numColumns={COLUMNS}
        columnWrapperStyle={{gap: GAP}}
        contentContainerStyle={{gap: GAP, paddingBottom: 12}}
        ListHeaderComponent={header as any}
        renderItem={({item}) => <AppDrawerTile tile={item} dragPreview={dragPreview} onDrop={onDrop} onDelete={onDelete}
                                               selected={!!selectedIds?.has(item.id)} selectionActive={!!selectMode}
                                               onToggleSelect={onToggleSelect} onOpenTile={onOpenTile}/>}
        ListEmptyComponent={!!emptyLabel ? <Text style={{opacity: 0.6}}>{emptyLabel}</Text> : null}
    />
)

const AppDrawerTile = ({tile, dragPreview, onDrop, onDelete, selected, selectionActive, onToggleSelect, onOpenTile}: {
    tile: Tile, selected?: boolean, selectionActive?: boolean
} & Partial<DragProps> & DeleteProps & SelectProps) => {
    const contrastColor = getContrastColor(tile.color)
    const tileSize = useContext(TileSizeContext)

    //After the hold the finger either moves (drag) or stays put (marks the tile, no need to
    //let go). The drag preview only shows once it moves; a mark that was already made is
    //final for this touch — moving afterwards doesn't start a drag.
    const isHolding = useSharedValue(false)
    const isDragActive = useSharedValue(false)
    const hasSelected = useSharedValue(false)
    const selectTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
    const disarmSelect = () => clearTimeout(selectTimer.current)
    const armSelect = () => {
        disarmSelect()
        selectTimer.current = setTimeout(() => {
            hasSelected.value = true
            Haptics.selectionAsync()
            onToggleSelect?.(tile.id)
        }, SELECT_STILL_MS)
    }
    useEffect(() => disarmSelect, [])

    const dragGesture = Gesture.Pan()
        .activateAfterLongPress(TILE_DRAG_DELAY_MS)
        .onStart(() => {
            isHolding.value = true
            runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Medium)
            if (onToggleSelect) runOnJS(armSelect)()
        })
        .onUpdate((e) => {
            if (hasSelected.value) return
            if (!isDragActive.value) {
                if (!isHolding.value || Math.hypot(e.translationX, e.translationY) < HOLD_MOVE_SLOP) return
                isHolding.value = false
                isDragActive.value = true
                runOnJS(disarmSelect)()
            }
            if (dragPreview) dragPreview.value = {tile, x: e.absoluteX, y: e.absoluteY}
        })
        .onEnd((e) => {
            if (!isDragActive.value) return
            if (dragPreview) dragPreview.value = undefined
            if (onDrop) runOnJS(onDrop)(tile, e.absoluteX, e.absoluteY)
        })
        .onFinalize(() => {
            isHolding.value = false
            isDragActive.value = false
            hasSelected.value = false
            runOnJS(disarmSelect)()
        })
    //a plain tap: in select mode it marks/unmarks, otherwise it opens the tile's popup —
    //fires only if the pan above let go before its hold (the Exclusive below)
    const tapGesture = Gesture.Tap()
        .onEnd((_e, success) => {
            if (!success) return
            if (selectionActive) {
                if (onToggleSelect) runOnJS(onToggleSelect)(tile.id)
            } else if (onOpenTile) {
                runOnJS(onOpenTile)(tile.id)
            }
        })

    const content = (
        <View style={{
            width: tileSize, height: tileSize,
            backgroundColor: tile.color,
            borderRadius: 12,
            borderWidth: 3,
            borderColor: selected ? contrastColor : "transparent",
            alignItems: 'center', justifyContent: 'center',
            padding: 6,
        }}>
            <Text style={{color: contrastColor, fontSize: 13, fontWeight: "600", textAlign: 'center'}} numberOfLines={2}>
                {tile.name}
            </Text>
            {selected && <CheckBadge color={contrastColor} checkColor={tile.color}/>}
            {onDelete && <RemoveBadge inset onPress={() => onDelete(tile)}/>}
        </View>
    )

    if (onDelete) return content
    return (dragPreview && onDrop)
        ? <GestureDetector gesture={Gesture.Exclusive(dragGesture, tapGesture)}>{content}</GestureDetector>
        : content
}
