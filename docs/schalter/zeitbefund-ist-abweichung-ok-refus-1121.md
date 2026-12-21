# Interrupteur `read_from["zeitbefund:ist_abweichung_ok_refus_1121"]` — n°227a (nuit 21.11.2026, M8.projektierung)

Code : `src/modules/zeitbefund/istAbweichungGlocke.js` (`istEntscheidGlockeNach`), appelée par trois gestes :
- Cockpit (`src/legacy/App.jsx`) : « bestätigen ✓ » (st « ok ») et « ablehnen » (st « abgelehnt ») ;
- Präsenz-Kontrolle (`src/modules/durchfuehrung/components/PraesenzKontrolle.jsx`) : correction d'heure par un profil qui libère (st « ok »).

Banc : `src/__tests__/m8-nuit-1121/ist-abweichung-ok-refus.test.js`. Empilé sur le n°140 (`zeitbefund:ist_abweichung_glocke_1121`, porte `istSetzen`), sans le doubler.

## Ce que c'est
Ces gestes écrivent state:ist par `setIst`, hors `istSetzen` : la cloche « Abweichung Ist/Soll » (`ist-abweichung:<case>`) restait non lue chez chaque Einsatzleiter (prod : ~1 710 lignes ouvertes ; le nettoyage du stock est le script `scripts/daten/glocken-bereinigen.mjs`, n°144/227).

## AUS (défaut : absente, "", "aus", "ein", true, "AN", carte illisible)
Aujourd'hui, octet pour octet : la porte du retrait n'est pas appelée.

## AN (la seule valeur "an")
Après l'écriture ACCEPTÉE (une écriture refusée ne retire rien), la cloche de CETTE case est retirée par `notificationsRepository.zurueckziehenAlle`, en tâche de fond : le geste n'attend jamais et ne reçoit aucune erreur des cloches. Une case qui reste « offen » ne retire rien. La cloche regroupée « rückwirkend » n'est jamais visée.

## Qui perd quoi
L'Einsatzleitung ne voit plus la cloche d'une case déjà tranchée. Aucune écriture d'Ist, de Zeitbefund ni de Lohn ne change.
