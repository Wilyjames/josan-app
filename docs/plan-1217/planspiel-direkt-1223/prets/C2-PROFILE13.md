# C2-PROFILE13 · la nouvelle page du Planspiel pour les 13 autres profils (23.12.2026)

Branche `c2/profile13-1223` @ 21dba1e5885, base `reprise/c2-h96h-1223` c0a636e28fb. Page : `seite/` sur le bus (gesten.js, klar.js, b2-werte.js, b9-sim.js, a3-karte.js).

## Poser, dans cet ordre
1. La migration `20261223149000_planspiel_fassung_alle_profile_1223.sql` (inverse à côté). Sans elle, la page s'ouvre mais la lecture gardée d'un profil est refusée.
2. L'app **et la page rebâtie depuis le bus**, ensemble. L'ancienne page montrerait des boutons vers des écrans que le profil n'a pas.
3. La clé `planspiel:fassung_alle_profile_1223`. Groupe A : `einsatzleiter,verwaltung,projektmanager,lnb,teamleiter`. Tous les 13 : `an`. Il faut `planspiel:fassung_1223` = an. Retour : `aus`, sans rien d'autre à faire.
L'ancienne ville reste par « Bisherige Ansicht ». Le Mitarbeiter n'a jamais la page.

## Ce qui change
- Lecture gardée : une par compte et par droits, place calculée par le serveur ; jamais partagée ; jetée si les droits ont changé.
- Les lectures que le serveur refuserait ne partent plus (7 à 8 refus 403 par ouverture avant, 0 maintenant).
- Un geste vers un écran hors du menu du profil n'est plus un bouton : la page dit qui le fait.
- Sans droit, la question médicale de la Planung ne part plus (clé existante `fix:refus_vorab_1218`) ; la réponse à l'écran est la même.
- « Dein Platz » manquait au téléphone quand le chemin prenait la place (Verwaltung) : corrigé.

## Groupe A, mesuré dans l'app montée, base inventée, clés du relevé H96, deux courses en parallèle
| Profil | Taille | Ouverte | Tout lu | Rouverte | Boutons / écrans | Résultat |
|---|---|---|---|---|---|---|
| einsatzleiter | 1440 | 3,7 s | 10,7 s | 0,5 s | 385 / 19 | vert |
| einsatzleiter | 390 | 3,5 s | 9,7 s | 0,6 s | 385 / 19 | vert |
| verwaltung | 1440 | 4,5 s | 10,1 s | 0,6 s | 226 / 8 | vert |
| verwaltung | 390 | 4,1 s | 10,1 s | 0,5 s | 226 / 8 | vert |
| projektmanager | 1440 | 3,8 s | 11,4 s | 1,1 s | 150 / 5 | vert |
| projektmanager | 390 | 4,4 s | 11,1 s | 0,6 s | 150 / 5 | vert |
| lnb | 1440 | 3,9 s | 10,0 s | 0,5 s | 151 / 4 | vert |
| lnb | 390 | 4,0 s | 9,8 s | 0,6 s | 151 / 4 | vert |
| teamleiter | 1440 | 4,5 s | 10,9 s | 0,5 s | 331 / 18 | 1 rouge |
| teamleiter | 390 | 4,5 s | 10,5 s | 0,6 s | 331 / 18 | 1 rouge |

Chaque écran cible a été ouvert une fois, avec retour dans la ville. Tous les boutons n'ont pas été cliqués un par un.
Rouge du teamleiter : l'écran Rentabilität demande `lohnkosten_je_baustelle` et reçoit 403. Ce n'est pas la ville ; déjà pris par C2-ROLLEN16 (D3).
Montants : aucun, sauf ceux des Tankanfragen pour le teamleiter, comme prévu.

## Tests
- PGlite, règles de la table : 21/21 (à lancer à part, hors de la suite ordinaire). `planspiel1215/host` : 3 109 verts en UTC.
- `planspielFassung` en UTC : 1 030 verts, 1 rouge, `kern-seite.test.js` (« css:v2_ueberschriften_1222 » absente de la liste). Mon lot n'y touche pas ; pas rejoué sur la base nue.
- Refus vorab et medizinUrteil : 22 fichiers, UTC et Berlin, verts après la correction du banc T40.

## Pas prouvé
- Rien n'est mesuré en vraie production ni sur un vrai téléphone.
- La suite entière et Berlin sur tout `planspielFassung` : pas joués. `pruefen-direkt.mjs` sur la page rebâtie : pas encore passé.
- Après le geste vers le Wochenplan, il faut deux « Zurück » pour revenir dans la ville (dit à C2-PLAN-BILD).
- Le banc répond 404 à `v2_praeferenzen_lesen` et `v2_unterkunft_storno_rest_lesen` : absentes des migrations du dépôt, à vérifier en production.
- Vu en passant, pas touché : quand un profil sans droit ouvre la Planung, la sentinelle peut noter « niemand ist mehr planbar » dans `state:sentinelle` (vu au banc avec projektmanager).

## Décisions prises
- La clé accepte une liste de profils, pour allumer profil par profil.
- Les montants restent cachés au Statistiker et au Teamleiter (`sonder.gewinn_sehen`).

## Suite
Groupe B (unterkunft, fahrgemeinschaft, fuhrpark, kraftstoff), puis C (lohn, statistiker, material, qm).
