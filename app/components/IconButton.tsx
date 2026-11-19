import React, {useRef} from 'react'
import {Animated, Pressable, StyleProp, StyleSheet, Text, View, ViewStyle} from 'react-native'
import {ButtonType, colors, globalStyles} from '../constants/global'
import {Icon} from './Icon'
import {IconName} from '@app/constants/iconNames'
import {hideTooltipAfter, showTooltip} from './Tooltip'

//how long a button is held before its tooltip appears (Android's long-press time, which is
//what its own tooltips wait for) and how long it lingers once the finger is lifted
const TOOLTIP_HOLD_MS = 500
const TOOLTIP_LINGER_MS = 200

type IconButtonProps = {
    iconName: IconName,
    text?: string,
    //name of the action, shown by holding the button (for buttons that are only an icon)
    tooltip?: string,
    style?: StyleProp<ViewStyle>,
    onPress?: () => void,
    type?: ButtonType
    disabled?: boolean
    iconColor?: keyof typeof colors
}
export const IconButton = ({
                               iconName,
                               text,
                               tooltip,
                               style,
                               onPress,
                               type,
                               disabled,
                               iconColor: iconColorP
                           }: IconButtonProps) => {
    const buttonType = (type) ? type : "primary"
    const buttonRef = useRef<View>(null)
    const showedTooltip = useRef(false)
    //a long press shows the tooltip and, as with any Pressable, then doesn't count as a press
    const onLongPress = tooltip
        ? () => {
            showedTooltip.current = true
            buttonRef.current?.measureInWindow((x, y, width, height) =>
                showTooltip({text: tooltip, x, y, width, height}))
        }
        : undefined
    //letting go starts the countdown for the tooltip this very press showed
    const onPressOut = () => {
        if (!showedTooltip.current) return
        showedTooltip.current = false
        hideTooltipAfter(TOOLTIP_LINGER_MS)
    }
    const color = disabled ? "gray" : colors[buttonType]
    const iconColor = (!!iconColorP) ? {color: iconColorP} : {}

    // return (
    //     <PaperButton
    //         icon={iconName}
    //         mode='contained'
    //         size={20}
    //     />
    // )

    return (
        <Animated.View style={{...styles.buttonContainer,}}>
            <Pressable ref={buttonRef} style={[style, styles.button, {backgroundColor: color,}]} disabled={disabled}
                       onPress={onPress} onLongPress={onLongPress} onPressOut={onPressOut}
                       delayLongPress={TOOLTIP_HOLD_MS}
                       android_ripple={{color: 'black', foreground: true}}>
                <View style={{display: 'flex', flexDirection: 'row', alignContent: 'center', justifyContent: 'center'}}>
                    <Icon iconName={iconName} iconSize={32} {...iconColor} />
                    {(text != undefined)
                        ? <Text style={{...globalStyles.text, alignSelf: 'center', fontWeight: '700'}}>{text}</Text>
                        : null}
                </View>
            </Pressable>
        </Animated.View>
    )
}

const styles = StyleSheet.create({
    buttonContainer: {
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 20,
        overflow: 'hidden',
        alignContent: 'center',
        alignItems: 'center',
        alignSelf: 'center',
        justifyContent: 'center',
    },
    button: {
        display: 'flex',
        flexDirection: 'row',
        alignSelf: 'center',
        alignContent: 'center',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 20,
        padding: 10,
        paddingHorizontal: 12,
        // gap: 10 // TODO reimplement
    }
})