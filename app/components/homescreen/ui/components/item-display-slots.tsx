import {View} from "react-native";
import {Text} from "react-native-paper";
import React, {useEffect, useState} from "react";
import {Icon} from "@components/Icon";
import {getDurationFromSecond} from "@components/tiles/TileTile";
import {utilStyles} from "@components/tiles/styles";
import {IconName} from "@app/constants/iconNames";
import {getContrastColor} from "@components/Colors";

export type ConcreteItemSlot = {
    type: ItemDisplaySlotType
    index: number
    valueCallback: (item: any) => ItemDisplaySlotValue;
}

type SlotOrientation = "left" | "right" | "center"
type ItemDisplaySlotType = "debug" | "name" | "taps_total" | "time_since_last"
type ItemDisplaySlotValue = string | number | Date

function ItemDisplaySlotName({value, orientation, contrastColor}: {
    //undefined while the item's tile isn't known (yet) — e.g. a render before the tile
    //lookup has it, or a placement whose tile is gone; shows empty instead of crashing
    value: string | undefined,
    orientation: SlotOrientation,
    contrastColor: string
}) {
    const name = value ?? ""
    return (<View style={{...utilStyles.full, ...utilStyles.centerColumn}}>
        <Text
            variant={(name.length > 9) ? "labelMedium" : "labelLarge"}
            style={{textAlign: orientation, color: contrastColor}}>
            {name}
        </Text>
    </View>);
}

//the slot's label with its icon above it (not beside it — beside takes the width the label needs).
//Centered, so it sits on the same axis as the value underneath it.
function IconWithText({iconName, text, contrastColor}: {
    iconName: IconName,
    text: string,
    contrastColor: string,
}) {
    return (<View style={{alignItems: 'center'}}>
        <Icon iconName={iconName} color={contrastColor} iconSize={15}/>
        <Text variant={"bodySmall"} style={{color: contrastColor}}>{text}</Text>
    </View>)
}

function ItemDisplaySlotTotalTaps({value, contrastColor}: {
    value: number | string,
    orientation: SlotOrientation,
    contrastColor: string
}) {

    return (<View style={{
        ...utilStyles.full, ...utilStyles.column,
        justifyContent: 'flex-start', alignItems: 'center'
    }}>

        <IconWithText contrastColor={contrastColor} iconName={"tap"} text={"Total"}/>

        <View style={{width: '100%', alignItems: 'center'}}>
            <Text style={{color: contrastColor}} variant={"bodyMedium"}>
                {value}
            </Text>
        </View>
    </View>);
}

const ItemDisplaySlotTimeSinceLast: React.FC<{ value: Date, orientation: SlotOrientation, contrastColor: string }> =
    ({value, orientation, contrastColor}) => {
        const getDurationText = (value: Date) => {
            const duration = (Date.now() - value.getTime())
            return getDurationFromSecond(duration / 1000)
        }

        const [, setTime] = useState(Date.now());

        useEffect(() => {
            const interval = setInterval(() => setTime(Date.now()), 1000);
            return () => {
                clearInterval(interval);
            };
        }, []);

        return (
            <View style={{
                ...utilStyles.full, ...utilStyles.column,
                alignItems: 'center',
            }}>
                <IconWithText iconName={"clockOutline"} contrastColor={contrastColor} text={"Last"}/>

                <View style={{width: '100%', alignItems: 'center'}}>
                    <Text style={{
                        fontSize: 11,
                        textAlign: orientation, color: contrastColor,
                    }}>
                        {!!value ? getDurationText(value) : "no events"}
                    </Text>
                </View>
            </View>
        )
    }
type ItemDisplaySlotProps = {
    type: ItemDisplaySlotType,
    value: ItemDisplaySlotValue,
    orientation: SlotOrientation,
    color: string
}
export const ItemDisplaySlot = ({type, value, orientation, color}: ItemDisplaySlotProps) => {
    const contrastColor = getContrastColor(color)

    switch (type) {
        case "debug":
            return (<Text>Debug</Text>)
        case "name":
            return <ItemDisplaySlotName value={value as string} contrastColor={contrastColor}
                                        orientation={orientation}/>
        case "taps_total":
            return <ItemDisplaySlotTotalTaps value={value as number | string} contrastColor={contrastColor}
                                             orientation={orientation}/>
        case "time_since_last":
            return <ItemDisplaySlotTimeSinceLast value={value as Date} contrastColor={contrastColor}
                                                 orientation={orientation}/>
        default:
            throw new Error(`Unknown type "${type}" for ItemDisplaySlotType in Switch-Statement`)
    }
}