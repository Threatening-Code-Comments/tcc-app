import React from "react";
import {ScrollView, TouchableOpacity, View} from "react-native";
import {Text, TextInput} from "react-native-paper";
import {usePopup} from "@components/hooks/usePopup";
import {getContrastColor} from "@components/Colors";
import {useHomescreenData} from "@components/homescreen/homescreen-data-context";
import {folderPathLabel} from "@homescreen/crud/library";

type Props = {
    //how many elements are being placed (only for the title)
    count: number
    //undefined = the homescreen itself, otherwise the folder's id
    onPick: (folderId: number | undefined) => void
}

/**
 * The App Drawer's "Platzieren": where do the marked elements go — the homescreen itself or
 * one of its folders (any depth, shown by their path). The caller hands them to the creation
 * flow of the chosen level.
 */
export const usePlaceTargetPopup = ({count, onPick}: Props) => {
    const {folders} = useHomescreenData()
    const [query, setQuery] = React.useState<string>("")

    const pick = (folderId: number | undefined) => {
        popup.setVisible(false)
        setQuery("")
        onPick(folderId)
    }

    //read once per render, like the other popups
    const allFolders = folders.value
    const trimmed = query.trim().toLowerCase()
    const folderResults = allFolders
        .filter(f => f.folderId !== undefined)
        .map(folder => ({folder, label: folderPathLabel(folder, allFolders)}))
        .filter(r => r.label.toLowerCase().includes(trimmed))
        .sort((a, b) => a.label.localeCompare(b.label))

    const popupContent = (<View style={{display: 'flex', flexDirection: 'column', gap: 16}}>
        <Text variant={"headlineSmall"}>
            {count === 1 ? "Place 1 element in…" : `Place ${count} elements in…`}
        </Text>

        <TextInput label={"Search folders"}
                   value={query}
                   onChangeText={text => setQuery(text)}/>

        <ScrollView style={{maxHeight: 360}}>
            <View style={{flexDirection: "row", flexWrap: "wrap", gap: 8}}>
                {trimmed === "" && (
                    <TouchableOpacity onPress={() => pick(undefined)}>
                        <View style={{
                            paddingHorizontal: 12, paddingVertical: 8,
                            borderRadius: 10, borderWidth: 2, borderColor: "white",
                        }}>
                            <Text style={{fontWeight: "700"}}>Homescreen</Text>
                        </View>
                    </TouchableOpacity>
                )}
                {folderResults.map(({folder, label}) => (
                    <TouchableOpacity key={folder.folderId} onPress={() => pick(folder.folderId)}>
                        {/*tinted like the folders on the homescreen*/}
                        <View style={{
                            paddingHorizontal: 12, paddingVertical: 8,
                            borderRadius: 10, backgroundColor: folder.color,
                        }}>
                            <Text style={{color: getContrastColor(folder.color), fontWeight: "600"}}>{label}</Text>
                        </View>
                    </TouchableOpacity>
                ))}
                {folderResults.length === 0 && trimmed !== "" && (
                    <Text style={{opacity: 0.6}}>No folders found.</Text>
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
