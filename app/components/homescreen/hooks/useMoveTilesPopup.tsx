import React from "react";
import {ScrollView, TouchableOpacity, View} from "react-native";
import {Text, TextInput} from "react-native-paper";
import {usePopup} from "@components/hooks/usePopup";
import {useHomescreenData} from "@components/homescreen/homescreen-data-context";
import {NewTargetForm} from "@homescreen/ui/components/new-target-form";
import {Page} from "@homescreen/types";

//"Ohne Routine": the App Drawer's catch-all for tiles with rootRoutineId 0
const UNCATEGORIZED_ROUTINE_ID = 0
const UNCATEGORIZED_NAME = "Ohne Routine"

type Props = {
    //how many tiles are being moved (only for the title)
    count: number
    onPick: (routineId: number, routineName: string) => void
    //"+ New routine…" inside a page: the caller creates it there and moves the tiles into it
    onCreateRoutine: (name: string, pageId: number) => void
    //"+ New page…": the caller creates it and hands it back, the picker steps into it
    onCreatePage: (name: string) => Page
    //page the picker starts in (the one the drawer is filtered to)
    defaultPageId?: number
}

//the picker's level: undefined = not navigated yet (starts in the default or only page),
//"root" = the list of pages, a number = inside that page
type Level = number | "root" | undefined
type Creating = "page" | "routine" | undefined

/**
 * The App Drawer's "Verschieben nach…": pick the routine the marked tiles should go to.
 * Pages > routines like the drawer, navigated by a breadcrumb; a new page and a new routine
 * inside it can be made on the way. Every routine is a target — including ones without tiles,
 * which the drawer itself hides. Typing a search flattens it to all routines. The caller does
 * the actual move, this only asks where to.
 */
export const useMoveTilesPopup = ({count, onPick, onCreateRoutine, onCreatePage, defaultPageId}: Props) => {
    const {routines, tiles, pages} = useHomescreenData()
    const [query, setQuery] = React.useState<string>("")
    const [level, setLevel] = React.useState<Level>(undefined)
    const [creating, setCreating] = React.useState<Creating>(undefined)
    //pages made in this popup: writing `pages` is applied a moment later, but the picker steps
    //into a new page right away
    const [madePages, setMadePages] = React.useState<Page[]>([])

    const close = () => {
        popup.setVisible(false)
        setQuery("")
        setLevel(undefined)
        setCreating(undefined)
        setMadePages([])
    }
    const pick = (routineId: number, routineName: string) => {
        close()
        onPick(routineId, routineName)
    }

    //each shared value read once per render, like the other popups
    const allRoutines = routines.value
    const allTiles = tiles.value
    const storedPages = pages.value
    const allPages = [...storedPages, ...madePages.filter(m => !storedPages.some(p => p.id === m.id))]
    const tileCountByRoutine = new Map<number, number>()
    for (const t of allTiles) tileCountByRoutine.set(t.rootRoutineId, (tileCountByRoutine.get(t.rootRoutineId) ?? 0) + 1)
    const routineCountByPage = new Map<number, number>()
    for (const r of allRoutines) routineCountByPage.set(r.rootPageId, (routineCountByPage.get(r.rootPageId) ?? 0) + 1)

    const startPageId = defaultPageId ?? (allPages.length === 1 ? allPages[0].id : undefined)
    const currentPageId = level === "root" ? undefined : (level ?? startPageId)
    const currentPage = allPages.find(p => p.id === currentPageId)

    const trimmed = query.trim().toLowerCase()
    const searching = trimmed !== ""
    const matches = (name: string) => name.toLowerCase().includes(trimmed)
    //searching looks through every routine; otherwise just the ones of the page we're in
    const routineResults = allRoutines.filter(r =>
        searching ? matches(r.name) : r.rootPageId === currentPage?.id)

    const chip = (key: string | number, label: string, color: string, onPress: () => void, dashed = false) => (
        <TouchableOpacity key={key} onPress={onPress}>
            <View style={{
                paddingHorizontal: 12, paddingVertical: 8,
                borderRadius: 10, borderWidth: 2, borderColor: color, borderStyle: dashed ? "dashed" : "solid",
            }}>
                <Text style={{color: dashed ? undefined : color, opacity: dashed ? 0.8 : 1, fontWeight: "600"}}>{label}</Text>
            </View>
        </TouchableOpacity>
    )
    const uncategorizedChip = chip("none", `${UNCATEGORIZED_NAME} (${tileCountByRoutine.get(UNCATEGORIZED_ROUTINE_ID) ?? 0})`,
        "gray", () => pick(UNCATEGORIZED_ROUTINE_ID, UNCATEGORIZED_NAME))

    //"Pages › Lifestyle": tapping "Pages" goes back up
    const breadcrumb = (
        <View style={{flexDirection: "row", alignItems: "center", gap: 6, minHeight: 40}}>
            <TouchableOpacity onPress={() => setLevel("root")} style={{minHeight: 40, justifyContent: "center"}}>
                <Text variant={"titleMedium"} style={{fontWeight: currentPage ? "400" : "700", opacity: currentPage ? 0.8 : 1}}>
                    Pages
                </Text>
            </TouchableOpacity>
            {currentPage && <>
                <Text variant={"titleMedium"} style={{opacity: 0.6}}>›</Text>
                <Text variant={"titleMedium"} numberOfLines={1} style={{fontWeight: "700", color: currentPage.color, flexShrink: 1}}>
                    {currentPage.name}
                </Text>
            </>}
        </View>
    )

    const popupContent = creating
        ? (<NewTargetForm title={creating === "page" ? "New page" : `New routine in ${currentPage?.name}`}
                          onSubmit={name => {
                              if (creating === "page") {
                                  const page = onCreatePage(name)
                                  setMadePages(m => [...m, page])
                                  setLevel(page.id)
                                  setCreating(undefined)
                              } else {
                                  const pageId = currentPage.id
                                  close()
                                  onCreateRoutine(name, pageId)
                              }
                          }}
                          onCancel={() => setCreating(undefined)}/>)
        : (<View style={{display: 'flex', flexDirection: 'column', gap: 12}}>
            <Text variant={"headlineSmall"}>
                {count === 1 ? "Move 1 tile to…" : `Move ${count} tiles to…`}
            </Text>

            <TextInput label={"Search"}
                       value={query}
                       onChangeText={text => setQuery(text)}/>

            {!searching && breadcrumb}

            <ScrollView style={{maxHeight: 320}}>
                <View style={{flexDirection: "row", flexWrap: "wrap", gap: 8}}>
                    {/*dashed: not a target yet, makes one (inside the current page, or a page)*/}
                    {!searching && (currentPage
                        ? chip("new-routine", "+ New routine…", "gray", () => setCreating("routine"), true)
                        : chip("new-page", "+ New page…", "gray", () => setCreating("page"), true))}
                    {/*at the top: the pages, to step into one*/}
                    {!searching && !currentPage && allPages.map(page =>
                        chip(`page-${page.id}`, `${page.name} (${routineCountByPage.get(page.id) ?? 0})`,
                            page.color, () => setLevel(page.id)))}
                    {/*in a page (or when searching): its routines, the targets*/}
                    {(searching || currentPage) && routineResults.map(routine =>
                        chip(`routine-${routine.id}`, `${routine.name} (${tileCountByRoutine.get(routine.id) ?? 0})`,
                            routine.color, () => pick(routine.id, routine.name)))}
                    {(!searching || matches(UNCATEGORIZED_NAME)) && uncategorizedChip}
                    {searching && routineResults.length === 0 && !matches(UNCATEGORIZED_NAME) && (
                        <Text style={{opacity: 0.6}}>No routines found.</Text>
                    )}
                </View>
            </ScrollView>
        </View>)
    const popup = usePopup({children: popupContent})

    return {
        visible: popup.visible,
        setVisible: popup.setVisible,
        component: popup.component,
    }
}
