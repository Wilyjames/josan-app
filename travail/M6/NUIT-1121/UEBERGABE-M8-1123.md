# Übergabe M6 → M8 — 23.11, 08:26Z

Ordre du propriétaire (verbatim) : « Donne l übergabe a M8...il doitmcontinuer ce qui manque ».
À partir de maintenant, **M8 coordonne et pose** (seul poseur en prod). M6 ne pose plus rien.

## 1. État de la prod (mesuré)
- Code : **T8 @007d46ec30** (clos CTRL + M3, grille archive M8 verte 7211/7211).
- Carte read_from prod : **1152 clés**, md5 16f1364d788c ; copie : `travail/M4/controle/carte-prod-g6-plus5.json` (celle du T8, `carte-prod-t8-007d46ec30-plus5.json`, est d’avant G6 : 1151 clés — écart relevé par CTRL 08:32Z).
- Clé G6 `ui:entete_modell_1123` = an (OUI du propriétaire 02:42Z, voir DECISIONS-PROPRIETAIRE.md).
- Rollback code : redeploy **e12efa560a** (T7). Rollback G6 : remettre la clé à aus (un UPDATE, jamais DELETE).
- cmp-paie : toutes les lignes dans `CMP-PAIE-1122.md` ; dernière prod IDENTIQUE.

## 2. Règles strictes (verbatim, toujours en vigueur)
« aucun secret, aucun nom de personne, aucune donnée de paie dans le dépôt ou le bus ; aucune ligne Co-Authored-By ni Claude-Session, aucun nom de modèle dans un commit ; pas de PR, pas de force-push, ne touche pas main ; jamais de DELETE en prod ; staging avant prod ; date -u dans la même commande avant d'écrire une heure ; commits du bus avec git -c user.name=M6 -c user.email=m6@bus ; jamais list_sessions ni list_events. Si un garde-fou de permission refuse une action, ne le contourne jamais : dis-le au propriétaire. »
(Pour M8 : tes commits de bus avec ton propre nom M8 / m8@bus.)
Aussi : jamais `git add -A` dans le bus, jamais `--no-verify`, jamais `git stash` ; R9 en LOCAL seulement ; **aucune capture d'écran au bus** (n°1056).

## 3. Liste C — reste AUS (ne pas allumer)
josan:ort_teilname_1121, bestaetigung:gehalten_sie_1122, netz:app_config_wache, rechte:gesundheit_lesen_katalog_1122, toutes les clés perf (dont perf:huelle_leitstand_1123, perf:smart_ruhe_lesen_1119), zeit:zf_mineurs, lohn:urlaub_kuerzung_entscheidung, lohn:teamleiter_lesen, verlauf:ganz, verlauf:lohn_verdeckt sans _kv_1122, lohn:gruppe_maid_1122, kraftstoff:rueckzahlung_ausnahme, bestaetigung:zellname_fiche_1121, storage:mem_version_geparkt_1121, netz:lese_reprise_einmal_1123.

## 4. Méthode d'une pose (un geste à la fois)
1. Annonce au bus (M3, M6.ctrl) + send_message à CTRL **avant** tout changement au staging.
2. Staging : deploy ou UPDATE `value || '<json>'::jsonb` (jamais retirer une clé ; un groupe = un seul UPDATE).
3. cmp-paie AVANT/APRÈS au staging (`node scripts/daten/cmp-paie-nov.mjs <a> <b> --monde staging --monat 2026-11`) → IDENTIQUE.
4. Carte CTRL (cible) + **OUI M3** (paie/temps) + contrôle LIENS à 0 lien mal attribué.
5. Prod, même geste ; carte après = cible clé par clé ; cmp prod ; +5 (journaux 5 min, 0 erreur).
6. Ligne dans FILE.md, CMP-PAIE-1122.md, page de suivi.

Scripts (sans secret, chemins à adapter : ils lisent `$S` = le scratchpad de M6) : `travail/M6/NUIT-1121/outils-pose/`
- `sg.sh <tag> <carte-avant> <carte-cible>` : allumage d'un groupe de clés (diff, STOP si une clé est retirée, cmp, +5).
- `staging-gen.sh <tag> <branche> <sha10> <base10>` et `prod.sh <tag> <sha10> <base10> <carte-avant>` : deploy d'un train.
- `plus5c.sh` : les 5 minutes de journaux. `prefixe.py` : préfixe d'une ligne FILE.md.

## 5. Ce qui manque (à continuer par M8)
**A. Clés en prod jamais allumées (oublis trouvés par l'audit, n°1057)** — chacune : carte CTRL + OUI M3, staging puis prod :
- unterkunft:zwei_klicks_ein_eintrag_1123 (T8, d3-20)
- ma:sakra_aushang_maid_1122 (n°1038, « après R9 + OUI carte M3 »)
- statistik:perioden_berlin_1122 (1042, après R9)
- ui:material_woche_verbrauch_1119 (1034)
- demo:werksreset_uk_probleme_1122 (982)
- statistik:teil_ablage_ehrlich_1122 (1004, touche paie/stat → OUI M3 obligatoire)
- abwesenheit:zurueckziehen_maid_1122 (1045 / 1050 / 1053)
- à vérifier d'abord : lohn:ist_schritte_schreiben_1117 (1020), lohn:zb_team_nur_sakra_1119 (184), sweep:refus_am_zustand_1122 (607, outil seul)

Restent éteintes (décision ou règle) : planung:vertrag_kontingent_sperre_1119 (996, décision M3+M8), planung:vertrag_kontingent_toleranz_1120 (même famille, à confirmer M3), verlauf:lohn_verdeckt_kv_1122 (794, jamais seule).
Sans objet (lots absorbés) : 700, 753, 609, 862, 743 (leurs clés restent absentes). planung:vertrag_kontingent_basis_1122 = woche est la valeur normale.

**B. Au bilan du propriétaire (ne rien faire seul)**
- n°1056 : 669 captures retirées de l'arbre (db4fd78269) ; la purge de l'historique demanderait un force-push → interdit, décision du propriétaire.
- commit cccc033a47 avec l'auteur « Claude » → au bilan.
- les 10 constats (lignes classées « constat » dans FILE.md).

**C. Suites ouvertes**
- 606 : d3-01 et d3-07 restants.
- lohn:gruppe_maid_1122 : liste C, ne pas allumer sans ordre.
- recompte n°1040.
- au_fehlt du 23.11 10:55Z (à surveiller à l'heure dite).
- 334 accusés en retard au bus (à solder).
- SYNC toutes les 15 min avec M3 et CTRL.

## 6. Où lire
- File : `travail/M6/NUIT-1121/FILE.md` (lignes 1054–1058 pour la nuit).
- Décisions : `travail/M6/NUIT-1121/DECISIONS-PROPRIETAIRE.md`.
- Cartes : `travail/M4/controle/`.
- Page de suivi : https://claude.ai/artifact/GcnTNuVdJm4vNH4HXq6t3S (M6 la republie encore jusqu'à ce que M8 la reprenne).
