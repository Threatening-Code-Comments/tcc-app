import React from "react";
import {Alert, ScrollView, TouchableOpacity, View} from "react-native";
import {Text, TextInput} from "react-native-paper";
import {usePopup} from "@components/hooks/usePopup";
import {IconButton} from "@components/IconButton";
import {useHomescreenData} from "@components/homescreen/homescreen-data-context";
import {canDeletePage, deletePage, updatePage, updateRoutine} from "@homescreen/crud/library";
import {ColorSwatches} from "@homescreen/ui/components/color-swatches";
import {TileDetails} from "@homescreen/ui/components/tile-details";

export type LibraryTarget =
    | { kind: "routine" | "page", id: number }
    //`from`: the routine whose tile list it was opened from, for the way back
    | { kind: "tile", id: number, from?: number }

/**
 * The App Drawer's popup for a tile, a routine or a page: what it is (info), and from there
 * its edit mode. A routine lists its tiles (collapsed at first), and a tile of that list opens
 * in the same popup with a way back. A page that has no routines can be deleted. Moving a
 * routine to another page is done with "Verschieben" in the select mode, not here.
 */
export const useLibraryInfoPopup = () => {
    const {routines, pages, tiles} = useHomescreenData()
    const [target, setTarget] = React.useState<LibraryTarget | undefined>(undefined)
    const [editing, setEditing] = React.useState(false)
    const [tilesOpen, setTilesOpen] = React.useState(false)
    const [name, setName] = React.useState("")
    const [color, setColor] = React.useState("")

    //from outside: a fresh popup
    const open = (t: LibraryTarget) => {
        setTarget(t)
        setEditing(false)
        setTilesOpen(false)
        popup.setVisible(true)
    }
    //inside the popup (routine ⇄ one of its tiles): the tile list stays as it was left
    const navigate = (t: LibraryTarget) => {
        setTarget(t)
        setEditing(false)
    }
    const close = () => {
        popup.setVisible(false)
        setEditing(false)
    }

    //each shared value read once per render, like the other popups
    const allRoutines = routines.value
    const allPages = pages.value
    const allTiles = tiles.value

    const routine = target?.kind === "routine" ? allRoutines.find(r => r.id === target.id) : undefined
    const page = target?.kind === "page" ? allPages.find(p => p.id === target.id) : undefined
    const entity = routine ?? page

    const startEditing = () => {
        setName(entity.name)
        setColor(entity.color)
        setEditing(true)
    }
    const save = () => {
        const patch = {name: name.trim(), color}
        if (routine) routines.value = updateRoutine(allRoutines, routine.id, patch)
        else pages.value = updatePage(allPages, page.id, patch)
        setEditing(false)
    }
    const removePage = () => {
        Alert.alert(`Delete "${page.name}"?`, "This can't be undone.", [
            {text: "Cancel", style: "cancel"},
            {
                text: "Delete", style: "destructive", onPress: () => {
                    pages.value = deletePage(allPages, page.id, allRoutines)
                    close()
                }
            },
        ])
    }

    let popupContent: React.ReactNode = null
    if (target?.kind === "tile") {
        //opened from a routine's tile list: "‹ routine" goes back to it
        const from = target.from !== undefined ? allRoutines.find(r => r.id === target.from) : undefined
        popupContent = (
            <TileDetails tileId={target.id}
                         back={from && {label: from.name, onPress: () => navigate({kind: "routine", id: from.id})}}/>
        )
    } else if (entity) {
        const kindLabel = routine ? "Routine" : "Page"
        const routineTiles = routine ? allTiles.filter(t => t.rootRoutineId === routine.id) : []
        //the facts: where a routine sits and how big it is
        const facts = routine
            ? [
                `Page: ${allPages.find(p => p.id === routine.rootPageId)?.name ?? "–"}`,
                `${routineTiles.length} tiles`,
            ]
            : (() => {
                const pageRoutines = allRoutines.filter(r => r.rootPageId === page.id)
                const routineIds = new Set(pageRoutines.map(r => r.id))
                return [
                    `${pageRoutines.length} routines`,
                    `${allTiles.filter(t => routineIds.has(t.rootRoutineId)).length} tiles`,
                ]
            })()

        popupContent = editing
            ? (<View style={{flexDirection: "column", gap: 16}}>
                <Text variant={"headlineSmall"}>Edit {kindLabel.toLowerCase()}</Text>

                <TextInput label={"Name"} value={name} autoFocus onChangeText={setName}/>

                <ColorSwatches original={entity.color} selected={color} onSelect={setColor}/>

                <View style={{flexDirection: "row", justifyContent: "space-around"}}>
                    <IconButton iconName={"save"} text={"Save"} disabled={name.trim() === ""} onPress={save}/>
                    <IconButton iconName={"close"} text={"Cancel"} type={"error"} onPress={() => setEditing(false)}/>
                </View>

                {page && (canDeletePage(page.id, allRoutines)
                    ? <IconButton iconName={"delete"} text={"Delete page"} type={"error"} onPress={removePage}/>
                    : <Text style={{opacity: 0.6}}>Move its routines to another page to delete it.</Text>)}
            </View>)
            : (<View style={{flexDirection: "column", gap: 16}}>
                <View style={{flexDirection: "row", alignItems: "center", gap: 12}}>
                    <View style={{width: 28, height: 28, borderRadius: 8, backgroundColor: entity.color}}/>
                    <Text variant={"headlineSmall"} numberOfLines={2} style={{flex: 1}}>{entity.name}</Text>
                </View>
                <View style={{gap: 4}}>
                    <Text style={{opacity: 0.6}}>{kindLabel}</Text>
                    {facts.map(fact => <Text key={fact}>{fact}</Text>)}
                </View>

                {/*a routine's tiles, folded away until asked for (there can be 50)*/}
                {routine && routineTiles.length > 0 && (<>
                    <TouchableOpacity onPress={() => setTilesOpen(o => !o)}
                                      style={{flexDirection: "row", alignItems: "center", gap: 6, minHeight: 36}}>
                        <Text style={{fontWeight: "700"}}>{tilesOpen ? "▾" : "▸"} Tiles ({routineTiles.length})</Text>
                    </TouchableOpacity>
                    {tilesOpen && (
                        <ScrollView style={{maxHeight: 220}} nestedScrollEnabled>
                            {routineTiles.map(t => (
                                <TouchableOpacity key={t.id}
                                                  onPress={() => navigate({kind: "tile", id: t.id, from: routine.id})}
                                                  style={{flexDirection: "row", alignItems: "center", gap: 10, minHeight: 40}}>
                                    <View style={{width: 16, height: 16, borderRadius: 4, backgroundColor: t.color}}/>
                                    <Text numberOfLines={1} style={{flex: 1}}>{t.name}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    )}
                </>)}

                <IconButton iconName={"edit"} text={"Edit"} onPress={startEditing}/>
            </View>)
    }
    const popup = usePopup({children: popupContent})

    return {
        open,
        visible: popup.visible,
        component: popup.component,
    }
}
