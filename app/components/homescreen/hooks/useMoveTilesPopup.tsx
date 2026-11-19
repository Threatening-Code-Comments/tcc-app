import React from "react";
import {ScrollView, TouchableOpacity, View} from "react-native";
import {Text, TextInput} from "react-native-paper";
import {usePopup} from "@components/hooks/usePopup";
import {useHomescreenData} from "@components/homescreen/homescreen-data-context";
import {NewTargetForm} from "@homescreen/ui/components/new-target-form";

//"Ohne Routine": the App Drawer's catch-all for tiles with rootRoutineId 0
const UNCATEGORIZED_ROUTINE_ID = 0
const UNCATEGORIZED_NAME = "Ohne Routine"

type Props = {
    //how many tiles are being moved (only for the title)
    count: number
    onPick: (routineId: number, routineName: string) => void
    //"+ Neue Routine…": the caller creates it (on `pageId`) and moves the tiles into it
    onCreate: (name: string, pageId: number | undefined) => void
    //page a new routine is preselected for (the one the drawer is filtered to)
    defaultPageId?: number
}

/**
 * The App Drawer's "Verschieben nach…": pick the routine the marked tiles should go to.
 * Every routine is a target — including ones without tiles, which the drawer itself hides —
 * plus "Ohne Routine" and "+ Neue Routine…". The caller does the actual move, this only asks.
 */
export const useMoveTilesPopup = ({count, onPick, onCreate, defaultPageId}: Props) => {
    const {routines, tiles, pages} = useHomescreenData()
    const [query, setQuery] = React.useState<string>("")
    const [creating, setCreating] = React.useState(false)

    const close = () => {
        popup.setVisible(false)
        setQuery("")
        setCreating(false)
    }
    const pick = (routineId: number, routineName: string) => {
        close()
        onPick(routineId, routineName)
    }

    //each shared value read once per render, like the other popups
    const allRoutines = routines.value
    const allTiles = tiles.value
    const allPages = pages.value
    const tileCountByRoutine = new Map<number, number>()
    for (const t of allTiles) tileCountByRoutine.set(t.rootRoutineId, (tileCountByRoutine.get(t.rootRoutineId) ?? 0) + 1)

    const trimmed = query.trim().toLowerCase()
    const matches = (name: string) => name.toLowerCase().includes(trimmed)
    const routineResults = allRoutines.filter(r => matches(r.name))

    const popupContent = creating
        ? (<NewTargetForm title={"New routine"} pages={allPages} defaultPageId={defaultPageId}
                          onSubmit={(name, pageId) => {
                              close()
                              onCreate(name, pageId)
                          }}
                          onCancel={() => setCreating(false)}/>)
        : (<View style={{display: 'flex', flexDirection: 'column', gap: 16}}>
            <Text variant={"headlineSmall"}>
                {count === 1 ? "Move 1 tile to…" : `Move ${count} tiles to…`}
            </Text>

            <TextInput label={"Search"}
                       value={query}
                       onChangeText={text => setQuery(text)}/>

            <ScrollView style={{maxHeight: 360}}>
                <View style={{flexDirection: "row", flexWrap: "wrap", gap: 8}}>
                    {/*dashed: not a target yet, makes one and moves the tiles into it*/}
                    <TouchableOpacity onPress={() => setCreating(true)}>
                        <View style={{
                            paddingHorizontal: 12, paddingVertical: 8,
                            borderRadius: 10, borderWidth: 2, borderStyle: "dashed", borderColor: "gray",
                        }}>
                            <Text style={{opacity: 0.8, fontWeight: "600"}}>+ New routine…</Text>
                        </View>
                    </TouchableOpacity>
                    {/*outlined like the App Drawer's routine folders, to read as "a group"*/}
                    {routineResults.map(routine => (
                        <TouchableOpacity key={routine.id} onPress={() => pick(routine.id, routine.name)}>
                            <View style={{
                                paddingHorizontal: 12, paddingVertical: 8,
                                borderRadius: 10,
                                borderWidth: 2,
                                borderColor: routine.color,
                            }}>
                                <Text style={{color: routine.color, fontWeight: "600"}}>
                                    {routine.name} ({tileCountByRoutine.get(routine.id) ?? 0})
                                </Text>
                            </View>
                        </TouchableOpacity>
                    ))}
                    {matches(UNCATEGORIZED_NAME) && (
                        <TouchableOpacity onPress={() => pick(UNCATEGORIZED_ROUTINE_ID, UNCATEGORIZED_NAME)}>
                            <View style={{
                                paddingHorizontal: 12, paddingVertical: 8,
                                borderRadius: 10,
                                borderWidth: 2,
                                borderColor: "gray",
                            }}>
                                <Text style={{opacity: 0.8, fontWeight: "600"}}>
                                    {UNCATEGORIZED_NAME} ({tileCountByRoutine.get(UNCATEGORIZED_ROUTINE_ID) ?? 0})
                                </Text>
                            </View>
                        </TouchableOpacity>
                    )}
                    {routineResults.length === 0 && !matches(UNCATEGORIZED_NAME) && (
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
