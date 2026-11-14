# COULOIR SQL — ordre et dépendances (A.mig, 14.11 08:59Z) — PRÉPARATION, AUCUN CODE avant « gel 39 = <commit> »
Source : M4 (message direct 08:58Z), PLAN-2-DROITS-SERVEUR.md § 1 et § 3, PLAN-1-PAIE.md § 3, PLAN-DE-TRAVAIL.md.
Règles : je prépare et je rends. Je ne pose rien, ni en staging ni en prod. Je ne réécris jamais une migration posée. Jamais : 030100, 157500, 155100/190100, 429910, 429970, 431500, les 89 fichiers « A », 180395 (E1 = geste), 270900, 431340, 439990. Tout passe derrière un interrupteur AUS. Je ne touche aucun fichier à jeton. Je suis le seul à écrire supabase/migrations et le manifeste.

## Train 40 (branches m4/t40-<item>-1114)
| ordre | item | migration(s) | base | état | dépend de | reste à faire |
|---|---|---|---|---|---|---|
| 40-1 | E1 | 433090 v2 (f5db2c7c), 433100 (1ad72a56), 433110 (e15581e5) | a/d8-1114 @0c43792ded | écrites, sondes @28e38019eb / @62a45dc690 | 433070 + 433080 dans le git (D1, au 39) | verdict final tiers : lecteurs k01…k05 non joués (s-droits37 arrêté au STOP) ; prendre les 3 SQL seuls + bancs + fiches ; réécrire l'entrée ETAT-CIBLE à la main (Q3) ; rejouer sur le gel 39 |
| 40-2 | F2 | 433130 (cbbaebe6) | m3/r2-purge-38-1113 @e29b453286 | OUI FINAL, sondes @db27fa2571 | aucun objet commun avec E1 (l'ordre « après 433110 » est un choix, pas une contrainte) | rejouer pose ×2 + banc sur le gel 39 |

| 40-3 | P08 W1D.1 | 432990 (OUI A.mig, md5 à reprendre tel quel de m1/e7-qcm-1113) | m1/e7-qcm-1113 | OUI | pose HORS ORDRE déclarée (preuve 0 objet commun dans le RENDU) ; AVANT 433100 (buero_tag_nicht_doppelt) : vérifier l'objet commun buero_zeiten | contenu tel quel, je ne réécris pas |
| 40-4 | P19 e7 | 433050 (OUI A.mig) | m1/e7-qcm-1113 | OUI | pose HORS ORDRE déclarée | contenu tel quel |
Relecture tiers de E1 (lecteurs k01…k05) : a2-droits, dès le gel (M4). Entrée docs/schalter/ETAT-CIBLE.json de E1 : à moi. Bancs du 40 : à moi.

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
432990 et 433050 : portés par moi au 40 (M4 Q5). Je suis le SEUL porteur de tout fichier de supabase/migrations, pour les trois comptes. B1, D6, D7 : M3 n'en écrit aucune copie. H1 433260 : je l'écris, la fenêtre VERLAUF donne la spec et relit (M4 Q4). Bancs du 41 : une fenêtre « bancs PGlite » ouvre après le gel du 39 (M4 Q7).

## Règle de pose pour les numéros < 433080 (432970, 432980, 433010, 433050, 432990…)
Pose HORS ORDRE déclarée, comme pour la FILE-38. Condition : 0 définition commune avec 433070/433080 et avec tout ce qui est posé après. Je le vérifie objet par objet avant chaque pose, et je le déclare dans la FILE du train. Pas de renumérotation de ce qui est déjà relu (git mv, clés du manifeste et bancs à refaire, risque sans gain), DÉCIDÉ par M4 (Q2) : hors ordre déclaré pour 432970/980/990, 433010, 433050, avec la preuve « 0 objet commun » dans chaque RENDU ; M4 fait le dry-run avant chaque pose.

## Numéros : blocs DÉCIDÉS (M4 Q1)
- 4332xx : couloir SQL, droits/serveur du train 41 (433200…433295).
- 4333xx : paie (PLAN-1 « 433300–433349 »).
- 4334xx : plan/LN.
- 4335xx : métier.
- 4336xx (NEUF) : droits/serveur du train 42 et du 43 de PLAN-2. Leurs numéros 433310…433480 tombent aujourd'hui dans les blocs paie et plan/LN : collision. Je propose de les décaler tels quels de +300 (433310 → 433610, …, 433480 → 433780).
- Déjà réservés hors plan : 433120 (D6, P18 : PLAN-1 veut le renuméroter dans le bloc paie), 433140 (B5 étape 2, GF), 433150 (LOHN-EINSTELLUNGEN T1). À confirmer ou à replacer dans le bloc paie.

## Table de correspondance (M4 Q1, 09:01Z) : PLAN-2 train 42/43 → bloc 4336xx
| PLAN-2 | NOUVEAU | sujet |
|---|---|---|
| 433310 | 433610 | A16 K05.22 plan seulement avec schreiben.plan |
| 433320 | 433620 | B15 K26.7c notation sans Stellungnahme |
| 433330 | 433630 | A17 cloches des veilleurs liées au droit |
| 433340 | 433640 | A13 droit LN-Postfach séparé |
| 433350 | 433650 | B6/B7 Schichten non envoyées (projection) + wa_ohne caché |
| 433360 | 433660 | E3 zeile-c Blob aus |
| 433370 | 433670 | E3 hindernis |
| 433380 | 433680 | AZK-Einstellungen en lignes |
| 433390 | 433690 | A11 Teamleiter paie |
| 433400 | 433700 | A12 matrice B4 |
| 433410 | 433710 | A19 verrou chat archivé |
| 433420 | 433720 | A20 file:a1 / claims |
| 433430 | 433730 | A22 clé conf |
| 433440 | 433740 | A21 id chat préfixé + débit |
| 433450 | 433750 | E2 fin de zuweisungen |
| 433460 | 433760 | H10 hygiène base |
| 433470 | 433770 | passation uebernommen des veilles |
| 433480 | 433780 | D11 backfill lignes vides + essai |
Train 41 (bloc 4332xx) : B16 = 433290 + 433295 (et non 433300). Les blocs 4333xx (paie), 4334xx (plan/LN) et 4335xx (métier) restent aux autres plans. Les numéros 433120, 433140, 433150 sont gardés (Q6).

## Pré-vérification « 0 objet commun » (lecture seule, 09:02Z, base prod @86cba9abef + 433070/433080 posées)
Posées APRÈS 432970 en prod : seulement 433070 (d8_ohne_zuweisungen, schicht_version_sync, schicht_storno_benachrichtigen, presence_genehmigt_pruefen) et 433080 (push_nicht_stoeren_lage). Aucune ne crée de déclencheur ni de policy.
Objets des migrations hors ordre (m1/e7-qcm-1113, md5 = OUI) :
- 432970 (2905ef53) : une table e7_*, ses fonctions et un déclencheur trg_* ;
- 432980 (7774508a) : app_state_notation_korrektur_recht + trg_* ;
- 432990 (a9587158) : app_state_buero_ueberlappung, buero_minuten + trg_* ;
- 433010 (8f8d94e5) : app_state_ma_sitzung, rechte_setzen ;
- 433050 (d3f9e271) : meine_dokumente.
→ 0 objet commun aujourd'hui. 432990 et 433100 : objets distincts (déclencheur app_state contre buero_tag_nicht_doppelt sur buero_zeiten). À REFAIRE sur la base du gel 39, et à chaque nouvelle pose, avant le RENDU.
