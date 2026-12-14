import React from "react";
import {Snackbar} from "react-native-paper";
import {LoggedEvent} from "@components/homescreen/homescreen-data-context";

type Props = {
    event: LoggedEvent | undefined
    tileName: string | undefined
    onUndo: () => void
    onDismiss: () => void
}

/**
 * "Event logged" at the bottom after a tap on a homescreen tile, with an Undo for the tap
 * that wasn't meant. Keyed by the event, so a newer tap starts the timer over instead of
 * the old toast running out under the new text.
 */
export const LoggedEventToast = ({event, tileName, onUndo, onDismiss}: Props) => {
    if (!event) return null
    return (
        <Snackbar
            key={event.eventId}
            visible
            onDismiss={onDismiss}
            duration={4000}
            action={{label: "Undo", onPress: onUndo}}
            wrapperStyle={{zIndex: 1000, elevation: 1000}}
        >
            {tileName ? `Logged: ${tileName}` : "Event logged"}
        </Snackbar>
    )
}
