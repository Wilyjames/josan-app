# Interrupteur `ln:kompass_nur_gelesen` (train 41, P3 P77, 14.11.2026)

Reprise de fix/cockpit-k10-kompass-name @1ff24099c1 (Cockpit-Test K10.3s, K3-PRÜFER-L).

- Où : `app_config.read_from["ln:kompass_nur_gelesen"]`. `"an"` = allumé ; absent ou autre valeur : AUS.
- Code : `src/modules/ln/kompassWoche.js` (`lnKompassNurGelesenAn`, `klassischPlanWoche`, `ohneZuordnungGemessen`), `src/modules/ln/postfach.js` (3 lignes).

## AUS (défaut) : comme aujourd'hui.

## AN
- Un dépôt classique dont la semaine n'a PAS été lue (menu ouvert sur une autre semaine) n'entre plus dans « Leistungsnachweis ohne Zuordnung » du Kompass : il n'est pas mesuré ici.
- Sa semaine lue (lue des `weeks`, les Kästen à défaut), il se juge comme avant : un Kasten disparu du plan reste signalé.
- Aucun geste retiré, aucun droit changé.

## Banc
`src/__tests__/t41-ln-a-1114/p77-kompass-woche-gelesen.test.js`.

## Écran
LN-Management › Kompass, menu ouvert sur une semaine, avec un upload classique d'une autre semaine.

## Retour arrière
Retirer la valeur. Allumage par M4 seul, staging d'abord.
