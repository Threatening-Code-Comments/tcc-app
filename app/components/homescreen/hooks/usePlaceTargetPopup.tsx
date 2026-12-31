import React from "react";
import {ScrollView, View} from "react-native";
import {Text, TextInput, useTheme} from "react-native-paper";
import {usePopup} from "@components/hooks/usePopup";
import {useHomescreenData} from "@components/homescreen/homescreen-data-context";
import {folderPathLabel} from "@homescreen/crud/library";
import {TargetCard} from "@homescreen/ui/components/target-card";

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
    const {colors} = useTheme()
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
                    <TargetCard label={"Homescreen"} color={colors.onSurface} onPress={() => pick(undefined)}/>
                )}
                {/*filled, like the folders on the homescreen*/}
                {folderResults.map(({folder, label}) => (
                    <TargetCard key={folder.folderId} label={label} color={folder.color} variant={"filled"}
                                onPress={() => pick(folder.folderId)}/>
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
