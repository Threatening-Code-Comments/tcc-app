import React, {useState} from "react";
import {TouchableOpacity, View} from "react-native";
import {Text, TextInput} from "react-native-paper";
import {IconButton} from "@components/IconButton";
import {getContrastColor} from "@components/Colors";
import {Page} from "@homescreen/types";

type Props = {
    title: string
    //offered when a new routine could go on more than one page; omit for a page (or a single page)
    pages?: Page[]
    defaultPageId?: number
    onSubmit: (name: string, pageId: number | undefined) => void
    onCancel: () => void
}

/**
 * The "+ New …" step inside the move pickers: a name, and for a routine which page it goes
 * on. Creating the target and moving the marked elements into it is the caller's one step.
 */
export const NewTargetForm = ({title, pages, defaultPageId, onSubmit, onCancel}: Props) => {
    const [name, setName] = useState("")
    const choosePage = !!pages && pages.length > 1
    const [pageId, setPageId] = useState<number | undefined>(defaultPageId ?? pages?.[0]?.id)

    return (
        <View style={{flexDirection: "column", gap: 16}}>
            <Text variant={"headlineSmall"}>{title}</Text>

            <TextInput label={"Name"} value={name} autoFocus onChangeText={setName}/>

            {choosePage && <>
                <Text variant={"labelLarge"} style={{opacity: 0.8}}>Page</Text>
                <View style={{flexDirection: "row", flexWrap: "wrap", gap: 8}}>
                    {pages.map(p => {
                        const selected = p.id === pageId
                        return (
                            <TouchableOpacity key={p.id} onPress={() => setPageId(p.id)}>
                                <View style={{
                                    paddingHorizontal: 14, paddingVertical: 8,
                                    borderRadius: 18, borderWidth: 2, borderColor: p.color,
                                    backgroundColor: selected ? p.color : "transparent",
                                }}>
                                    <Text style={{color: selected ? getContrastColor(p.color) : p.color, fontWeight: "600"}}>
                                        {p.name}
                                    </Text>
                                </View>
                            </TouchableOpacity>
                        )
                    })}
                </View>
            </>}

            <View style={{flexDirection: "row", justifyContent: "space-around"}}>
                <IconButton iconName={"add"} text={"Add"} disabled={name.trim() === ""}
                            onPress={() => onSubmit(name.trim(), pageId)}/>
                <IconButton iconName={"close"} text={"Cancel"} type={"error"} onPress={onCancel}/>
            </View>
        </View>
    )
}
