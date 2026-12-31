import React from "react";
import {TouchableOpacity, View} from "react-native";
import {Text} from "react-native-paper";
import {getContrastColor} from "@components/Colors";

type Props = {
    label: string
    //a number under the label (tiles in a routine, routines on a page)
    count?: number
    color: string
    onPress: () => void
    //outlined = a group (page, routine), filled = a tinted thing (folder), dashed = "+ New …"
    variant?: "outlined" | "filled" | "dashed"
}

/**
 * A target in the move/place pickers, shaped like the cards of the App Drawer's routine
 * overview (rounded corners, colored outline, centered text) instead of a pill. Three to a
 * row, whatever the popup's width.
 */
export const TargetCard = ({label, count, color, onPress, variant = "outlined"}: Props) => {
    const filled = variant === "filled"
    const textColor = filled ? getContrastColor(color) : color
    return (
        <TouchableOpacity onPress={onPress} style={{width: "30%"}}>
            <View style={{
                minHeight: 72, padding: 6,
                borderRadius: 12, borderWidth: 2, borderColor: color,
                borderStyle: variant === "dashed" ? "dashed" : "solid",
                backgroundColor: filled ? color : "transparent",
                alignItems: "center", justifyContent: "center",
            }}>
                <Text numberOfLines={3} style={{
                    color: textColor, fontSize: 13, fontWeight: "600", textAlign: "center",
                    opacity: variant === "dashed" ? 0.8 : 1,
                }}>
                    {label}
                </Text>
                {count !== undefined && (
                    <Text style={{color: textColor, fontSize: 11, opacity: 0.8}}>{count}</Text>
                )}
            </View>
        </TouchableOpacity>
    )
}
