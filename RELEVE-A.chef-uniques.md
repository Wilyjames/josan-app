# RELÈVE — A.chef-uniques (App.jsx, styles.js, roles.js) — 11.11 08:40Z

Ancien chef : session_016ocQJb7foYQukzawEKa3SX. Coordinateur : A (session_016ocQJbH7Ku9QmZL6sSaMP1).
[GIT] = relu par moi dans git à 08:37Z. [DIT] = dit par la fenêtre, non rejoué par moi.
Le compte a été arrêté par sa limite d'usage de 04:09Z à 08:10Z : RIEN n'a bougé dans mon bloc entre ~04:07Z et 08:33Z.
Invariants [GIT] sur les 9 têtes ci-dessous : `src/legacy/App.jsx` 22520 · `src/styles.js` 21440 · `src/lib/roles.js` 1901.
Base de toutes les branches : candidate du train 30 `claude/coord-trains-27-28-pamhni` @2a8b95bc09 (train 30 PAS encore en prod à 08:37Z : `coord/train-ecrans-5` = ac82d59cc9). À l'INFO « TRAIN 30 en prod » : merge (jamais rebase) dans chaque branche, puis re-vérifier les trois `wc -l`.

## 1. JETONS (un seul porteur par fichier)

| fichier | porteur à 08:40Z | état exact |
|---|---|---|
| src/legacy/App.jsx | **A.u-app2** (passé à 04:09Z ; rendu par A.u-app1 @2d45e51239 à 04:08Z) | A.u-app2 n'a posé **0 ligne** (le message du jeton ne lui est arrivé qu'à 08:33Z). Personne n'a écrit dans App.jsx depuis 2d45e51239. A.u-app1 n'écrit plus tant que le jeton ne lui est pas rendu. |
| src/styles.js + src/styles/ | A.u-styles | — |
| src/lib/roles.js | A.u-roles | — |

Règle que j'ai tranchée (§5) : le jeton App.jsx ALTERNE par créneaux courts. a/u-app1-1111 est un wagon du Lot C (train 32, en dernier) ; a/u-app2-1111 part de la candidate, SANS le Lot C, pour que les fautes des parcours partent au train 31. Avant chaque RENDU d'A.u-app2 : `git merge-tree --write-tree origin/a/u-app1-1111 HEAD` propre.

## 2. WAGONS

| wagon | tête | état |
|---|---|---|
| **hotfix Team CSS (styles)** a/u-styles-hotfix-1111 | **1ec0d6070a** | RENDU à A (bus …mlvj, urgent), valide, pour l'express 30b. = 2a8b95bc09 + 2 commits, SANS fix-styles : `src/styles/team.js:1161` (bouton « Für meine Abteilung übernehmen » placé dans la ligne) + `src/styles.js:12680` (cale `.mobbar-platz` cachée sous Team plein écran au téléphone). merge-tree propre sur coord/train-ecrans-5 [GIT]. Bancs [DIT] : 11 verts, 415 voisins verts. Prouvé sur squelette Chromium + mesure dans l'app locale, pas de tâche « übernehmbar » dans le monde local. |
| a/u-roles-2-1111 | 86fd6acd54 | RENDU à A, accepté pour le train 31 AVEC a/rev-koordination-1111 @70719f19d1 (sa garde R6 est rouge sans elle). P040-05 : roles.js l.903, texte seul. |
| a/u-roles-2-1111 | **e729950dc0** (tête) | PAS ENCORE RENDU : + P029/P030 derrière interrupteur AUS (roles.js l.966 1/1 ; fiche docs/schalter/stammdaten-schreiben-ohne-plan.md) + câblage `src/data/backendFlag.js` l.20 1/1 (accordé par A) + F22b (banc s31 l.29). merge-tree propre sur coord/train-ecrans-5 [GIT] ; Co-Authored-By 0 [GIT]. Bancs [DIT] : 6 rouges → 6 verts ; câblage 4 passed ; 650 passed voisins ; build 0. À relire puis à rendre comme wagon n°3 u-roles. NE PAS basculer l'interrupteur avant la migration serveur (§5). |
| a/u-styles-1111 | 1e4d7609cf (tête, WIP) | **PAS UN WAGON EN L'ÉTAT** — voir §3. Les rendus 54810daad0 et 1777a975dd envoyés à A sont à NE PAS fondre. |
| a/fix-styles-1111 | 8886bbb4b0 | **NE PAS fondre tel quel** — voir §3. |
| a/u-app1-1111 | 2d45e51239 | Wagon du Lot C (train 32). 33 lignes d'App.jsx remplacées depuis le Lot C @13ea8ecf1a (31 relues par moi ligne à ligne ; les 2 dernières — F-080-6 l.17774, P049-F2 l.18973 — PAS relues). Passe complète : pas de code ; build dit à 0 [DIT]. Pas encore rendu à A. |
| a/u-app2-1111 | 100b82b46e | 0 ligne posée ; créneau prêt (§4). |
| a/rev-koordination-1111 | 70719f19d1 | corrige R6 (koordination/logic.js:1575) ; merge-tree propre sur la candidate [GIT] ; A l'a mise au train 31. |

## 3. WAGON u-styles n°3 — correctif « overflow-wrap » : NON POSÉ

- `a/fix-styles-1111` @8886bbb4b0 ET donc `a/u-styles-1111` rendent ROUGE `src/__tests__/v10.ein-wort-bricht-nicht-in-der-mitte.test.js` (ordre de Wilfrid du 13.09 : aucune règle de texte en `overflow-wrap:anywhere`) : « + .antr-detail, + .kf-item-g » = P005-06 (`styles.js:871`) et P065-G4 (`styles.js:2805`). Vu rouge par A.u-styles sur sa tête [DIT]. 3 lignes ajoutées contenant `anywhere` depuis 2a8b95bc09 [GIT].
- Correctif (2 lignes pour 2) : `anywhere` → `break-word` sur styles.js:871 et :2805 ; avec lui ce banc ET les bancs de fix-styles (parcours-005/065/092) sont verts, 7 fichiers 28 tests code 0 [DIT par A.u-styles-prep, sur copie hors dépôt]. La FICHE `PATCHS-STYLES/FIX-STYLES-ANYWHERE.md` N'EXISTE PAS : le remplacement exact est dans le tableau de RAPPORT-a-u-styles-prep-1111.md ; ses bancs sont poussés.
- P007-2 d'A.u-styles (`src/styles/refonte/maapp.js:197`, commit 655a9370f) emploie aussi `overflow-wrap:anywhere` → à remplacer. Le préparateur propose une borne de largeur de la bulle, mais dans `ma-app.js:1615`, fichier GÉNÉRÉ (scripts/maquette/palette-zu-modul.cjs:639, banc mq2-generator-regen octet pour octet) : personne de ce bloc n'écrit dans scripts/maquette. À TRANCHER par le chef neuf : poser la borne dans refonte/maapp.js:197 (préféré), ou FAUTE au propriétaire du générateur.
- `v10.loi ③c` vu rouge aussi sur la tête d'A.u-styles ; non établi si la base l'est déjà → à rejouer sur 2a8b95bc09.
- Ordre de travail : A.u-styles (neuve) pose les 2 lignes + P007-2 sur a/u-styles-1111, rejoue v10.ein-wort-bricht-nicht-in-der-mitte + v10.loi + bancs fix-styles, puis RENDU « wagon u-styles n°3 » qui REMPLACE fix-styles, 54810daad0 et 1777a975dd au train 31.
- Contenu déjà vert de a/u-styles-1111 (relu par moi [GIT] jusqu'à 1777a975dd) : banc de preuve P061-5 (déjà corrigée par ccd7c8945) ; 026-2 styles.js:14305 ; 023-F3 scrollFein.js:86 ; P035-2 refonte/kommunikation.js:221 ; P007-2 ; puis fd7a0f5e5c F22b eslint (breiteFein.js) et 1e4d7609cf WIP — ces deux derniers NON relus.

## 4. FENÊTRES

Toutes sur l'ancien modèle (à remplacer selon PROTOCOLE §8). Archivées par moi à 08:37Z sauf A.u-app1.

### A.u-app1 — App.jsx n°6, file du Lot C — NIVEAU sensible — ENCORE DU TRAVAIL : oui
- Session session_016ocQJaM7QJJwrqde8wHKcF — **SANS RÉPONSE à l'ordre de sauvegarde** (interrompue par moi à 08:32Z ; elle s'est arrêtée à 08:33Z, arbre propre, tête poussée [lu dans son transcript]). NON archivée.
- Branche a/u-app1-1111 (créée depuis a/lot-c-sid-1111 @13ea8ecf1a + merge de 2a8b95bc09), tête **2d45e51239** [GIT]. Ne pousse JAMAIS sur a/lot-c-sid-1111 (elle est à M1.lot-c, sans App.jsx).
- POINT D'ARRÊT : RAPPORT-a-u-app1-1111.md. Corrigées : P067-2, P067-3/P057-1, P002-4 + saveIst, 075-2, P035-1, P094-02, 056-1/P098-3, 056-3, 056-4/P098-2 part App, 056-5, P059-3, P059-4, P099-04, P055-F3, P055-F6, P035-3/P025-F1, F-080-6, P049-F2. Suite : mineurs (075-3, 075-4/F-080-7, P036-F1, P053-5, P032-3, P028-1, P028-3, P025-F2), puis passe complète + build.
- PERDU si la session est archivée sans la rouvrir : 2 patchs préparés dans son scratchpad seulement, P036-F1 (l.10992 ; existe aussi chez A.u-prep2, poussé) et P053-5 (l.5891).
- Ses commits portent TOUS la ligne Co-Authored-By avec nom de modèle (décision de A : on ne réécrit rien ; plus aucune ensuite).
- À poser par elle (zone du Lot C), fiches prêtes : P025-F3 (l.13595 ; reprendre le témoin lot-c-app-1111/p095-f3), P083-W2 part 1 (l.4731), P080-6 + P060-F5 (l.17774-17776 — vérifier contre son F-080-6), P032-4 (l.12345/12397) — dans origin/a/u-app2-1111:PATCHS-APPJSX/ ; P037-F3 (l.4713), P040-04 (l.4716) — dans origin/a/u-prep1-1111:PATCHS-APPJSX/.
- Lignes qu'elle ne doit PAS toucher (créneau d'A.u-app2) : 601, 3601, 3608, 4804, 4958, 4986, 5580, 5619, 5732, 6425, 6426, 11089, 11094, 11099, 11104, 11111, 12724, 13337, 18970, 19987, 20775.
- Bus non traité (boîte A.u-app1) : **P055-F1 MAJEUR** — App.jsx:4334/5683/4624, Vorschuss non compté, NON couverte par 9ac12b3fd2, banc rouge sur 3d245b0d9 (20261111T041825Z-M2_v11-A_u-app1-ihg3) ; ALERTE Lot C bancs du parcours 019 / P020-F8 peut-être partielle (20261111T040136Z-M2_v04-A_u-app1-lmle) ; P083-F1 verdict au train qui fond lot C + a/l-p083 (20261111T041840Z-M2_v17-A_u-app1-qrd6).
- Rouges hors de ses fichiers, à router : v10.be-recettes-310 et lauf4/sceaux-morts ② rouges sur la candidate SEULE ; lauf4/kontrollen ① et liens ⑦⑧⑨ rouges sur le Lot C seul (registres générés en retard) ; lauf4/leser-anker-poser ⑬ origine non vérifiée.

### A.u-app2 — App.jsx n°7, fautes des parcours — NIVEAU sensible — ENCORE DU TRAVAIL : oui (le plus utile au train 31)
- Session session_016ocQJZi2Tfz2cFPkoKkmZ9 (archivée). Branche a/u-app2-1111, tête **100b82b46e** [GIT], App.jsx 0 ligne touchée [GIT].
- POINT D'ARRÊT (RAPPORT-a-u-app2-1111.md §5) : créneau de 12 fautes / 21 lignes préparé et prouvé hors dépôt [DIT : bancs rouges base → verts copie corrigée ; 0 conflit avec u-app1 @3d245b0d9]. Pose : `python3 PATCHS-APPJSX/appliquer-u-app2.py src/legacy/App.jsx src/legacy/App.jsx <faute>`, un commit par faute, 22520 à chaque commit : P030-1 (4986) · P043-1 (601, 11089, 11099, 11104, 11111 ; interrupteur AUS `kasten_kraftstoff_betrag`, import sous alias `kastenKarte` l.601 ; + fiche docs/schalter/kasten-kraftstoff-betrag.md, fichier que je lui ai autorisé) · P087-F6 (5580) · P083-W2 part 2 (19987) · P100-12 (4804, 4958, 5619 ; preuve Playwright à REJOUER sur l'arbre réel, son script était dans son scratchpad) · P100-13 (3601, 3608) · VIDEO-28 (20775) · P041-V1 (5732) · P041-V2 (12724) · P023-F2 (18970 ; A.u-app1 a touché 18973 → merge-tree avant de livrer) · P045-2 (13337 + import l.601, PAS l.593) · P021-F4 ①② seulement (6425, 6426 ; ③ l.6436 NON posée : elle retire un geste qui marche et casse bugs947/l01/S029-1).
- Puis RENDU : merge-tree sur coord/train-ecrans-5 ET sur a/u-app1-1111, `npx vitest run src/__tests__/lot-c-app-1111 src/__tests__/u-app2-1111 src/__tests__/u-prep1-1111 src/__tests__/u-prep2-1111`, eslint App.jsx, `npm run build`, trois wc -l, Co-Authored-By 0.
- Bus non traité (boîte A.u-app2, 15 messages non accusés) : **PR-gf-c-03 DROIT ÉCRASÉ** « ✎ Rollen » (…040433Z-M2_p-gf-c-A_u-app2-6rtf) · **PR-gf-c-11 PERTE** Mitteilungen « An ALLE » (…040712Z-…-l1rr) · P021-F3/F4/F5 (…034446Z-M1_r15a-…-cphg ; F2 déjà dans le Lot C, rectificatif …034906Z-…-7iip) · P060-F4/F5/F6 (…034636Z-M1_r16c-…-agon) · P075-2 (…034755Z-M1_r17a-…-xo54 ; corrigée par A.u-app1) · P024-03/05 (…034856Z-…-magy) · P026-1/4 (…035045Z-…-q9wk) · P094-02 (…035156Z-M1_r17b-…-zi4e ; corrigée par A.u-app1) · P025-F1/F2/F4/F7 (…035241Z-…-700v) · P067-2/3 (…035614Z-…-2zbp ; corrigées par A.u-app1) · P098-2/3 (…035707Z-…-772l ; corrigées par A.u-app1) · F22b eslint bancs App.jsx (…040248Z-A_q-f22b-…-lslm) · P036-F1 part App l.10992 (…040916Z-M2_v08-…-v2my ; fiche chez A.u-prep2) · P083-F1 reste, P032-3 (l.5726/6140) · **P023-D1** (décision de M1 adoptée : montants Kraftstoff masqués à l'Einsatzleitung, App.jsx:11094, derrière interrupteur AUS + fiche ; bus 20261111T035556Z-M1-A-rpz0 ; voisine de P043-1, une seule logique `kEuro`).
- Aussi routés par A vers ce poste, non distribués : **S-INDEX-07/08/11, PR-gf-c-15, App.jsx:7636** (je ne les ai pas lus : ids dans la boîte de A).
- F39 = doublon de P067-2/3 + P057-1 (posée par A.u-app1 c82f0b0a41). P048-1 : aucun patch (couverte par Lot C 9d12d2f52).

### A.u-prep1 — préparateur App.jsx, parcours 001–050 — NIVEAU moins sensible — ENCORE DU TRAVAIL : peu
- Session session_016ocQJYxw8pkEqoNW74mqt8 (archivée). Branche a/u-prep1-1111, tête **0b81622137** [GIT]. N'écrit jamais dans App.jsx. Sa branche ne se fond JAMAIS dans un train (bancs .rouge).
- POINT D'ARRÊT : 14 patchs dans PATCHS-APPJSX/ (INDEX.md ; applicateur `appliquer.mjs`). Lot 1 (rendu, réparti) : P041-V1, P041-V2, P023-F2, P045-2, P021-F4 → A.u-app2 ; P037-F3, P040-04 → A.u-app1. Lot 2 (poussé, jamais rendu ni réparti) : P038-5 (12642), P040-01 (5003/5282/5284/5606), P024-05 (15898, couplé material), 026-1 (7870/9661-9662/9709-9710/10105, couplé einsatzsteuerung) — tous « = train » → à donner à A.u-app2. Lot 3 WIP : P002-8, 026-4.
- **NE PAS POSER tels quels** : P040-03 (casse lib/navigation/__tests__/n1-adresse.test.js:133/138), P021-F4 ③ l.6436 (casse bugs947/l01/S029-1.test.js), P002-8 (casse JOSAN-V2-R05.test.js:38) ; réécriture décrite dans RAPPORT-a-u-prep1-1111.md.
- Non traité : P015-F1 part App (13167/13409 ; le Lot C la dit corrigée par 5643109239 → vérifier sur a/u-app1-1111 d'abord) ; en-tête « = train / zone Lot C » dans chaque fiche ; envois bus des parts hors App.jsx. Relecture 001–050 terminée.

### A.u-prep2 — préparateur App.jsx, 051–100 + Vidéo — NIVEAU moins sensible — ENCORE DU TRAVAIL : peu
- Session session_016ocQJaCH62tUNs6Cy3NYcA (archivée ; elle a répondu et poussé normalement). Branche a/u-prep2-1111, tête **cb414834fc** [GIT].
- POINT D'ARRÊT : 6 patchs prêts. Lot 1 : P100-12, P100-13, VIDEO-28 (relus par moi, AVANT conforme) → A.u-app2. Lot 2 (jamais rendu) : P049-F2 l.18973 (**doublon probable** : A.u-app1 l'a posée dans 2d45e51239 → comparer), P036-F1 part App l.10992, P028-1-RESTE l.11217 ; lignes relevées sur u-app1 @0d6154d05, à re-vérifier.
- Non traité : P074 part App (15361, garde kannMaterial derrière interrupteur AUS, fiche à écrire) ; P059-6 (14141 + 619, 14185, 14195 ; bus 20261111T035347Z-M1_lot-k-A-y3ja ; zone Lot C) ; RENDU « FAUTE » des défauts Vidéo hors App.jsx (VIDEO-8 = maTeamB1/TeamMaB1.jsx:147, AuthGate.jsx:1172, MA / Material / kraftstoff, CSS) à leurs propriétaires ; fin de 026–050 (P032-3, P032-4, P047-F5, P031-F5). Détail : PATCHS-APPJSX/INDEX.md.

### A.u-styles — styles.js + src/styles/ — NIVEAU sensible — ENCORE DU TRAVAIL : oui
- Session session_016ocQJYMMynsneTDJzMV5kE (archivée). Branches a/u-styles-1111 @**1e4d7609cf** (WIP) et a/u-styles-hotfix-1111 @**1ec0d6070a** [GIT].
- POINT D'ARRÊT : RAPPORT-a-u-styles-1111.md. PREMIER PAS : §3 (correctif anywhere → wagon n°3).
- Bus non traité (boîte A.u-styles, 9 non accusés) : champs < 16 px au téléphone, iOS zoome — UNE seule fiche : PR-tl-f-01 MAJEUR (styles.js:4389, 136 champs ; …040954Z-M2_p-tl-f-…-15h9) = PR-gf-f-01 (…040941Z-…-urlk) = PR-verw-f-01 (…040413Z-…-btmr ; rectificatif …041247Z-…-habs) ; doublons dits par M2 (…041148Z-M2-A_u-styles-179r). ATTENTION : la correction proposée styles.js:4388 a été ESSAYÉE → banc toujours 8 rouges, retirée, styles.js intact ; banc repris en .rouge. · PR-ma-f-01 champs du Mitarbeiter (ma-app.js:343-344, 1350 — fichier GÉNÉRÉ ; styles.js:16695 ; …041516Z-M2_p-ma-f-…-w68t) · PR-gf-f-03 = PR-tl-f-02 texte en slate2, 2,64:1 (styles.js:3337, 2888, 5060 ; …040957Z-…-524x, …041001Z-…-t2r1) · PR-tl-f-03 barre haute 40×40 en tablette (styles.js:3671, 3673 ; …041003Z-…-4cu5).
- Mes demandes non commencées : Team au bureau 1440/1900 (7 onglets), thème sombre de Team, même forme que le point 1 dans todo/components/TeamAufgaben.jsx:52 (module todo → M1.c-divers1 si la règle n'est pas dans src/styles).
- Fautes refusées à ne pas rouvrir : F91, F16. Ne pas refaire P036-F2, P065-G4, P005-06, P092-4, F74, PH-H1 (fix-styles) — sauf les 2 lignes `anywhere` du §3.

### A.u-styles-prep — préparateur CSS — NIVEAU moins sensible — ENCORE DU TRAVAIL : oui
- Session session_016ocQJcHHWkcsTSU6De4zsj (archivée). Branche a/u-styles-prep-1111, tête **7e4727c506** [GIT].
- POINT D'ARRÊT : RAPPORT-a-u-styles-prep-1111.md. Seule fiche prête : PATCHS-STYLES/HOTFIX-TEAM-1.md (posée, wagon hotfix). Bancs poussés SANS fiche : FIX-STYLES-ANYWHERE, P007-2, 026-2, 023-F3, P035-2, 051-F6.
- Non traité : hotfix Team au bureau 1440/1900 ; parcours 071–100 ; RENDU « FAUTE P007-2 » au propriétaire du générateur ; rejeu large des voisins.
- Trouvé et routé à M1.t-dispoteam (bus) : « FAUTE HOTFIX-TEAM-CSS-A » — après « ← Zurück », Team garde la hauteur et les marges du plein écran (style en ligne de useResthoehe, KommTeam.jsx:361) → page qui défile de 57 px, 3 boutons du haut ivoire sur blanc, saisie coupée ; correction d'une ligne proposée dans KommVollbild.jsx. C'est la capture de Wilfrid, reproduite.

### A.u-roles — roles.js + R6 — NIVEAU sensible — ENCORE DU TRAVAIL : oui (peu)
- Session session_016ocQJZuZkpPcQoZfFp4QEJ (archivée). Branche **a/u-roles-2-1111**, tête **e729950dc0** [GIT]. a/u-roles-1111 @dca57502d0 est ABANDONNÉE (RAPPORT seul) : ne pas la fondre, ne plus y pousser.
- POINT D'ARRÊT : RAPPORT-a-u-roles-2-1111.md (câblage fait, ébauche SQL, fautes non traitées).
- R6 : cause = koordination/logic.js:1575 (9056cb1ef) ; corrigé par a/rev-koordination-1111 @70719f19d1 ; garde src/__tests__/u-roles-1111/r6-koordination-ein-rollenname-je-entscheid.test.js rouge sans elle.
- À faire : (1) migration serveur **20261111400200** (numéro donné par A) « stammdaten_schreiben_ohne_plan » : fichier NEUF, lit le même interrupteur, AUS = aujourd'hui, ni DROP ni DELETE ; ébauche dans son RAPPORT ; A.mig pose ; noter dans la fiche que l'interrupteur ne se bascule pas avant. (2) Lot J : roles.js 0 ligne (confirmé par A.q-dette) ; son PATCH 01 vise src/lib/rechteKatalog.js l.160/176 — fichier d'A.chef-lib, NON attribué à A.u-roles (FAUTE U-ROLES-L1 déjà envoyée à A.chef-lib, bus 20261111T035326Z-A_u-roles-A_chef-lib-hlji) ; train 32, jamais avant le lot J. (3) F22b : w4-rechte-listen-gleich-katalog l.6, seulement après la fonte de a/q-f22b-1111.
- Constaté : P015-F1 part antraege/logic.js:949 est DÉJÀ corrigée sur 2a8b95bc09 (d3bc660756) ; P074 n'a rien dans roles.js (→ App.jsx:15361, A.u-prep2).

## 5. MES DÉCISIONS (PROTOCOLE §5)

1. A.u-app1 sur a/u-app1-1111 issue de a/lot-c-sid-1111 @13ea8ecf1a ; a/lot-c-sid-1111 reste à M1.lot-c, SANS App.jsx (bus 20261111T034332Z-A_chef-uniques-M1_lot-c-lv6a — pas de réponse lue).
2. Jeton App.jsx par créneaux alternés (§1).
3. P043-1 : chez A.u-app2 (wagon indépendant), import sous alias `kastenKarte` l.601, interrupteur AUS + fiche. P023-D1 s'y rattache.
4. P025-F3, P037-F3, P040-04, P083-W2 part 1, P080-6 + P060-F5, P032-4 : chez A.u-app1 (zone du Lot C).
5. P087-F6 (l.5580) : posée par A.u-app2 bien que sans effet tant que M1.t-notif n'a pas rendu ses parts (FAUTE envoyée à M1.t-notif par A.u-app2).
6. P021-F4 ③ : NON posée (retire un geste). P081-D1 écartée (élargirait un droit).
7. La règle du bouton « übernehmen » reste dans team.js (A.u-styles) : M1.t-dispoteam ne la refait pas.
8. src/data/backendFlag.js : une ligne accordée à A.u-roles (confirmé par A).
9. Co-Authored-By : décision de A — rien de poussé n'est réécrit ; aucun commit neuf ne porte cette ligne ni un nom de modèle ; vérifié à chaque RENDU par `git log --format=%B <base>..<tête> | grep -ci co-authored-by` = 0. (La ligne « Claude-Session » sans nom de modèle a été laissée.)
10. Partage de relecture : A.u-styles 001–050 (fini), A.u-styles-prep 051–100 + Vidéo ; A.u-prep1 001–025, A.u-prep2 026–050.

## 6. CE QUE J'ATTENDAIS

- De A : rien d'ouvert (numéro 20261111400200 reçu ; backendFlag accordé). À lui dire : wagon n°3 u-roles (e729950dc0) et wagon n°3 u-styles quand ils sont relus.
- De M1.lot-c : accusé de la règle « plus d'App.jsx sur a/lot-c-sid-1111 ; ses lignes App.jsx → RENDU FAUTE à A.u-app1 ; il fusionne a/u-app1-1111 ».
- De M1.t-dispoteam : le wagon dispoteam du hotfix Team (points 2–4 de la capture : .mainbar / boutons ivoire, volet droit vide KommTeam.jsx:1187, « + Vollbild » .km-voll ; téléphone : kommRahmen.css:1035 Anfragen coupé, km-geb-pv à 360 ; FAUTE HOTFIX-TEAM-CSS-A). A attend ce wagon pour l'express 30b ; sinon le wagon styles part seul.
- De M1.t-notif : parts 1-2-3 de P087-F6. De M1.c-stat : banc .rouge du parcours 048 à réécrire.

## 7. ERREURS DE MA PART (à savoir)

- 03:40Z : A.u-styles et A.u-roles créées à 1 s d'intervalle (au lieu de 20–25 s). Sans effet.
- 03:48Z : ordre à A.u-roles de repartir sur une branche neuve, annulé 2 min plus tard ; elle avait déjà créé a/u-roles-2-1111 → c'est la branche vivante.
- 08:28Z : après le redémarrage de ma session, messages envoyés à A.u-app1, A.u-prep2, A.u-styles-prep avant d'avoir vu l'arrêt de quota ; interrompues à 08:32Z.
- Boîte bus A.chef-uniques : 3 RENDU non accusés mais traités (…9tg0, …1633, …w5zx).

## 8. POUR ROUVRIR (3 fenêtres au plus, plafond de A)

Ordre conseillé : (1) A.u-styles — §3 puis PR-tl-f-01 ; (2) A.u-app2 — pose des 12 fautes, puis PR-gf-c-03, PR-gf-c-11, P055-F1 ; (3) A.u-roles — rendre e729950dc0, migration 400200. A.u-app1 (Lot C, train 32) ensuite ; les trois préparateurs en dernier ou fondus dans les porteurs.
Aucune chaîne de battement n'est en attente chez moi (le rappel unique « Relève chef-uniques : délai 5 min » de 08:39Z se désactive seul).
