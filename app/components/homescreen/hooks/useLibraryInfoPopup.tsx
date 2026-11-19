import React from "react";
import {Alert, TouchableOpacity, View} from "react-native";
import {Text, TextInput} from "react-native-paper";
import {usePopup} from "@components/hooks/usePopup";
import {IconButton} from "@components/IconButton";
import {useHomescreenData} from "@components/homescreen/homescreen-data-context";
import {canDeletePage, deletePage, updatePage, updateRoutine} from "@homescreen/crud/library";
import {rainbow} from "@homescreen/util";

//what a swatch row offers; the current colour is always shown as well
const SWATCH_COUNT = 12
const SWATCHES = Array.from({length: SWATCH_COUNT}, (_, i) => rainbow(SWATCH_COUNT, i))

export type LibraryTarget = { kind: "routine" | "page", id: number }

/**
 * The ⓘ popup of a routine or a page: what it is (info), and from there its edit mode —
 * name and colour. A page that has no routines can be deleted. Moving a routine to another
 * page is done with "Verschieben" in the drawer's select mode, not here.
 */
export const useLibraryInfoPopup = () => {
    const {routines, pages, tiles} = useHomescreenData()
    const [target, setTarget] = React.useState<LibraryTarget | undefined>(undefined)
    const [editing, setEditing] = React.useState(false)
    const [name, setName] = React.useState("")
    const [color, setColor] = React.useState("")

    const open = (t: LibraryTarget) => {
        setTarget(t)
        setEditing(false)
        popup.setVisible(true)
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
    if (entity) {
        const kindLabel = routine ? "Routine" : "Page"
        //the facts: where a routine sits and how big it is
        const facts = routine
            ? [
                `Page: ${allPages.find(p => p.id === routine.rootPageId)?.name ?? "–"}`,
                `${allTiles.filter(t => t.rootRoutineId === routine.id).length} tiles`,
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

                <View style={{flexDirection: "row", flexWrap: "wrap", gap: 8}}>
                    {[...new Set([entity.color, ...SWATCHES])].map(swatch => (
                        <TouchableOpacity key={swatch} onPress={() => setColor(swatch)}>
                            <View style={{
                                width: 36, height: 36, borderRadius: 8, backgroundColor: swatch,
                                borderWidth: 3, borderColor: swatch === color ? "white" : "transparent",
                            }}/>
                        </TouchableOpacity>
                    ))}
                </View>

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
