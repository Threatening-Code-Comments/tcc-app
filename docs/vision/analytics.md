# Analytics

## Punkte
<!-- Unsortiert: neue Notizen hier rein. -->

## Idee
- Analytics muss „leben“ können (→ [00-kern.md](00-kern.md#prinzipien)) in:
  - Tile-Popup
  - Routinen-Popup
  - vielleicht auch einem Page-Popup, je nachdem, ob das ein Konzept wird
  - Homescreen
- Tag-basierte Analytics müssen auch möglich sein. Dann gibt es für die Themen ja nur single | collection.
- Bei Collection-Analytics kann man auch umschalten zwischen kumulierten und einzelnen Daten. Beispiel beim
  Weed-Tag: „weed amount per day“, oder zusätzlich die Dimension „grün für Joint, braun für Bong, orange für
  Blunt“ usw.

## Beispiele
- Taps pro (Tag | Monat | usw.)
- Muster (Wochentag | Tageszeit | Monat)
  - eigentlich nur ein groupby
  - cool wäre auch sowas wie Werktage/Wochenenden o.ä.

## Begriffe
- **Zeitfenster**: worüber gezählt wird (→ [00-kern.md](00-kern.md#kernmodell)).

## Hängt ab von
- [tags.md](tags.md): Collection-Analytics.
- [zeitraeume.md](zeitraeume.md): Zeiträume als Kontext.
- [rules.md](rules.md): Auswertung von Regel-Ergebnissen (siehe unten).

## Stufen
<!-- Vorschlag (23.12.), noch nicht validiert -->
- **v1:** pro Tile im Tile-Popup: Taps pro Zeitfenster, Muster per groupby, Kalender-Heatmap.
- **v2:**
  - Tag- bzw. Collection-Analytics, kumuliert oder einzeln.
  - Ergebnisse von Regeln (siehe *Bezug zu Rules*).
  - Analytics im Routinen-Popup.
- **irgendwann:**
  - Sowas wie eine Analytics-Tile muss es irgendwann geben. Workflow-technisch ist das ja nicht so schwer
    nachzurüsten.
  - Namen automatisch erzeugen lassen, aber auch selbst vergeben können.
  - Quickviewer (→ [ui.md](ui.md#sidebar)).

## Offene Fragen
- Bei zu vielen oder doppelten Farben vielleicht andere Formen oder sogar Farbmischungen (Outlines,
  alternierend o.ä.)?

## Bezug zu Rules
- Rules haben unterschiedliche Result-Types. Deshalb gibt es Analytics, die (fail | success) zeigen, und
  welche mit einem Spektrum (zum Beispiel gut–schlecht) (→ [rules.md](rules.md#begriffe)).
- Interessant wären beide: Analytics für die Ergebnisse der Regel selbst, und dazu die Daten (zum Beispiel
  als Kurve).
- Beispiele:
  - Wieder meine beliebte Kalender-Heatmap mit grünen Punkten bei Success, oder eine, die nur Failure-Tage
    bzw. -Stunden anzeigt.
  - Ein Graph, in dem an den Tagen oben pass/fail steht, oder eine Kurve mit einem Gradienten von unten nach
    oben.
