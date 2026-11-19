import React, {useEffect, useRef, useState} from "react";
import {StyleSheet, View} from "react-native";
import {Text, useTheme} from "react-native-paper";

/**
 * One tooltip at a time, app-wide. A long press on a button shows it (showTooltip, see
 * IconButton), it stays until anything else is touched — which includes showing the next
 * one — and the <TooltipHost/> draws it above everything inside the view it is placed in.
 */

//where the pressed button is, in window coordinates
export type TooltipAnchor = { text: string, x: number, y: number, width: number, height: number }

let current: TooltipAnchor | undefined
let hideTimer: ReturnType<typeof setTimeout> | undefined
const listeners = new Set<(anchor: TooltipAnchor | undefined) => void>()
const publish = (anchor: TooltipAnchor | undefined) => {
    //whatever is shown or hidden next overrides a pending "hide soon"
    if (hideTimer !== undefined) clearTimeout(hideTimer)
    hideTimer = undefined
    current = anchor
    listeners.forEach(l => l(anchor))
}

//showing a new one replaces the old one
export const showTooltip = (anchor: TooltipAnchor) => publish(anchor)
export const hideTooltip = () => {
    if (current) publish(undefined)
}
//lets the tooltip linger for `ms` (after the finger lifts), unless something else happens first
export const hideTooltipAfter = (ms: number) => {
    if (!current) return
    if (hideTimer !== undefined) clearTimeout(hideTimer)
    hideTimer = setTimeout(() => {
        hideTimer = undefined
        hideTooltip()
    }, ms)
}

/**
 * Props for the view that wraps everything which should dismiss the tooltip when touched.
 * It only listens (capture, never claims the touch), so the touch goes on to its target as
 * usual — the tap that dismisses a tooltip still presses what it landed on.
 */
export const tooltipDismissTouchProps = {
    onStartShouldSetResponderCapture: () => {
        hideTooltip()
        return false
    },
}

//wide enough for any label; the bubble is centered in it, so the width never has to be measured
const SLOT_WIDTH = 220
const EDGE = 6
//gap between the bubble and the button, bubble height is only used to sit above the button
const GAP = 8
const BUBBLE_HEIGHT = 34

export const TooltipHost = () => {
    const {colors} = useTheme()
    const hostRef = useRef<View>(null)
    const [anchor, setAnchor] = useState<TooltipAnchor | undefined>(current)
    //the host's own place in the window: anchors come in window coordinates
    const [origin, setOrigin] = useState({x: 0, y: 0, width: 0})

    useEffect(() => {
        listeners.add(setAnchor)
        return () => {
            listeners.delete(setAnchor)
        }
    }, [])

    const measureHost = () => hostRef.current?.measureInWindow((x, y, width) => setOrigin({x, y, width}))

    let bubble: React.ReactNode = null
    if (anchor && origin.width > 0) {
        const centerX = anchor.x - origin.x + anchor.width / 2
        //keep the slot on screen; the bubble then shifts back over the button
        const slotLeft = Math.min(Math.max(centerX - SLOT_WIDTH / 2, EDGE), origin.width - SLOT_WIDTH - EDGE)
        const shift = centerX - (slotLeft + SLOT_WIDTH / 2)
        //above the button, or below it when there is no room above
        const above = anchor.y - origin.y - BUBBLE_HEIGHT - GAP
        const top = above >= 0 ? above : anchor.y - origin.y + anchor.height + GAP
        bubble = (
            <View style={{position: "absolute", left: slotLeft, top, width: SLOT_WIDTH, alignItems: "center"}}>
                <View style={{
                    transform: [{translateX: shift}],
                    paddingHorizontal: 12, minHeight: BUBBLE_HEIGHT, justifyContent: "center",
                    borderRadius: 8, backgroundColor: colors.inverseSurface,
                }}>
                    <Text style={{color: colors.inverseOnSurface, fontWeight: "600"}}>{anchor.text}</Text>
                </View>
            </View>
        )
    }

    return (
        <View ref={hostRef} onLayout={measureHost} collapsable={false} pointerEvents="none"
              style={[StyleSheet.absoluteFill, {zIndex: 10000, elevation: 10000}]}>
            {bubble}
        </View>
    )
}
