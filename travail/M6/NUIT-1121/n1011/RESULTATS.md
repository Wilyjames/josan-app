# n°1011 — résultats (prod, lecture seule, 10:44Z, nombres seuls)
Relu et autorisé par CTRL (« lance », 10:46Z CTRL). Sortie brute : colonnes dans l'ordre des requêtes.

## (a) Übertragen en « ueberschreiben » (14 jours)
| semaine | total | avec personnes | avec personnes ET une autre retirée | cases écrasées |
|---|---|---|---|---|
| 2026-KW45 | 4 | 3 | 0 | 0 |
| 2026-KW46 | 20 | 19 | 0 | 0 |
Lecture : 24 Übertragen écrasants, 22 posent des personnes, **0 a retiré une autre personne** de la case (details.entfernt vide, geloescht 0). Aucun depuis le 13.11.

## (b) Bestätigungen « bestaetigt » (créées sur 14 jours) contre la case d'aujourd'hui
| semaine du plan | bestaetigt | ligne disparue | case vide | autre personne |
|---|---|---|---|---|
| 05.10-11.10.26 | 5 | 0 | 0 | 0 |
| 12.10-18.10.26 | 2 | 0 | 0 | 0 |
| 19.10-25.10.26 | 6 | 0 | 0 | 4 |
| 26.10-01.11.26 | 2 | 0 | 0 | 0 |
| 02.11-08.11.26 | 5 | 0 | 0 | 0 |
| 09.11-15.11.26 | 93 | 1 | 1 | 15 |
| 16.11-22.11.26 | 74 | 1 | 0 | 9 |
| 23.11-29.11.26 | 52 | 0 | 0 | 6 |
Total : 239 bestaetigt ; **34 autre personne, 1 case vide, 2 lignes disparues** → (b) > 0 : **M3 juge** (correction par l'APP, jamais SQL).
Limite : « autre personne » compare gemeldet_mitarbeiter_id d'aujourd'hui à la personne qui a confirmé ; un échange voulu (Tausch, remplacement) compte aussi.

## (c) Cloches des 14 jours
| typ | cloches | semaine introuvable | jour sans Schicht |
|---|---|---|---|
| bestaetigung_offen | 114 | 0 | 0 |
| schicht_zuweisung | 249 | 60 | 0 |
Lecture : 0 cloche ne vise un jour vide. Les 60 « semaine introuvable » sont probablement les 60 cloches à clés view/umgeleitet_von/ohne_konto (autre forme de weekTag) : à confirmer par une seconde lecture si M3 le demande.

## (d) planung:vertrag_kontingent_sperre_1119
| quand | rôle | avant | après |
|---|---|---|---|
| 2026-11-19 20:58Z | (pose) | — | an |
| 2026-11-20 12:27Z | administrator | an | — |
| 2026-11-20 12:40Z | administrator | — | an |
| 2026-11-20 16:14Z | administrator | an | — |
Périodes « an » : **19.11 20:58Z → 20.11 12:27Z** et **20.11 12:40Z → 16:14Z**. Retirée depuis, par un administrateur (réglage humain, on ne la rallume pas).

## Seconde lecture b2 / c2 (requêtes M3, relues M8 + CTRL « lance » 10:57Z), lancées par M6 à 10:59Z
### b2 — les 34 « autre personne »
| semaine | autre personne | la nouvelle a sa Bestätigung | … et elle est bestaetigt | case changée après (borne haute) | changée dans la fenêtre sperre (large) |
|---|---|---|---|---|---|
| 19.10-25.10.26 | 4 | 0 | 0 | 0 | 0 |
| 09.11-15.11.26 | 15 | 14 | 14 | 15 | 0 |
| 16.11-22.11.26 | 9 | 9 | 9 | 9 | 0 |
| 23.11-29.11.26 | 6 | 6 | 6 | 6 | 6 |
Lecture selon la règle M3 : **29 Tausch propres** (la nouvelle personne a sa propre Bestätigung bestaetigt) ; **5 sans Bestätigung de la nouvelle personne** : 4 en 19.10-25.10 (case non changée après la Bestätigung) et 1 en 09.11-15.11 → à corriger par l'APP (avis « bitte bestätigen » vers la nouvelle personne), jamais par SQL. M3 juge.
### c2 — les 60 cloches à semaine introuvable
| longueur weekTag | forme standard | umgeleitet | nombre |
|---|---|---|---|
| (vide) | (vide) | false | 60 |
Lecture : ces 60 cloches schicht_zuweisung **n'ont pas de weekTag du tout** ; elles ne visent aucune semaine, donc aucune Schicht disparue derrière elles.
