# RELÈVE — A.chef-train (11.11, écrite à ~08:35Z)

Ancienne session du chef : session_016ocQJYYnpNLuFWKwPQTJHz. Coordinateur A : session_016ocQJbH7Ku9QmZL6sSaMP1.
Le compte a été arrêté par sa limite d'usage de ~04:09Z à ~08:10Z. Marques : [GIT] = relu par moi dans git ; [DIT] = rendu d'une fenêtre ou de A, non rejoué par moi.
Aucune de mes fenêtres n'a de geste sur le staging ni sur la prod : push sur coord/train-ecrans-5, deploy, migrations, fonctions edge, interrupteurs restent chez A.
Chaîne de battement « Bus A.chef-train 5 min » : plus aucune en attente (non reprogrammée).

## 1. Fenêtres (têtes relues par git ls-remote à 08:33Z, AVANT les réponses de sauvegarde — voir §8 pour les têtes finales)

| adresse | ancienne session | branche | tête [GIT] | POINT D'ARRÊT |
|---|---|---|---|---|
| A.t31 | session_016ocQJXohUuSZPZsFzfG6HD | a/train-31-assemblage-1111 | 8429f3f0c2 | 34 fontes + commit d'artefacts ; banc ciblé (2e lot) en cours à l'arrêt ; les 7 points de A PAS encore faits (§2) |
| A.t32 | session_016ocQJZaFQAzSnRwJ7qV8GV | (aucune branche à 08:33Z) | — | préparation J / L / C rendue par message (§4) ; attend la tête du train 31 et les RENDU de M1 |
| A.file | session_016ocQJYYBMAs255XqDLKW6v | a/file-1111 | eab5c3ab2e | FILE-WAGONS.md §8 : 23 prêts / 2 conflits ; VERDICTS des exclus demandés à 03:57Z, envoi non confirmé (§3) |
| A.mig | session_016ocQJbvNAzRAjF3Kr8VYGt | a/mig-1111 | ba8717c598 | 6 du train 30 relues (§5) ; 39 des branches relues (§5) ; dossier des 9 du train 31 demandé à 04:01Z, pas rendu |
| A.inter | session_016ocQJc4HRcqoU7cwwy36eZ | a/inter-1111 | b553125e4c | branche poussée, AUCUN rendu reçu (non relu par moi) |
| A.prod | session_016ocQJZVg4nh3txUvq1Y5tB | a/prod-controle-1111 | 0ba06ffb07 | branche poussée, AUCUN rendu reçu (non relu par moi) |
| A.edge | session_016ocQJYNpnSWP3QqxsKAcqT — ARCHIVÉE par moi à 03:57Z | a/edge-1111 | 6a5978ae85 (rendu à 82f06beab8 ; +1 commit vu après) | dossier rendu, 2 × DOUTE (§6) ; se rouvre à la prochaine fonction de M2.s-edge |

Doublons ouverts puis archivés par moi à ~03:47Z (A avait déjà ouvert les siens) : b1 session_016ocQJZYYxVoSNvxsx9hSD2, b2 session_016ocQJaKPU56N12vSdxrUjd, b3 session_016ocQJXgQBWC53JKwHzWyQK, b4 session_016ocQJa1NWKRzVuuGubcub6, b5 session_016ocQJajPMAheKYmNckQxcV, b6 session_016ocQJZnwdwp45emGrVoD9A, t30 session_016ocQJYvHtUXYVL5zpWxZ6e. Rien à en reprendre.
Tenues par A lui-même : A.b1–A.b6 (banc entier) et le poste A.t30 (train 30).
Premier commit d'A.file et d'A.edge : porte une ligne Co-Authored-By (harnais), non réécrit ; règle donnée à toutes : plus aucune ligne Co-Authored-By ni nom de modèle.

## 2. TRAIN 31

Tête d'assemblage [GIT] : origin/a/train-31-assemblage-1111 @8429f3f0c2 — base 2a8b95bc09 (candidate du train 30), 0 derrière / 459 devant ; invariants relus par moi : App.jsx 22520, styles.js 21440, roles.js 1901.
Dernier commit : « artefacts refabriqués par la chaîne (kontrollen 2 passages) ».
[DIT A.t31, 04:07Z] chaîne 0 partout (kontrollen 2 passages), deux portes 0 ; banc ciblé en cours (2e lot : modules touchés + src/lib), codes NON rendus ; build non rendu.

Wagons fondus, dans l'ordre [GIT, git log --first-parent] (34) :
 1. a/fix-lib-2-1111 @6d31bbf364
 2. a/fix-styles-1111 @8886bbb4b0
 3. a/fix-lib-3-1111 @e787c03a98
 4. a/lot-d-feld-merge-1111 @ae368f2b0b
 5. a/lot-m-ma-schnell-1111 @e970f0207c
 6. a/lot-h-banc-rapide-1111 @e6b35ddcbc
 7. a/rev-bestaetigung-1111 @ebf9558afc
 8. a/rev-audit-1111 @2f5b3a6dcc
 9. a/rev-einsatzsteuerung-1111 @496dff4d85
10. a/rev-ma-einreichen-1111 @3f130d7a51
11. a/rev-ln-1111 @26d9fa1e88
12. a/rev-notation-1111 @476fe4c0bb
13. a/rev-ma-design-1111 @7a09d56683
14. a/rev-fuhrpark-1111 @24cf919747
15. a/rev-notifications-1111 @81237a0a5d
16. a/rev-pflichten-1111 @fb82635cf3
17. a/rev-rechte-1111 @ca7709ef22
18. a/rev-stammdaten-1111 @43246066d8
19. a/rev-projekte-1111 @03801bf5ff
20. a/rev-phasec-1111 @166c5a9c10
21. a/rev-tutorial-1111 @32f2524cc0
22. a/rev-todo-1111 @25e755ef63
23. a/lot-k-paie-reste-1111 @9d7684a035
24. a/rev-dokumentation-1111 @108ccd7360
25. a/rev-datencenter-1111 @992228966b
26. a/rev-dateien-1111 @694cbb5db1
27. a/corr-g3-divers-1111 @17aab2113b
28. a/rev-components-1111 @c1b1312db7
29. a/rev-verlauf-1111 @2af3435417
30. a/rev-statistik-1111 @b566f39087
31. a/rev-zeitbefund-1111 @f18b5f769e
32. a/rev-smart-1111 @8d2b17a694
33. a/rev-papierkorb-1111 @a53999bf60
34. a/rev-pwa-1111 @c5ca6e3ad1

Exclus par A.t31 pour conflit de code [DIT] : lot-g (src/modules/lohn/klaerung.js), rev-dispoteam (chat/components/AlleMitarbeiterKanal.jsx), rev-mateam (maTeamB1/TeamMaB1.jsx).

CE QUI RESTE À FAIRE sur le train 31 (décisions de A, 03:56Z–08:30Z ; AUCUNE n'est faite à la tête 8429f3f0c2) :
1. RETIRER lot-h : `git revert -m 1 82abeeead9` (fonte de a/lot-h-banc-rapide-1111 @e6b35ddcbc). Sa fonte a écrasé dans src/modules/einsatzsteuerung/__tests__/hotfix-0611-rpc-woche-pglite.test.js les corrections du train 29 (7aedd11d5c, cfe42ddb4d) : à 8429f3f0c2 ce fichier diffère de la candidate (30+/24−) [GIT]. Après le revert : vérifier qu'il est redevenu identique à la candidate, rejouer ce banc seul, invariants. Sort avec lui : migration 301000.
2. src/lib, 5 wagons rendus à A : a/l-horsligne-1111 8cdf54e2f6 (BLOQUANT P100-06), a/l-p083-1111 8a9a77bd6f, a/l-p028-1111 d6c2ad9162, a/l-pdf-1111 afd6929f85, a/l-p098-1111 f77f00f1d7. Têtes plus neuves (l-horsligne 854eb12723, l-woche 66fcb54adf) : seulement une fois rendues à A sur le bus.
3. styles : a/fix-styles-1111 8886bbb4b0 EST DÉJÀ FONDU (ddaefcbec, 2e fonte). Consigne de A à 08:30Z : « ne pas fondre fix-styles 8886bbb4b0 ni u-styles 1777a975dd, attendre le wagon u-styles n°3 ». → à trancher avec A par le chef neuf : garder la fonte de fix-styles (le wagon n°3 la contient-il ?) ou la retirer par revert. Je ne l'ai pas tranché.
4. a/rev-koordination-1111 70719f19d1 (lève R6, rechte/rollen-inventar-wache.test.js:44) + a/u-roles 86fd6acd54 (nommé par A à 08:30Z, non mesuré par moi) ; rejouer rollen-inventar-wache après fusion.
5. Têtes NEUVES rendues sur le bus, à refondre par-dessus les anciennes (ancêtre + merge-tree d'abord) : rev-fuhrpark 0d1e9b4dda (migration 308000), rev-bestaetigung 931156d66d, rev-projekte 9f392592fa, rev-dokumentation c4415be2c0, rev-dateien 188a4bbf69, rev-zeitbefund 87a72c5384 ; neufs : rev-abwesenheit a9e0905ca9, rev-fahrgemeinschaft 0fad43a98e, m1/c-kraft-1111 70847ab99a, m1/c-antraege-1111 1a7c31dcf5, corr-verwaltung d629466273. rev-statistik 347b40470 : CONFLIT (dokumentation/__tests__/buecher.test.js contre rev-dokumentation 47a0441166) → pas fondre.
6. rev-dispoteam et rev-mateam : SORTIS du train 31 (train 33, après fusion de la tête du 31 par M1.t-dispoteam / M1.t-mateam). lot-m reste ; porteur de lot-m en cas de conflit : M1.chef-lots.
7. Rouges DITS, à rejouer verts sinon revert de la fonte : rev-papierkorb (2), rev-datencenter (buecher.test.js), rev-ma-profil (w2-datenschicht:192).
8. Fontes restantes par blocs d'environ 10, banc ciblé après chaque bloc ; un wagon rouge est retiré (revert de sa fonte), pas attendu.
9. Wagon à venir d'A.q-liens « LIENS-LAUF-4.json compact » : à part, fondu EN PREMIER dans son train, la chaîne doit refabriquer le fichier dans le même format, sinon exclu. A.t31 n'a pas répondu sur le risque.
10. Fermeture du train 31 : au deploy du train 30. Dès que A pousse la tête du train 30 : la fusionner (merge), puis chaîne + deux portes + banc ciblé + build, RENDU à A, puis banc entier (A.b1–b6, chez A).
Rouges du train 30 que le train 31 ne doit PAS s'imputer et recevra corrigés en fusionnant sa tête [DIT A + A.t31] : audit-knopf-ohne-grund ; v10.be-recettes-310 point 5 ; lauf4/un-trou-de-motif-accepte-n-importe-quel-libelle ③ ; w4/r34-kraftstoff-ein-schreiben-je-geste-pglite ① ; verlauf k1676-aktionen-sprechen-sechs-sprachen ② ; data/s01-quellen-register ① ; lauf4/sceaux-morts-aucun-de-plus ② ; R6. (A dit à 08:30Z : 10 rouges sur 11 corrigés, chaîne en cours.)

## 3. FILE (A.file)

origin/a/file-1111 @eab5c3ab2e, FILE-WAGONS.md (§7 lib, §8 boîte de A). Délégation de A : A.file lit la boîte de A, relit chaque RENDU de wagon dans git, écrit l'accusé AU NOM de A pour les wagons seulement (24 faits [DIT]), ne touche à aucun autre message.
État [DIT A.file, 04:00Z] : 25 wagons de la boîte de A mesurés contre a/train-31-assemblage-1111 @8429f3f0c2 → 23 PRÊTS, 2 CONFLITS (rev-chat 164fb234c4 : AlleMitarbeiterKanal.jsx contre lot-m + registre, migration 208000 ; rev-statistik 347b40470).
VERDICTS à écrire par A.file sur le bus (demandés à 03:57Z, envoi NON confirmé) : lot-g → M1 ; lot-h → M1.lot-h ; lot-c → M1.lot-c ; lot-l → M1.lot-l1/l2 ; rev-dispoteam → M1.t-dispoteam ; rev-mateam → M1.t-mateam ; copie M1.chef-lots.
Limite d'outil : `bus.mjs etat --moi A.file` est refusé (« --moi doit être A ou M1…M9 ») : la file publiée = FILE-WAGONS.md sur sa branche.
Conflits entre wagons : lot-m × rev-dispoteam, lot-m × rev-mateam, lot-m × rev-chat (même fichier).

## 4. EXPRESS 30b « hotfix Team CSS » et TRAIN 32

EXPRESS 30b (juste après le train 30) : part styles = a/u-styles-hotfix-1111 @1ec0d6070a [GIT ls-remote] (remplace 6d5f61e32d, que A.file avait mesuré PRÊT : merge-tree 0, 2 fichiers ; la tête 1ec0d6070a n'est PAS remesurée). Part Team : wagon de M1.t-dispoteam, aucun RENDU vu à 04:00Z ; il ne doit PAS toucher src/modules/chat/components/AlleMitarbeiterKanal.jsx (vise KommRubriken.jsx et sa CSS) — A.file le vérifie à l'arrivée.

TRAIN 32 — préparation d'A.t32 [DIT, mesures merge-tree contre 2a8b95bc09, 03:52Z ; rien fondu] :
- LOT J a/lot-j-geld-sicht-1111 @7dec30073c : derrière 4 / devant 12 ; un seul conflit, supabase/baseline/manifest-abweichungen.json (registre : union) ; les conflits de code dokumentation/repository.js et antraege/logic.js n'existent plus ; migrations 109000, 109100. Manque : bancs rejoués sur cette tête par M1.lot-j + RENDU.
- LOT L a/lot-l-sicherheit-1111 @20df75e5fa : `git revert ca9c91d7b4` D'ABORD, par l'assembleur (simulé propre : ramène 35 A + 7 M, invariants tenus) ; jamais de fusion directe (elle n'apporterait que 111960 et 111970, les 15 autres migrations resteraient effacées sans bruit). Puis fusion : 2 conflits d'union (manifeste ; ligne NACH_32 de w4-reihenfolge-31-32-pglite.test.js → 27 éléments). Condition d'entrée tenue dans git (c-eventlog ⑤ n: 73, trg_16_dispoprofile_fremd_fest nommé, 6e8e78b2dd). 17 migrations 111000…111970, 0 doublon. Manque : RENDU de M1.lot-l1/l2.
- LOT C a/lot-c-sid-1111 @37ceba7d0e (pas fini) : App.jsx 155+/155− (remplacement pur, accepté). 2 conflits de CODE → exclu tant qu'ils existent : einsatzsteuerung/components/SchichtDetail.jsx l.60 (il faut les deux imports berlinZeit et neueTechnischeId) ; src/styles.js l.15058 `.wm-zeit` (prendre la ligne du train). À résoudre chez M1.lot-c en fusionnant la tête du train. Entrée : aussi le banc de P029-3 vert sur l'arbre fondu (preuve A.q-p029). En dernier.
- a/parcours-090 : après le train 30, à mesurer à son RENDU.
- Séquence J → revert → L → C simulée sans conflit croisé.

## 5. MIGRATIONS (A.mig) — relecture seule, aucune base lue, rien posé

origin/a/mig-1111 @ba8717c598, RAPPORT-a-mig-1111.md (§1–§4 : les 6 du train 30 ; §5–§8 + annexes : les 39).
Les 6 du train 30 [DIT] : 101000, 102000, 106000, 106300 : rien à signaler. 106100 : doute mineur (ligne de app_state_datei_kopf qui survit à la pièce retirée ; verrou court à la pose). 106200 : la seule qui travaille à la pose (lit chaque pièce) ; durée prod inconnue ; hors pointe ; bloque la bascule de l'interrupteur datei_kopf, pas la pose. Commun : aucun DELETE, aucun DROP de données, aucun droit retiré, rejouables ; 106100 AVANT 106200. LA POSE STAGING N'EST QUE [DIT] : aucun journal dans git → relecture du registre staging par A avant la prod. PASSÉ À A à 04:01Z.
Les 39 écrites et posées nulle part [DIT, reçu à 04:08Z, PAS ENCORE PASSÉ À A quand le compte s'est arrêté — passé à 08:35Z] : preuve PGlite locale 39/39 posées et idempotentes sur les 742 de 2a8b95bc09 ; aucun doublon de numéro ; plages 400000 / 410000 / 420000 vides. DOUTES :
1. LOT L, cinq migrations RÉDUISENT un accès SANS interrupteur : 111000 (2 policies plus étroites), 111100 (on ne modifie plus le message d'un autre ; cas : message ancien sans autor_id), 111200 (compte sans rôle), 111300 (schnappschuss de state:monatsabschluss), 111400 (REVOKE EXECUTE à authenticated sur med_maske, med_stueck_verdeckt). Fermetures de fuite, mais PROTOCOLE §5/§7 : décision à inscrire par A avant la PROD.
2. LOT J 109100 : à la pose (AUS) ouvre la porte d'écriture de state:material ; preuve de parité en LECTURE seulement → banc d'écriture AUS à exiger de M1 avant staging.
3. LOT J 109000 : 8 lignes ajoutées à role_permissions sans numéro de décision.
4. 304200 (rev-verlauf) : réécrit la policy event_log_select (+14 partitions) : à comparer à la prod avant la pose.
5. Fonctions entières réécrites (lot L, 304300…) : preuve à refaire sur la tête du train au moment de fondre.
6. 20261111246000 (a/mod-unterkunft-1111) = 20261111305000 (a/rev-unterkunft-1111), même contenu : ne jamais fondre a/mod-unterkunft-1111 seule.
7. dokumente_ablauf_pruefen redéfinie à l'identique par 111910 et 301000.
8. 306100 : la poser ALLUME « digital » (défaut true). 302000 : un DELETE reste dans papierkorb_leeren après archivage dans la même transaction.
9. 309000 (variable et alias homonymes) ; 111950 jamais sans 111960.
ORDRES DURS : 104000→104100→104200 · 107000→107100 · 109000→109100 · 111900→111940 · 111950→111960 · 304000→304100→304200→304300 · 306000→306100.
À FAIRE : dossier des migrations du train 31 (104000, 104100, 104200, 303000, 306000, 306100, 308000 à la tête 0d1e9b4dda, 309000, 310000 ; 301000 sort avec lot-h), preuve rejouée sur la tête d'assemblage.

## 6. EDGE (A.edge, archivée), INTERRUPTEURS (A.inter), CONTRÔLE PROD (A.prod)

EDGE : origin/a/edge-1111 (rendu à 82f06beab8 ; tête 6a5978ae85) : RAPPORT-a-edge-1111.md, docs/schalter/edge-admin-accounts.md, edge-notify.md. Verdict : DOUTE pour les deux. admin-accounts « v14 » = ee0333200f (avant : f18152d9a3), +10/−1, droit ajouté, aucun retiré. notify « v10 » = a759d57248 (avant : 42fd2922ed), +15/−5, dépend de 20261110110400 (manifeste prod l.730). Bancs locaux 46 fichiers 527/527. LES 3 DOUTES, à lever par A par lecture, après le deploy du train 30 : (1) passage staging du 10.11 22:26Z seulement [DIT] ; (2) corps servi par la PROD inconnu (cible du retour arrière) ; (3) porte JWT d'admin-accounts non tracée → drapeau explicite égal à la ligne AVANT. Faute vue dans rz-fonction-deployer.mjs (lire() rend null pour « absente » comme pour « lecture ratée ») : non corrigée, signalée à A. PASSÉ À A à 03:57Z ; A : « rien ne part en prod avant ».
INTERRUPTEURS : origin/a/inter-1111 @b553125e4c — aucun rendu reçu ; à relire par le chef neuf. Aucune bascule, tous AUS.
CONTRÔLE PROD : origin/a/prod-controle-1111 @0ba06ffb07 — aucun rendu reçu ; à relire. Prod attendue = train 29 @ac82d59cc9, index-CWKZGTeb.js.

## 7. Ce que j'attendais de A

- La tête du train 30 poussée sur coord/train-ecrans-5 (à 08:33Z : toujours ac82d59cc9 ; candidate toujours 2a8b95bc09 sur origin) → à donner à A.t31, A.t32, A.prod.
- Le wagon de M1.t-dispoteam pour l'express 30b.
- Le RENDU à A de l-horsligne 854eb12723 et l-woche 66fcb54adf.
- Les RENDU de M1 pour J, L, C.
- La décision sur fix-styles déjà fondu (§2 point 3) et l'inscription des décisions du lot L / lot J (§5 doutes 1–3).

## 8. TÊTES FINALES après l'ordre de sauvegarde (réponses reçues 08:33Z–08:35Z ; têtes relues par git ls-remote à 08:36Z)

| adresse | branche | tête finale | POINT D'ARRÊT rendu |
|---|---|---|---|
| A.t31 | a/train-31-assemblage-1111 | fa8b2118d7 | arbre propre, aucune fusion ni revert en cours. RAPPORT-a-train-31-assemblage-1111.md. 34 fondus, 3 exclus (lot-g, rev-dispoteam, rev-mateam). Des 7 points RIEN n'est commencé. Chaîne et deux portes à 0 sur 8429f3f0c2. Banc ciblé code 1 : lot 1 = 5 rouges / 4508 ; lot 2 = 6 rouges / 24194, origine de 5 d'entre eux NON cherchée. Build JAMAIS joué. Correction NACH_32 de w4-reihenfolge committée (dans fa8b2118d7) mais NON rejouée. |
| A.t32 | a/train-32-assemblage-1111 | ef6aa6c86a | = candidate 2a8b95bc09 + RAPPORT-a-train-32-assemblage-1111.md seul, rien fondu. Têtes relevées 08:35Z : J 7dec30073c (registre seul) ; L 639dcda014 (a bougé ; revert ca9c91d7b4 propre, puis registre + NACH_32 en union ; banc ⑤ à 73 nommé : tenu) ; C ec52168554 (a bougé ; App.jsx 155/155 ; SchichtDetail résolu par le lot ; RESTE le conflit de code styles.js `.wm-zeit` → M1.lot-c ; P029-3 à prouver) ; parcours-090 e0a944f530 (WIP, 3 fichiers, banc .rouge sans correction). Mesures à rejouer contre la tête du train 31. |
| A.file | a/file-1111 | 5bdb2a5a76 | RAPPORT-a-file-1111.md, FILE-WAGONS.md §9–§10. File mesurée contre 8429f3f0c2 (fa8b2118d7 non mesuré). 39 prêts hors assemblage + 4 restes du §1. 9 VERDICTS ÉCRITS sur le bus (lot-g → M1 ; lot-h → M1.lot-h ; lot-c → M1.lot-c ; lot-l → M1.lot-l1, M1.lot-l2 ; rev-dispoteam ; rev-mateam ; copies M1.chef-lots) ; 3 NON écrits (rev-chat, rev-statistik, rev-verlauf : raison dans l'accusé seulement). 43 accusés au nom de A. 7 wagons arrivés NON mesurés — d'abord a/u-styles-hotfix-1111 n°2 @1ec0d6070a (express 30b) et q-liens @b9d4108bae. |
| A.inter | a/inter-1111 | aab721cdef | RAPPORT-a-inter-1111.md ; 5 sous-agents arrêtés. AUCUN dossier « prêt pour demande de GO » (tableau ci-dessous). |
| A.mig | a/mig-1111 | voir ls-remote ci-dessous | pas de réponse à 08:36Z |
| A.prod | a/prod-controle-1111 | voir ls-remote ci-dessous | pas de réponse à 08:36Z |

Arrivées notées par A.file après la v1 (toutes mesurées PRÊT contre 8429f3f0c2 sauf mention) :
- RENDUS à A, donc bons pour le train 31 : l-horsligne 854eb12723 ; l-woche v2 0fe9295e0b (remplace 66fcb54adf) ; l-p028 v2 a44c494be4 ; l-pdf v2 fe8a63c28e ; u-styles 1777a975dd (remplace 54810daad0 — mais A dit d'attendre le wagon u-styles n°3).
- Neufs : l-f19 4fcd7b2b18, q-waechter c0452b9775, q-f22b 1f1017fa9d, m1/c-material 156b79e9c8, rev-ma-profil dee425c598, rev-durchfuehrung ff9b1d5d3d, rev-ma-einreichen e5814ebb6b, rev-abschluss be812ca0f5, rev-ketten 8a7c859063, rev-pflichten 3457393dda, u-roles-2 86fd6acd54 (roles.js 1+/1−, à fondre AVEC rev-koordination 70719f19d1).
- CONFLIT : rev-mateam 52c897589 (TeamMaB1.jsx contre lot-m).
- ROUGE dit par l'auteur : rev-verlauf f8dad9fd57 (3 bancs de harnais rouges tant que 2 lignes du lot L ne sont pas posées ; migrations 304000–304300) → proposé au train 32, avec le lot L.
- Aucun wagon en file ne touche LIENS-LAUF-4.json ni liens.mjs.

INTERRUPTEURS — tableau d'A.inter [DIT], tous AUS, rien basculé :
1. eigen_zeile — code en prod (train 29), 20261110120000 posée ; dossier pas écrit, bancs sans-collision non joués.
2. bestaetigung:woche_ablehnung_kommend (n° 12, CHANGE des heures de paie) — code dans la candidate du train 30 ; dossier à faire, banc r6 non joué.
3. entscheidungen:nur_recht (P030-3, RÉDUIT un profil) — fix-lib-3 e787c03a98 ; fiche à créer, 32 bancs non rejoués.
4. komm:antraege_ansicht (RÉDUIT) — rev-dispoteam a8927acd0e (hors train 31) ; dossier à faire.
5–6. pflichten:medizin_unbewertet, pflichten:umfang0_ohne_plakette — rev-pflichten ; dossier, bancs non joués.
7. verlauf:lohnsatz_maske (n° 26, RÉDUIT) — seule fiche avec dossier écrit (banc pglite 8/8) ; ses 4 migrations 304000–304300 ne sont que sur une tête WIP.
8. cloche Befund statistik (n° 28) — c'est un drapeau localStorage PAR APPAREIL, pas app_config : NE SE BASCULE PAS par A → FAUTE à router au propriétaire de statistik (non routée par moi).
9. lot L (P082-1, P085-3, P009-03) — bancs du lot joués à 20df75e5fa : 25 tests ROUGES dans les pglite EIN (l11 ②③, l14 ②), cause NON instruite → à rejouer avant de fondre le lot.
10. fermeture auto Tankbeleg/LN (n° 15) = ln:anforderung_schliessen — code sur a/rev-ln-1111 @26d9fa1e88 ; tout le dossier à faire.

Têtes sur origin à 08:36Z [GIT ls-remote] :
    6a5978ae85	refs/heads/a/edge-1111
    5bdb2a5a76	refs/heads/a/file-1111
    aab721cdef	refs/heads/a/inter-1111
    59c0389420	refs/heads/a/mig-1111
    b75c68a856	refs/heads/a/prod-controle-1111
    fa8b2118d7	refs/heads/a/train-31-assemblage-1111
    ef6aa6c86a	refs/heads/a/train-32-assemblage-1111
    2a8b95bc09	refs/heads/claude/coord-trains-27-28-pamhni
    ac82d59cc9	refs/heads/coord/train-ecrans-5

## 9. Rendus d'A.mig et d'A.prod (reçus à 08:36Z, écrits avant l'arrêt du compte)

A.mig — a/mig-1111 @59c0389420, RAPPORT §9 : DOSSIER DES MIGRATIONS DU TRAIN 31, relecture seule, aucune base lue.
- Liste vérifiée (ajoutés entre 2a8b95bc09 et 8429f3f0c2) : 10 fichiers — 104000, 104100, 104200, 301000, 303000, 306000, 306100, 308000, 309000, 310000. Preuve PGlite sur 8429f3f0c2 : 10/10 sans erreur, 10/10 idempotentes. Droits retirés : AUCUN.
- 303000 : seul le texte du refus de rechte_setzen change. 306100 : ALLUME à la pose (le compte Mitarbeiter peut écrire st = « digital » dans state:ln ; élargissement décidé, n° 5). 308000 : ACCORDE sonder.fuehrerschein_pflegen à geschaeftsfuehrung, à lui seul (n° 30). 309000 : doute levé. 301000 sort si lot-h est retiré.
- Travaillent sur des données à la pose : 104100 (5 lignes), 104200 (2 update), 308000 (1 ligne). Ordre dur 104000→104100→104200 ; 306000→306100.
- BANCS sur 8429f3f0c2, 20 fichiers : 143/145, 2 ROUGES RÉELS, à traiter par l'assembleur AVANT le banc entier :
  1. src/__tests__/w2/fuehrerschein-setzen-pglite.test.js ⑥ (:61) : attend sonder.fuehrerschein_pflegen = les rôles de fuhrpark.write ; 308000 ajoute geschaeftsfuehrung → banc à réécrire aussi strict par le PROPRIÉTAIRE de rev-fuhrpark (rouge aussi à 0d1e9b4dda). Tant qu'il est rouge : rev-fuhrpark est un wagon rouge (revert de sa fonte 5099aa4cb, ou correction rendue par son auteur).
  2. src/__tests__/w4/w4-reihenfolge-31-32-pglite.test.js « même catalogue » : 306000 redéfinit une fonction de 20261107192500 → inscrire « 20261111306000 » dans NACH_32 (liste, union), comme pour les 6 du train 30. A.t31 a committé une correction NACH_32 dans fa8b2118d7, NON rejouée : à rejouer.
- À savoir : 0d1e9b4dda (rev-fuhrpark rendu) n'est PAS ancêtre de l'assemblage (qui porte 24cf919747).
- A.mig n'a plus d'étape en attente : archivable ; la session neuve reprend avec les migrations des wagons prêts de la file (304000–304300 de rev-verlauf f8dad9fd57 notamment).

A.prod — a/prod-controle-1111 @b75c68a856 : RENDU PARTIEL.
- 3 URL à 03:48Z (curl de la page d'accueil seulement) : josan-cockpit.de 200, www.josan-cockpit.de 200, josan-app-staging.josan-cockpit.workers.dev 200 — toutes index-CWKZGTeb.js (train 29, attendu).
- Fumée locale (outils/fumee-prod.mjs ; vite 127.0.0.1 + Playwright, réseau coupé hors 127.0.0.1 ; 15 profils + app Mitarbeiter × 390/820/1440) : candidate du train 30 @2a8b95bc09 = 1513 relevés, aucun écran blanc, aucune erreur console. Référence train 29 : 15 profils sur 16 verts ; le profil master n'a pas démarré à cause du banc lui-même (deux vite en parallèle), pas de l'app. Seule différence vue : toast de Stammdaten en allemand (P070-04), voulu. Pas d'URGENT.
- Reste : le second passage (les deux têtes l'une après l'autre, détecteur corrigé) n'est pas rendu ; puis contrôle à chaque « TRAIN n en prod ».

## 10. TABLEAU FINAL (08:38Z) — têtes relues par git ls-remote, toutes les fenêtres ont répondu et sont à l'arrêt

| adresse | ancienne session | branche | tête finale [GIT] | ENCORE DU TRAVAIL | NIVEAU | état de la session |
|---|---|---|---|---|---|---|
| A.t31 | session_016ocQJXohUuSZPZsFzfG6HD | a/train-31-assemblage-1111 | fa8b2118d7 | OUI — tout le §2 « ce qui reste » + 2 rouges du §9 + rouges du banc ciblé à attribuer + build | SENSIBLE (assemblage d'un train qui part en prod, fichiers partagés) | à l'arrêt, NON archivée (au chef neuf, après reprise) |
| A.t32 | session_016ocQJZaFQAzSnRwJ7qV8GV | a/train-32-assemblage-1111 | ef6aa6c86a | OUI — attend la tête du train 31 et les RENDU de M1 (J, L, C, parcours-090) | SENSIBLE (lot L sécurité, lot C App.jsx, paie) | à l'arrêt, NON archivée |
| A.file | session_016ocQJYYBMAs255XqDLKW6v | a/file-1111 | 5bdb2a5a76 | OUI — 7 wagons non mesurés (u-styles-hotfix n°2 1ec0d6070a et q-liens b9d4108bae d'abord), 3 VERDICTS à écrire (rev-chat, rev-statistik, rev-verlauf), remesure contre fa8b2118d7 | moins sensible (lecture git, classement ; écrit des accusés au nom de A) | à l'arrêt, NON archivée |
| A.mig | session_016ocQJbvNAzRAjF3Kr8VYGt | a/mig-1111 | e69b2f0472 | OUI mais sans file immédiate — re-preuve sur la tête finale du train 31, migrations des wagons suivants (304000–304300), doutes du §5 | SENSIBLE (relecture avant pose en prod, droits) | à l'arrêt, ARCHIVÉE par moi à 08:38Z |
| A.inter | session_016ocQJc4HRcqoU7cwwy36eZ | a/inter-1111 | aab721cdef | OUI, plus tard — 10 dossiers à écrire, aucun prêt ; rien avant que le code soit en prod | SENSIBLE (droits des profils, paie) | à l'arrêt, ARCHIVÉE par moi à 08:38Z |
| A.prod | session_016ocQJZVg4nh3txUvq1Y5tB | a/prod-controle-1111 | ac3e06b4b4 | OUI au prochain deploy — second passage de fumée (interrompu, aucun résultat), profil master en référence, 10 relevés isolés au texte plus court sur la candidate NON confirmés ; puis contrôle à chaque train | moins sensible (curl + fumée locale, lecture seule) | à l'arrêt, ARCHIVÉE par moi à 08:38Z |
| A.edge | session_016ocQJYNpnSWP3QqxsKAcqT | a/edge-1111 | 6a5978ae85 | NON tant que M2.s-edge ne rend pas de fonction ; les 3 doutes sont à lever par A | SENSIBLE | ARCHIVÉE par moi à 03:57Z |
| b1–b6, t30 (doublons) | voir §1 | — | — | NON | — | ARCHIVÉES par moi à ~03:47Z |

Fautes reçues et NON traitées / non routées par moi :
- Interrupteur n° 28 « cloche Befund statistik » : drapeau localStorage par appareil, pas app_config → à router au propriétaire de statistik.
- rz-fonction-deployer.mjs : lire() rend null pour « absente » comme pour « lecture ratée » (dite à A, non corrigée) ; rz-fonctions-etat n'affiche pas verify_jwt.
- admin-accounts/index.ts l.23 : commentaire « verify_jwt=false (déployée ainsi) » peut-être périmé → M2.s-edge.
- Banc w2/fuehrerschein-setzen-pglite.test.js ⑥ :61 rouge par 308000 → propriétaire de rev-fuhrpark.
- Lot L : 25 tests rouges dans ses pglite EIN (l11 ②③, l14 ②) à 20df75e5fa, cause non instruite → M1.lot-l1/l2.

Décisions en cours (à A) : fix-styles déjà fondu vs « attendre u-styles n°3 » ; décision à inscrire pour les 5 migrations du lot L qui réduisent un accès sans interrupteur et pour 109000 / 109100 du lot J ; rev-verlauf f8dad9fd57 (rouge dit, 304000–304300) au train 32 avec le lot L (proposition d'A.file).

Train 31, ce qui est ROUGE à fa8b2118d7 [DIT A.t31 + A.mig] : banc ciblé code 1 — lot 1 : 5 rouges / 4508 ; lot 2 : 6 rouges / 24194 (origine de 5 non cherchée ; une partie = les rouges du train 30 listés au §2) ; w2/fuehrerschein-setzen-pglite ⑥ ; w4-reihenfolge-31-32-pglite « même catalogue » (correction NACH_32 committée, non rejouée) ; hotfix-0611-rpc-woche-pglite à rejouer (lot-h toujours fondu). Build jamais joué.
