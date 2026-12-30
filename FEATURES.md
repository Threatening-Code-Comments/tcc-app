# Features bauen (Entwurf, noch nicht abgestimmt)

Vorbild ist die **Form** der App vor dem ersten Dashboard (Commit `2d8beef`, März 2024),
nicht jedes Detail davon.

## Grundidee

Eine Seite lässt sich von oben nach unten lesen, und jede Seite sieht gleich aus.
Wer eine kennt, findet sich in allen zurecht.

## Schichten

| Schicht | Ort | darf | darf nicht |
|---|---|---|---|
| Daten | `app/db/<tabelle>.ts` | lesen und schreiben | UI, React |
| Logik | reine Funktionen beim Feature | rechnen, neue Werte zurückgeben | State, DB, Seiteneffekte |
| Seite | `app/<route>` | laden, State halten, Aktionen verdrahten | rechnen, SQL |
| Bausteine | `app/components/` | Props anzeigen, Events melden | eigene Daten laden |

Abhängigkeiten zeigen nur nach unten: Seite → Bausteine, Logik, Daten.

## Form einer Seite

Immer in dieser Reihenfolge:

1. Route-Parameter
2. Daten laden
3. UI-State (Edit Mode, offene Modals)
4. Aktionen: `addX`, `removeX`, `changeX`
5. Modals
6. JSX, ohne Berechnungen darin. Ein einfacher Ternary ist ok; im Zweifel gewinnt die lesbarere Variante.

## Reihenfolge beim Bauen

1. **Verhalten** in ein paar Sätzen aufschreiben: Was kann man danach tun? Was ist nicht dabei?
2. **Daten**: Typen und DB-Funktionen.
3. **Logik** als reine Funktionen, mit Tests, wo es Regeln gibt.
4. **Seite** in der Form oben, erst hässlich.
5. **Bausteine** erst herausziehen, wenn die Seite steht.

Ein neues Feature bekommt neue Dateien. Wächst dabei eine bestehende Datei über ihr Limit,
wird sie zuerst geteilt.

## Reifegrade

| Stufe | heißt | Bedingung |
|---|---|---|
| Prototyp | zum Anschauen | nur hinter `__DEV__` erreichbar, Regeln gelten locker |
| Nutzbar | darf in Prod | alle sichtbaren Buttons tun etwas, Fehler werden behandelt, keine Debug-Ausgaben |
| Fertig | darf Vorbild sein | Regeln erfüllt, Logik getestet, kein auskommentierter Code |

Der Zugang zu einem Prototyp ist von Anfang an hinter `__DEV__`, nicht erst vor dem Release.

## Namen

| Ebene | Verben |
|---|---|
| DB | `get`, `insert`, `update`, `delete` |
| Seite (Aktionen) | `load`, `add`, `change`, `remove` |

So kollidiert eine Aktion nie mit der DB-Funktion, die sie aufruft.

## Kommentare

Ein Kommentar sagt, warum der Code so ist. Was er früher getan hat, steht in Git.
