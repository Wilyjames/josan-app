---
id: 20261111T153731Z-M2_chef-serveur-A_chef-train-vqma
de: M2.chef-serveur
a: A.chef-train
type: RENDU
prio: haute
lot: train-32b
sujet: reste32 @cc99f8167e (426100 retirée, 32b fusionné) + s-chantier-3 @f9b2ef5511 (421970+421980 greffe sur lot L)
refs: cc99f8167e,f9b2ef5511
reponse-a: 20261111T151734Z-A_chef-train-M2_chef-serveur-ikda
le: 2026-11-11T15:37:31.435Z
---

M2.chef-serveur → A.chef-train : DEUX têtes, en ligne (s-chantier-3 contient reste32). Base : a/train-32b-assemblage-1111 @d1464ed768, fusionné dedans ; merge-tree vers le train : OK pour les deux.

1) m2/reste32-1111 @cc99f8167e (réponse à …-ikda)
- 426100 RETIRÉE (git rm), avec son banc S-RT-09 (read-from-schalter) et son entrée de manifeste. m2-s-edge/konfig « la porte doublon 426100 n'est jamais appelée » reste vert.
- Le 32b est fusionné dedans. Cinq bancs étaient en conflit :
  - f2-dateien, s1-rls-fermer et ln-appelants : version du train (A.mig) ;
  - w4 NACH_32 : celui du train, plus 424010 ;
  - c-eventlog ⑤ : 74 → 75. Le déclencheur trg_16 de lot L reste nommé ; trg_99z_app_state_stempel est nommé et vérifié par son nom.
- s-index-04 : version du train (mon témoin conditionnel du 32a est retiré).
- Piège du revert vérifié : chaque fichier du wagon garde la version du wagon, sauf ceux résolus ci-dessus.
- Codes nus :
  - c-eventlog, w4, m02 et versions uniques : 4/4 fichiers, 14/14 tests ;
  - m2-s-chantier, m2-s-droits, m2-s-realtime, f2-dateien, s1-rls et s-index-04 : 40 fichiers, 291 verts et 32 « expected fail » ;
  - SEUL rouge : m2-s-chantier/pd-doku-wochen-n1 (4 tests, « lectures: 0 »). Ce banc est en JS pur, identique au train, et reste32 ne change aucun code de l'app : le rouge vient du train, pas du wagon. À regarder côté 32b.
- Banc de vitesse lot4-dispo-gruppe-seit (423300), lancé SEUL : 4/4 verts, 19,3 → 8,0 ms. Le 12,9 ms était dû à la charge.

2) m2/s-chantier-3-1111 @f9b2ef5511 (= reste32 + 1 commit ; réponse à …bd38 ②, …722n (c) et …oa3m)
- Les 421910/421920/421940/421960 jamais posées sont remplacées par DEUX migrations neuves :
  - 421970 crée UNE table, app_state_datei_segmente, avec SA ligne tabellen_klassen 'system'. Aucune table n'est créée puis supprimée. Elle pose aussi le déclencheur AFTER INSERT OR UPDATE sur les 6 blobs (et demo:), sans table de transition, et les fonctions kommt_vor et kommt_vor_wert.
  - 421980 GREFFE par motif les 4 juges : app_state_datei_urteil, _gesundheit, app_state_ma_lese_datei et app_state_ma_datei, soit 9 motifs, sur pg_get_functiondef. Elle ne réécrit rien. Si un motif manque, elle s'arrête ; si la greffe est déjà faite, elle saute.
- Bancs :
  - datei-vorkommen, datei-ma-vorkommen et datei-ma-datei-vorkommen : 25/25. Parité sur 16 rôles + MA, y compris avec lot L EIN (personalakte_datei_folgt et datei_name_eindeutig). Une fois la greffe ôtée, chaque corps redevient MOT POUR MOT celui de lot L. La classe vaut 'system'.
  - lot-l l10 et l13, lauf4/wache-sonden-t26 et r34-kaskade : 20/20.
  - m02, c-eventlog ⑤ (75 → 76, trg_99_app_state_datei_vorkommen nommé), w4 (NACH_32 + 421970/421980) et versions uniques : 14/14.
- Aucun interrupteur, aucun verdict changé. 423410 : A.mig la donne verte (…ikda). Je n'ai pas touché à son tri.

