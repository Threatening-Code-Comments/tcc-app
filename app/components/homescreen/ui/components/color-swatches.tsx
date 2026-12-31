import React from "react";
import {TouchableOpacity, View} from "react-native";
import {rainbow} from "@homescreen/util";

//what the row offers; the colour currently in use is always part of it
const SWATCH_COUNT = 12
const SWATCHES = Array.from({length: SWATCH_COUNT}, (_, i) => rainbow(SWATCH_COUNT, i))

type Props = {
    //the colour the element has, offered first even if it isn't one of the standard ones
    original: string
    selected: string
    onSelect: (color: string) => void
}

/** A row of colour squares for the edit modes of tiles, routines and pages. */
export const ColorSwatches = ({original, selected, onSelect}: Props) => (
    <View style={{flexDirection: "row", flexWrap: "wrap", gap: 8}}>
        {[...new Set([original, ...SWATCHES])].map(swatch => (
            <TouchableOpacity key={swatch} onPress={() => onSelect(swatch)}>
                <View style={{
                    width: 36, height: 36, borderRadius: 8, backgroundColor: swatch,
                    borderWidth: 3, borderColor: swatch === selected ? "white" : "transparent",
                }}/>
            </TouchableOpacity>
        ))}
    </View>
)
