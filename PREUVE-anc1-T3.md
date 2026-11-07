# PREUVE-anc1-T3 — ANC1 delta 2 dc77bba46 et ANC3 delta 8633c4361 (contre-relectures)

C.rel-anc1, 07.11.2026. RENDU zbwo (ANC1) et odn5 (ANC3).

## ANC1 dc77bba46 : ACCEPTÉ
- patch-id base..tête 5784527e3db8… et delta db8972d56ddb… : conformes. Delta : TeamleiterBereich.jsx 1 ligne, banc anc1-k16 +1 pose, V3 1 décision, TABLEAU.
- Pose : `data-anker` conditionnel sur la tuile KPI d'AlleAufgaben (TeamleiterBereich.jsx:1034) ; TAA_KPIS:515 contient bien `id: "ueberfaellig"` ; `klickbar()` (logic.js:1504) n'écrase aucun data-anker. L'ancre est donc RENDUE (une tuile) : la re-signature V3 « resolu » correspond à une pose réelle (B-1 de T1 ne revient pas). Décision A (yviu) suivie ; banc agenten-format-alle-aufgaben non touché et vert.
- Portes sur la tête : leser --pruefen 0, kontrolle 0, v3 0 ; refus-motif-leer 0 ; eslint 0 ; vitest agenten-format-alle-aufgaben + anc1-k16 + modules/koordination = 55 fichiers, 843 essais, 0 rouge.
- Mutants : Q1 retirer l'ancre → banc 1, v3 1 (tué) ; Q2 mauvaise tuile → banc 1 (tué) ; Q4 sur toutes les tuiles → banc 1 (tué) ; **Q3 renommer l'id "ueberfaellig" dans TAA_KPIS → banc 0, v3 0 (survit)**.
- m-4 (mineur) : la garde lit la ternaire, pas la table ; si l'id de la tuile change, l'ancre disparaît sans bruit et V3 la compte encore résolue. Ajouter au banc une assertion `id: "ueberfaellig"` dans TAA_KPIS.
- objekt, jg-root : motifs écrits, aucune pose, rien compté. chefin-rentab-defizit : non livré (arbitrage C na20 en attente de livraison).

## ANC3 8633c4361 : ACCEPTÉ
- patch-id base..tête 9941e94b425a… et delta 8b3db07b9f28… : conformes. Delta : 1 ligne de TABLEAU/ANC3.md (décision B : statu quo Häuser). src/ et lecteurs identiques à 27b9538c3 (vérifié par diff --stat) : T1 anc3 vaut.

## Fusion ANC1 dc77bba46 + ANC3 8633c4361
merge-tree propre ; sur l'arbre fusionné leser kontrolle 0, v3 0.
