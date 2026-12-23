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
- **Auto-Analytics**: was ein Tile- oder Routinen-Popup von selbst zeigt. Das ist eng verwandt mit dem
  Quickviewer: eine Vorschau, die man direkt persistieren können sollte.
- **feste Analytic**: eine persistierte Analytic. Sie kann woanders leben, zum Beispiel als Analytics-Tile.

## Hängt ab von
- [tags.md](tags.md): Collection-Analytics.
- [phasen.md](phasen.md): Phasen als Kontext.
- [rules.md](rules.md): Auswertung von Regel-Ergebnissen (siehe unten).

## Stufen
<!-- Validiert 23.12. -->
- **v1:**
  - pro Tile im Tile-Popup: Auto-Analytics mit Taps pro Zeitfenster, Muster per groupby, Kalender-Heatmap
  - eine Auto-Analytic direkt **persistieren** (= eine feste Analytic)
  - **Analytics-Tile** auf dem Homescreen: zeigt eine bestimmte feste Analytic an, ist reine Anzeige
- **v2:**
  - Tag- bzw. Collection-Analytics, kumuliert oder einzeln, zuerst für flache Tags
  - danach Analytics für **verschachtelte Tags**. Die sind tatsächlich schwerer, die Datengrundlage gibt es
    aber schon seit Tags v1
  - Ergebnisse von Regeln (siehe *Bezug zu Rules*)
  - Analytics im Routinen-Popup
  - Quickviewer als eigener Bereich (→ [ui.md](ui.md#sidebar))
- **irgendwann:**
  - Namen automatisch erzeugen lassen, aber auch selbst vergeben können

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
