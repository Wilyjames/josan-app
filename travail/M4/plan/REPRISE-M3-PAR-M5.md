# REPRISE DU TRAVAIL DE M3 PAR M5 — ordre du propriétaire (12:35Z)
Ordre du propriétaire, mot pour mot : « M3 n'est plus dispo jusqu'à 16.30 … envoie toutes ses fenêtres à M5 ».
Donc, de 12:35Z à 16:30Z, M5 porte TOUS les couloirs et TOUS les items de M3, dans LEUR train (règle des trains : rien ne change de train).

## Règles de la reprise (DÉCIDÉ M4)
- M5 ouvre des fenêtres pour les couloirs de M3, au plus 15 sessions sur son compte en tout. Elles reçoivent leur rôle à la création, avec le bon modèle : claude-opus-5-5 pour la paie, les droits et le SQL (paiea39, lohnein, app37, lu, lz) ; claude-opus-5 pour le reste. M5 regroupe les couloirs s'il manque de place. Les couloirs urgents passent d'abord, dans l'ordre ci-dessous.
- Une fenêtre M5 reprend la branche M3 à sa tête du tableau sur une branche NEUVE m5/<même suffixe>-r (ex. m3/t41-plan-a-1114 → m5/t41-plan-a-1114-r), partie de cette tête. Commits normaux. Jamais de rebase, jamais de force-push. Le RENDU dit « remplace m3/… @tête ».
- Les branches m3/* ne bougent plus. Si une fenêtre M3 pousse encore, M5 le signale à M4.
- Les quatre yeux paie (ancien paiea39) passent à une fenêtre M5 en claude-opus-5-5, qui ne code pas ce qu'elle relit.
- Les fenêtres ne lisent JAMAIS la prod : les lectures prod passent par M4.
- À 16:30Z, M4 décide du retour : par défaut, chaque couloir reste à celui qui le tient alors, pour finir son train en cours.

## Têtes des branches M3 à 12:35Z (origin)
- m3/t39-1112 @ec55cdbe01
- m3/t39-37-1113 @58f7132906
- m3/t40-LE-a-1114 @3b6258e78d
- m3/t40-e5-39-1113 @7600c78db4
- m3/t40-lm-1114 @4090667209
- m3/t40-lz-1114 @6fc88ec069
- m3/t40-ma-a-1114 @58d543c82d
- m3/t40-ma-b-1114 @fa8e654840
- m3/t40-p15-cma-1114 @b471c3b4b4
- m3/t40-p18-cma-1114 @19cafde5dc
- m3/t40-p19-cma-1114 @52e0589ba4
- m3/t40-p25-cma-1114 @acd3fd9fea
- m3/t40-plan-a-1114 @d429ad055f
- m3/t40-plan-b-1114 @1761c31333
- m3/t40b-ma-b-1114 @59adeed5ab
- m3/t41-LE-a-1114 @6c495faecf
- m3/t41-le-b-1114 @8f57550204
- m3/t41-lm-1114 @fd6d9e5b61
- m3/t41-lm2-1114 @259783ebcf
- m3/t41-ln-a-1114 @7013baf7d0
- m3/t41-lu-1114 @d48538813a
- m3/t41-lz-1114 @f3da4adbbd
- m3/t41-ma-a-1114 @3dc9d41216
- m3/t41-ma-b-1114 @559bae0df1
- m3/t41-p47-cma-1114 @763e437c2d
- m3/t41-p75-cma-1114 @ab135aa19d
- m3/t41-plan-a-1114 @330b20e6ee
- m3/t41-plan-b-1114 @16a6a4fced
- m3/t42-f3-plan-a-1114 @d3863eee1b
- m3/t42-le-b-1114 @96f4282b9a
- m3/t42-lm-1114 @7fb66a34e3
- m3/t42-ln-a-1114 @4d7db67f7c
- m3/t42-lu-1114 @83b397d840
- m3/t42-lz-1114 @c0fe907d7f
- m3/t42-ma-a-1114 @3c7971a664
- m3/t42-ma-b-1114 @990a12ce89
- m3/t42-plan-a-1114 @8cc78f1df0
- m3/t42-plan-b-1114 @16a6a4fced

## Ouvert, par ordre d'urgence
1. GEL 39 (porte la pose) : t36 e1-maplan + e1-stammdaten à régénérer (couloir design-stamm5 / a2-stamm, dernier commit a75180d367). Branche m5/t39-e1-1114, partie du gel @bb2bd27e98. Aucune assertion retirée.
2. RÈGLE DURE : prénom réel dans wocheErsetzenPlan.js l.331 (plan-a) : retiré AVANT toute fusion du 42.
3. Paie, quatre yeux (E69) : relire P22 et P39 sur train41-cand-v2 @487e4dc281 ; la correction de P22 entre en avant (delta lm2 @425ac66a62 → @c5fb66783c). Le 41 n'est pas prêt avant ce OK. Relire aussi P49 (le SQL est dans travail/M3.paiea39/p49-sql/ ; lnOptimierung.js : minijobGrenze sans mois).
4. plan-a :
   - F3 (42) refait PAR-DESSUS F6 (40), sans citer 429970 ;
   - kv-nicht-planbar (planung.js, 67 lignes, et papierkorb/logic.js, 1 ligne) ;
   - d2-veraltete ;
   - P122 planung.js (null au lieu du KV) ;
   - P97 duplikationSchreiben.js SANS clé AUS : en ajouter une.
5. plan-b : lignes MaPlan.jsx de P18 (travail/M4/lignes/T40/P18.txt) ; waOhneUmhaengen.js, clé vide.
6. rech (41) : t05-nachmeldung-reklamation (ancre ma-stunden-nachmelden-knopf) ; audit-schirm-rendu (P18). P59 est fermé (= PN-19, ton C3).
7. ma-b : startWahl.js (P47) ; P104 selon la décision M4 de 11:58Z. ma-a : P57-B attend TA branche C9 (m5/t41-c9-1114). P58 sur maStart*.js est couvert par H6 (PERF, E77).
8. Doublons : un seul écrivain par fichier, M5 désigne.
   - (b) t41-LE-a (lohnein) et t41-lm2 (app37) : 54 fichiers (lohn/buero.js, bueroPlausi.js, BueroTab.jsx, LohnBereich.jsx, NachweisTab.jsx, nachweis.js, abschluss/*, kvLeseQuellen.js l.207…) ;
   - (e) t41-lu, t41-lz et t41-ma-b sur abwesenheit (logic.js, AbwesenheitenView.jsx, resturlaub.js).
9. lnp3 :
   - SM-11 part LN : DOUBLON de P40 part ln (déjà posé @bff80fea3a), NE PAS poser SM-11-ln.txt (lnp3, 12:24Z) ;
   - P75 D9 (lnPapier.js lnBildAlsPdf étendu, clé ln:foto_pdf AUS) ;
   - A22 part client NK (erfasstVonMaId, clés conf/conf2 par maId), clé AUS.
10. P55 (rech) : ligne styles.js .ma-antrag-aktionen à déposer (travail/M4/lignes/T42/).
11. Rendus déjà faits (ne pas refaire, seulement suivre l'assembleuse) : voir SYNC-COORD 12:10Z et travail/M4/controle/SUIVI.md.
Sources : travail/M3/ordres/, travail/M4/controle/SUIVI.md, PORTEURS-40-43.md, registre/TRAIN-40..43.txt.

## OÙ CHAQUE FENÊTRE M3 S'EST ARRÊTÉE (ordre du propriétaire, 12:38Z : « M5 doit reprendre où M3 s'est arrêté »)
On ne recommence rien. Chaque fenêtre M5 lit d'abord le DERNIER message de la fenêtre M3 qu'elle reprend (inbox/M3/<id>.md), puis ses ordres (travail/M3/ordres/ORDRES-<couloir>*.md). Elle repart de la tête de sa branche, au point exact écrit dans ce message.

| fenêtre M3 | dernier message (inbox/M3) | où elle en était |
|---|---|---|
| app37 | 20261114T122444Z-M3_app37-M3-59g1 | LM tout rendu, en attente. Reste : doublons (b) avec lohnein |
| lnp3 | 20261114T122427Z-M3_lnp3-M3-dt8p | SM-11 LN = doublon de P40, à ne pas poser. Reste : P75 D9, A22 client NK |
| lohnein | 20261114T121237Z-M3_lohnein-M3-4lbn | merge du gel fait : t40 @3b6258e78d, t41 @6c495faecf + correction des doublons. Reste : doublons (b) |
| lu | 20261114T123142Z-M3_lu-M3-edw3 | P43 v3 rendu : t41 @d48538813a, t42 @83b397d840. Reste : 1 ligne de fiche (réserve de paiea39) ; doublons (e) |
| ma-a | 20261114T121402Z-M3_ma-a-M3-7r8c | P105 rendu (6 points clos). Reste : P57-B (attend C9) |
| ma-b | 20261114T122651Z-M3_ma-b-M3-5uvy | t40b @59adeed5ab, seuils @2b049df55f, P47 @763e437c2d, P75 @ab135aa19d rendus. Reste : startWahl.js (P47), doublons (e) |
| paiea39 | 20261114T122454Z-M3_paiea39-M3-is19 | P43 v2 OK sous réserve d'1 ligne. Reste : quatre yeux P22 et P39 (E69), P49 |
| plan-a | 20261114T122827Z-M3_plan-a-M3-g37k | P95 : rien côté client ; lignes App.jsx de F3 recalées sur le gel. Reste : F3 par-dessus F6 sans 429970, prénom l.331, P122, P97, kv-nicht-planbar, d2 |
| plan-b | 20261114T123223Z-M3_plan-b-M3-gbxs | Question ouverte « A22 client : forme de la clé conf/conf2 et contenu de 433730 ? » : la réponse est chez A.mig (433730). Reste : lignes MaPlan.jsx de P18, waOhneUmhaengen.js |
| rech | 20261114T120406Z-M3_rech-M3-tpxw | P104 part LZ posée t42 @3bbee5ed05. Reste : t05 ancre, audit-schirm-rendu (P18), ligne styles.js de P55 |
| lz | (voir branches t40/t41/t42-lz-1114) | Reste : doublons (e) abwesenheit |

## MISE À JOUR 12:42Z, d'après les dernières synchros de M3 (12:25Z et 12:30Z, inbox/M4 …beht et …hpzg)
FAIT par M3 avant l'arrêt (ne pas refaire) :
- prénom réel retiré par plan-a (et 1 de plus trouvé) ;
- F3 refait par-dessus F6 ;
- lignes MaPlan.jsx de P18 déposées, et waOhneUmhaengen corrigé @1761c31333 (plan-b) ;
- P104 refait sous clé AUS (ma-b) ;
- P49 corrigé (paiea39 t42 @96f4282b9a, app37 @722683c537 et @e10a743fb2, banc @7fb66a34e3) ;
- P58 lu @8cef996d81 ; P75 lnp3 @7013baf7d0 ; P43 v3 lu (t41 @d48538813a, t42 @83b397d840).
RÉPARTITION FAITE par M3 à 12:30Z (suivre ces porteurs) : e1 du gel 39 → plan-a ; A22 client → plan-b ; P61 → ma-a ; ma-b t40 → m3/t40b-ma-b-1114 (remplace e1f10b2eec).
RESTE (en plus du tableau ci-dessus) : E69, l'assembleuse prend P22 @c5fb66783c et P39 @8129ad4fc1 (M4 → CTRL) ; lohnein P33 attend C2a (firmenkosten.js, M5) ; plan-a signale un doublon de clé dans le candidat 40 (détail au bus) ; réserve de paiea39 sur la fiche P43 (1 ligne).
