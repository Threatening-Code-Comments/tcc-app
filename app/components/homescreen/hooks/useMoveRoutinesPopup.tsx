import React from "react";
import {ScrollView, View} from "react-native";
import {Text} from "react-native-paper";
import {usePopup} from "@components/hooks/usePopup";
import {useHomescreenData} from "@components/homescreen/homescreen-data-context";
import {NewTargetForm} from "@homescreen/ui/components/new-target-form";
import {TargetCard} from "@homescreen/ui/components/target-card";

type Props = {
    //how many routines are being moved (only for the title)
    count: number
    onPick: (pageId: number, pageName: string) => void
    //"+ Neue Page…": the caller creates it and moves the routines onto it
    onCreate: (name: string) => void
}

/**
 * The routine counterpart of useMoveTilesPopup: the page the marked routines should go to
 * (their tiles come along). Every page is a target, plus "+ Neue Page…".
 */
export const useMoveRoutinesPopup = ({count, onPick, onCreate}: Props) => {
    const {routines, pages} = useHomescreenData()
    const [creating, setCreating] = React.useState(false)

    const close = () => {
        popup.setVisible(false)
        setCreating(false)
    }

    //each shared value read once per render, like the other popups
    const allRoutines = routines.value
    const allPages = pages.value
    const routineCountByPage = new Map<number, number>()
    for (const r of allRoutines) routineCountByPage.set(r.rootPageId, (routineCountByPage.get(r.rootPageId) ?? 0) + 1)

    const popupContent = creating
        ? (<NewTargetForm title={"New page"}
                          onSubmit={name => {
                              close()
                              onCreate(name)
                          }}
                          onCancel={() => setCreating(false)}/>)
        : (<View style={{display: 'flex', flexDirection: 'column', gap: 16}}>
            <Text variant={"headlineSmall"}>
                {count === 1 ? "Move 1 routine to…" : `Move ${count} routines to…`}
            </Text>

            <ScrollView style={{maxHeight: 360}}>
                <View style={{flexDirection: "row", flexWrap: "wrap", gap: 8}}>
                    {/*dashed: not a target yet, makes one and moves the routines onto it*/}
                    <TargetCard label={"+ New page…"} color={"gray"} variant={"dashed"}
                                onPress={() => setCreating(true)}/>
                    {allPages.map(page => (
                        <TargetCard key={page.id} label={page.name} color={page.color}
                                    count={routineCountByPage.get(page.id) ?? 0}
                                    onPress={() => {
                                        close()
                                        onPick(page.id, page.name)
                                    }}/>
                    ))}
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
