# COULOIR SQL — ordre et dépendances (A.mig, 14.11 08:59Z) — PRÉPARATION, AUCUN CODE avant « gel 39 = <commit> »
Source : M4 (message direct 08:58Z), PLAN-2-DROITS-SERVEUR.md § 1 et § 3, PLAN-1-PAIE.md § 3, PLAN-DE-TRAVAIL.md.
Règles : je prépare et je rends. Je ne pose rien, ni en staging ni en prod. Je ne réécris jamais une migration posée. Jamais : 030100, 157500, 155100/190100, 429910, 429970, 431500, les 89 fichiers « A », 180395 (E1 = geste), 270900, 431340, 439990. Tout passe derrière un interrupteur AUS. Je ne touche aucun fichier à jeton. Je suis le seul à écrire supabase/migrations et le manifeste.

## Train 40 (branches m4/t40-<item>-1114)
| ordre | item | migration(s) | base | état | dépend de | reste à faire |
|---|---|---|---|---|---|---|
| 40-1 | E1 | 433090 v2 (f5db2c7c), 433100 (1ad72a56), 433110 (e15581e5) | a/d8-1114 @0c43792ded | écrites, sondes @28e38019eb / @62a45dc690 | 433070 + 433080 dans le git (D1, au 39) | verdict final tiers : lecteurs k01…k05 non joués (s-droits37 arrêté au STOP) ; prendre les 3 SQL seuls + bancs + fiches ; réécrire l'entrée ETAT-CIBLE à la main (Q3) ; rejouer sur le gel 39 |
| 40-2 | F2 | 433130 (cbbaebe6) | m3/r2-purge-38-1113 @e29b453286 | OUI FINAL, sondes @db27fa2571 | aucun objet commun avec E1 (l'ordre « après 433110 » est un choix, pas une contrainte) | rejouer pose ×2 + banc sur le gel 39 |

## Train 41 (branche m4/t41-sql-1114), dans l'ordre
| ordre | item | migration | ex | dépend de | note |
|---|---|---|---|---|---|
| 41-1 | A5 | 433010 (OUI FINAL) | 110600+136600+120000 | — | en premier (A14 se pose sur son corps) |
| 41-2 | A7 | 432980 (OUI FINAL) | 110900 | — | |
| 41-3 | B15 | 432970 v2 (OUI) | 110500+110700 | — | 433320 (K26.7c) au 42 se pose sur son corps |
| 41-4 | B1 | 433200 | 432360 (m2/a2-droits-verlauf-1113 @7c8cb15515 ; même fichier que m1/rendu-38-austritt-1113 @b076ce644b : n'en prendre qu'UN) | 431350 (posée) | ⚠ PLAN-1 le compte aussi (P05) : un seul porteur, moi |
| 41-5 | A8 | 433210 | 404700 F94 | — | ajout seul au standard ; part client = DROITS-LIB |
| 41-6 | C2 | 433220 | 429880 G38 | C4 fait | interrupteur konto.eine_fiche_ein_konto |
| 41-7 | D5 | 433230 | 429920 G42 | — | |
| 41-8 | D7 | 433240 | 429943 | — | frontière paie (PLAN-1 P06) : un seul porteur, moi |
| 41-9 | D6 | 433250 | 428600 lot L | 111950 (posée) | PLAN-1 P07 : un seul porteur, moi |
| 41-10 | A14 | 433270 | 303000 + D29 « chefin » | 41-1 (433010) | sur le corps de 433010 |
| 41-11 | D8 | 433280 | 426100 S-RT-09 | — | |
| 41-12 | B16 | 433290 + 433295 (Q1) | 422000 + 422200 | — | ⚠ PLAN-2 dit 433300, qui est le premier numéro du bloc paie |
| (41) | H1 | 433260 | 431200 verlauf_seite_brut | — | couloir VERLAUF ; je suis le seul écrivain de supabase/migrations, donc je l'écris si M4 le confirme (Q4) |
Hors de mes items, mais au 41 : 432990 (W1D.1, paie) et 433050 (meine_dokumente) sont dans la ligne « 5 » du § 3 de PLAN-2. Ils ont déjà leurs OUI. Qui les porte ? (Q5)

## Règle de pose pour les numéros < 433080 (432970, 432980, 433010, 433050, 432990…)
Pose HORS ORDRE déclarée, comme pour la FILE-38. Condition : 0 définition commune avec 433070/433080 et avec tout ce qui est posé après. Je le vérifie objet par objet avant chaque pose, et je le déclare dans la FILE du train. Pas de renumérotation de ce qui est déjà relu (git mv, clés du manifeste et bancs à refaire, risque sans gain), SAUF si M4 choisit la règle de PLAN-1 « tout ≥ 433200 » (Q2).

## Numéros : blocs proposés (Q1)
- 4332xx : couloir SQL, droits/serveur du train 41 (433200…433295).
- 4333xx : paie (PLAN-1 « 433300–433349 »).
- 4334xx : plan/LN.
- 4335xx : métier.
- 4336xx (NEUF) : droits/serveur du train 42 et du 43 de PLAN-2. Leurs numéros 433310…433480 tombent aujourd'hui dans les blocs paie et plan/LN : collision. Je propose de les décaler tels quels de +300 (433310 → 433610, …, 433480 → 433780).
- Déjà réservés hors plan : 433120 (D6, P18 : PLAN-1 veut le renuméroter dans le bloc paie), 433140 (B5 étape 2, GF), 433150 (LOHN-EINSTELLUNGEN T1). À confirmer ou à replacer dans le bloc paie.
