import React, {useEffect, useRef, useState} from "react";
import {ToastAndroid, TouchableOpacity, View} from "react-native";
import {Text, TextInput} from "react-native-paper";
import {IconButton} from "@components/IconButton";
import {getDurationFromSecond} from "@components/tiles/TileTile";
import {useHomescreenData} from "@components/homescreen/homescreen-data-context";
import {updateTile} from "@homescreen/crud/library";
import {ColorSwatches} from "@homescreen/ui/components/color-swatches";

//a second tap on "Log event" within this time is ignored — the old tiles screen also held
//the button back for a moment, so a double tap doesn't write two events
const LOG_COOLDOWN_MS = 750

type Props = {
    tileId: number
    //set when the details were opened from a routine: a way back to it
    back?: { label: string, onPress: () => void }
}

/**
 * Everything about one library tile in a popup: what it is, its event stats, "Log event",
 * and an edit mode for name and colour. Shared by the App Drawer (tap on a tile, or the tile
 * list of a routine) and the homescreen (long press on an item). It only fills a popup, the
 * popup itself belongs to the caller.
 */
export const TileDetails = ({tileId, back}: Props) => {
    const {tiles, tileById, routines, pages, tileEventStats, logTileEvent} = useHomescreenData()
    const tile = tileById.get(tileId)
    const [editing, setEditing] = useState(false)
    const [name, setName] = useState("")
    const [color, setColor] = useState("")
    const [coolingDown, setCoolingDown] = useState(false)
    const cooldownTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

    //another tile in the same popup starts in the info view again
    useEffect(() => setEditing(false), [tileId])
    useEffect(() => () => clearTimeout(cooldownTimer.current), [])

    if (!tile) return null

    const routine = routines.value.find(r => r.id === tile.rootRoutineId)
    const page = routine && pages.value.find(p => p.id === routine.rootPageId)
    const stats = tileEventStats.get(tile.id)

    const log = async () => {
        setCoolingDown(true)
        cooldownTimer.current = setTimeout(() => setCoolingDown(false), LOG_COOLDOWN_MS)
        try {
            await logTileEvent(tile.id)
            ToastAndroid.show("Event logged", ToastAndroid.SHORT)
        } catch (e) {
            console.error(e)
            ToastAndroid.show("Couldn't save the event", ToastAndroid.LONG)
        }
    }
    const save = () => {
        tiles.value = updateTile(tiles.value, tile.id, {name: name.trim(), color})
        setEditing(false)
    }

    if (editing) {
        return (
            <View style={{flexDirection: "column", gap: 16}}>
                <Text variant={"headlineSmall"}>Edit tile</Text>
                <TextInput label={"Name"} value={name} autoFocus onChangeText={setName}/>
                <ColorSwatches original={tile.color} selected={color} onSelect={setColor}/>
                <View style={{flexDirection: "row", justifyContent: "space-around"}}>
                    <IconButton iconName={"save"} text={"Save"} disabled={name.trim() === ""} onPress={save}/>
                    <IconButton iconName={"close"} text={"Cancel"} type={"error"} onPress={() => setEditing(false)}/>
                </View>
            </View>
        )
    }

    return (
        <View style={{flexDirection: "column", gap: 16}}>
            {back && (
                <TouchableOpacity onPress={back.onPress} style={{minHeight: 36, justifyContent: "center"}}>
                    <Text style={{opacity: 0.8}}>‹ {back.label}</Text>
                </TouchableOpacity>
            )}

            <View style={{flexDirection: "row", alignItems: "center", gap: 12}}>
                <View style={{width: 28, height: 28, borderRadius: 8, backgroundColor: tile.color}}/>
                <Text variant={"headlineSmall"} numberOfLines={2} style={{flex: 1}}>{tile.name}</Text>
            </View>

            <View style={{gap: 4}}>
                <Text>
                    {routine ? `${page && `${page.name} › `}${routine.name}` : "Ohne Routine"}
                </Text>
                <Text style={{opacity: 0.8}}>
                    {stats
                        ? `${stats.count} ${stats.count === 1 ? "event" : "events"}, last ${getDurationFromSecond((Date.now() - stats.lastAt.getTime()) / 1000)} ago`
                        : "No events yet"}
                </Text>
            </View>

            <View style={{flexDirection: "row", justifyContent: "space-around"}}>
                <IconButton iconName={"tap"} text={"Log event"} disabled={coolingDown} onPress={log}/>
                <IconButton iconName={"edit"} text={"Edit"} type={"transparent"}
                            onPress={() => {
                                setName(tile.name)
                                setColor(tile.color)
                                setEditing(true)
                            }}/>
            </View>
        </View>
    )
}
