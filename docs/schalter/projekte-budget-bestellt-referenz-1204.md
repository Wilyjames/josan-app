# Schalter `projekte:budget_bestellt_referenz_1204` — bestelltes Budget als Referenz des Loses (M10 pt 34, M10-C5, 04.12.2026)

Entscheidung M10 pt 34 : « Budget commandé : quand il est saisi, il devient la référence des alarmes du Los (sinon LV netto) ; AUS = hier.
Règle D3a en conséquence. » Heute rechnet das Nachtrag-Modell das Budget des Loses immer als Σ Positionen × Preis (LV netto + genehmigte NT) ;
das bestellte Budget (`los.budgetNetto`) ist nur eine Information (Abweichung). Datei von M11 : minimale Korrektur (pt 36).
Schlüssel CLIENT (`read_from`), Standard AUS. Code : `trackerSchalter1204.js`, eine Zeile in `nachtragModell.js#modellLos`.

## AUS
Wie gestern.

## AN
Unter dem Nachtrag-Modell, wenn das bestellte Budget des Loses eingetragen ist : Budget des Loses = bestelltes Budget + genehmigte NT
(statt LV netto + genehmigte NT) — Rest, Rest-%, Status, Balken, Kachel, Glocken (D3a über `modellStand`) und Cockpit folgen.
Ohne eingetragenes Budget : LV netto wie bisher. Die Information « Abweichung Budget DB » bleibt gegen das LV gerechnet.
Zu bestätigen (Fiche-Frage) : genehmigte NT kommen auf das bestellte Budget DRAUF (so umgesetzt) — oder ersetzt eine neue Bestellung das Budget ?

## Kontrolle (M3, Staging)
Schlüssel AN → Los mit bestelltem Budget 16.000 € und 15.500 € bezahlt → Alarm « Nachtrag beantragen » ; ohne Budget : wie gestern.

## Rückweg
Schlüssel AUS (sofort). Nichts wird gespeichert.
