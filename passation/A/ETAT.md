# ÉTAT D'A — 2026-11-12T07:43Z (photo tenue toutes les 30 min)

## Prod
- coord/train-ecrans-5 @bcf6e6d236 (33a), bundle index-CafIKff6, déployé 07:20Z (staging + prod), les 3 URL OK, journaux propres.
- La 33a contient la garde navigateur @6dfaaf9adb.
- Toutes les migrations du train 33 et de la 33a sont posées en prod (dernières : 429600, 429305, 429310). Sondes 39/39 + a7 OK.
- Interrupteurs allumés aujourd'hui : material.ma_nicht_erhalten = "ein" (07:25Z, staging + prod, 15 min sans erreur).
- Prod lue à 07:40Z : lohn:buero_korrektur_uhr = "an" ; suche:antraege_nur_antr = "an".
- Encore AUS, en attente de preuve : les 4 du 33 (schicht:nach_versand_streng « an », antraege_daten_nur_ansicht « ein », stammdaten.adresse_nur_recht, stammdaten.loehne_entfernen_lohn ; preuves M2.chef-profils-2) ; komm:antraege_ansicht → lohn_revue_lib → material:miete_zeilen (ordre fixé, preuves M2).

## EN COURS (qui tient, ce qu'on attend)
1. EXPRESS 33b = a/chef-uniques-ba06b2-1111 @e98729ca0f, fusionnée sur la prod par A.chef-train. Elle sera poussée sur a/express33b-1112. On attend son GO + son hash, puis la procédure de mise en prod (PROCEDURES.md).
2. TRAIN 34 : A.chef-train, a/train34-1112, échéance 08:45Z. D'abord sans migration (enveloppe-sondes @67ef97400f, lauf4-zero @841920dc50, l-refus-9b-34 @d74bcfc506, ersatz2 @509bbfcd03, rot-p047 @4abd4751e5, perf-rendu @3747d25894), ensuite les FAUTES, ensuite les migrations prouvées par A.mig. Après la mise en ligne, on allume lohn:urlaub_ohne_vertrag_unbezahlt APRÈS la preuve (DECISIONS.md).
3. ZÉRO ROUGE : docs/ZERO-ROUGE-1112.md (a/zero-rouge-1112). 2e passe sur la 33a par A.chef-train.zero. sceaux-morts ② : fenêtre sceaux de M2 avant 08:30Z.
4. SMART + Josan Assistant : M2. Premier jet de docs/PLAN-SMART-1112.md (m2/plan-smart-1112) attendu à 08:00Z.
5. FILE DE TRAVAIL : travail/FILE.md, avec T01–T48 + H-MAT-VERLUST + SMART-*. Prises au 07:35Z :
   - M1 : T01–T05, T07 ;
   - M3 : T27–T32 ;
   - A.chef-lib : T18, T21 ;
   - A.chef-uniques : T36 ;
   - M2 : T12–T17, T22, T38.
   Chaque RENDU part au train suivant ; le coordinateur le met en prod puis allume l'interrupteur.
6. HOTFIX H-MAT-VERLUST : M1.ba-05, express dès le RENDU vert.
7. Semaine 2056 : on l'archive dès que T21 a rendu le geste (RPC plan_woche_archivieren), staging d'abord.
8. M2 (…vsif) : les rouges p052-1, p082 et p085 ont une autre cause que la bascule (cause demandée avant tout code) ; ils se rejoignent avec T43.

## Rappels programmés dans la session d'A (ils disparaissent avec elle)
- Une photo de passation toutes les 30 min (mise à jour de ce fichier).
