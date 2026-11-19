import React, {useState} from "react";
import {View} from "react-native";
import {Text, TextInput} from "react-native-paper";
import {IconButton} from "@components/IconButton";

type Props = {
    title: string
    onSubmit: (name: string) => void
    onCancel: () => void
}

/**
 * The "+ New …" step inside the move pickers: just a name. Where the new routine or page
 * goes is decided by the picker's level, so there is nothing else to ask here.
 */
export const NewTargetForm = ({title, onSubmit, onCancel}: Props) => {
    const [name, setName] = useState("")

    return (
        <View style={{flexDirection: "column", gap: 16}}>
            <Text variant={"headlineSmall"}>{title}</Text>

            <TextInput label={"Name"} value={name} autoFocus onChangeText={setName}/>

            <View style={{flexDirection: "row", justifyContent: "space-around"}}>
                <IconButton iconName={"add"} text={"Add"} disabled={name.trim() === ""}
                            onPress={() => onSubmit(name.trim())}/>
                <IconButton iconName={"close"} text={"Cancel"} type={"error"} onPress={onCancel}/>
            </View>
        </View>
    )
}
