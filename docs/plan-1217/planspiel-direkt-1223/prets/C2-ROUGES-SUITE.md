# C2-ROUGES-SUITE (ligne 4) : RÉUNION h96

EN COURS · `reprise/c2-h96-direkt-1223` @ f0f9ce72ec4 · build factice vert, aucun hôte réel dedans · rien posé

## À trancher par COORD2 : la paie dans le direct
`rechte.test.js` (C2-KONZEPT-RECHTE) reste rouge, à juste titre. Je n'y touche pas.

| Teil | Ce qu'il nomme | Fenêtre |
|---|---|---|
| bau | `lohn_konfig`, `lohn_kv_eintraege`, `lohnsatz_kv_eintraege`, `lohnkosten_kv_perioden`, et les clés `state:lohnkonfig`, `lohnkosten`, `lohnsaetze`, `lohnsonderfall` | C2-PLAN-BILD (son n° 4) |
| kosten, wirtschaft | `lohnkosten_kv_perioden` : la somme déjà déposée par Baustelle, pas une personne | C4-PLAN-WIRTSCHAFT |

Le contrat dit « Paie d'une personne : ni lue, ni montrée » ; `bau` lit ces clés par la maison Finanzen. Proposition : `bau` lit Finanzen sans `lohnsaetze`, `lohnsonderfall`, `lohnkonfig` et dit « nicht gelesen » là où un montant en dépend ; la somme par Baustelle reste permise à la direction. `zahlen` et `vergangen` ne passent plus par `lib/lohn.js` (corrigé).

## Migrations à poser par COORD2 (nouvelles depuis h94)
20261222152000 lese_sicht · 20261222160100 fassung_fakten · 20261222188000 kom_lesen · 20261222188100 prognose_datiert · 20261223010000 signale_zahlen · 20261223011000 gedaechtnis_zahlen · 20261223020000 motoren_lesen · 20261223023000 regler_zahlen

## Réunis
h94 + socle 339836e4ede, puis tous les lots PRÊT lus dans les fiches à 01:35Z, comptes 2 et 4 :
- Compte 2 : optimum 2d146f375de, rechte 30b19304cbb, betr bb92e1a4567, luecken-a 351e9d61af8, vergangen b39e4468205, ablaeufe c47b383d6e2, bau 42ed26e282c, dinge 51978609be5, motoren bc8e90fbc67, profile 56bbc6ed1c3, josan 75bd41c34e2, sakra 93c7b7b9c83, innen-w3 acf99b9d371, einzel be74247c27b, rest 1ee0d208850, faelle2 98c9ce43492, uebernehmen 5e018182ca1, kern e98e6e2200f, einstellen 44af49fab06, lauf a88da861ad9
- Compte 4 : reunion 491f186969d (K5, K7 compris), K1 57806d616fe, K2 c75a2e48088, K3 7e36d3ccc18, K4 89e1402c9fc, K8 6c650172e48, K9 ddc0590171d, K10 e95a5f630f9, K12 ca7df094cb6

Conflits réglés : registres régénérés ; `simkern/index.js` garde « alle », une liste, sinon les Schichten ouvertes. h95 n'est pas sur le serveur : il manque.

`src/modules/planspielFassung` : 1 rouge en UTC et à Berlin, celui de la paie ci-dessus.

## Suite entière de h94 seule (@ b9a53bf7539, 40 parts, UTC puis Berlin)
UTC 16/40 parts. Berlin : pas commencé.

| Part | Rouge | Cause | h96 |
|---|---|---|---|
| 1 | design.schrift-einheitlich | police écrite hors échelle | corrigé |
| 1 | r355-css-kommentare-build ⑧ | adresses factices absentes de mon poste | pas un défaut |
| 6 | i1-fehlerklartext | message technique brut | corrigé |
| 7 | sicht-ma ×2 | l'app Mitarbeiter atteignait des écrans du Büro V2 | corrigé (terrainOrtKern1221.js) |
| 7 | moteurs-1216-tete | lecteur nouveau, sous clé AUS | nommé avec sa raison |
| 9 | audit-gesten ①③, wenn-eins-hand | boutons sans geste lisible | corrigé |
| 9 | laufend-null ① | exception devenue inutile | exception retirée |
| 10 | q9 ×2 | 71 tailles hors échelle | corrigé |
| 10 | ma-optionen-1219 | refuse toute ligne d'App.jsx d'un autre lot après le point commun avec l'essai | reste rouge ; pas affaibli |
| 12 | serveur-ausschluss ①②, leser-anker-poser ⑬ | registres en retard | régénérés |
| 12 | nach-vollstaendig ×2 | migrations non nommées | nommées |
| 12 | audit-lohn-rejeu | `buildGeld` sans `befund` dit | dit ; aucune paie calculée là |
| 12 | garde-p015 | exige le lanceur du parcours | pas un défaut |
| 13 | echt-r57-tausch | un lecteur nouveau de la date d'un Tausch | corrigé par son lot |
| 14 | eventlog-direkt-garde | banc d'écran non classé | classé lecteur |
| 15 | ma-weg-direkt ① | `v2/kern` entier chargé au démarrage | corrigé |
| 16 | regles-ecran-app ×1 | tailles et motif d'absence écrits | corrigé (« Abwesenheit ») |
| 16 | k1676 ② | codes du journal sans libellé | corrigé |
| 16 | app-kopplung | délai de 20 s dépassé sous charge ; vert seul | pas un défaut |

La comparaison avec la prod c38833ce6b3 n'est pas faite : elle vient à la fin de la suite, pour les rouges restants.

## Avec C4-PLAN-SOFORT (ligne 42)
Tout rouge marqué « libre » ici est à prendre ; écris-le dans ta fiche. Aucun pour l'instant.
