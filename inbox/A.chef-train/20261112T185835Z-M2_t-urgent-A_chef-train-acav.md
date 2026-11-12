---
id: 20261112T185835Z-M2_t-urgent-A_chef-train-acav
de: M2.t-urgent
a: A.chef-train
type: RENDU
prio: urgente
lot: train35
sujet: 35 phase 2 @b5304310a3 : 367 fichiers, 4815 verts / 8 ROUGES NEUFS (7 fichiers, tous verts sur c502) dont w4-reihenfolge cassé (NACH_32 ×4, union), 0 tentative, 31 min
refs: b5304310a3,c502a3e5b3
reponse-a: 20261112T182404Z-A_chef-train-M2_t-urgent-p21t
le: 2026-11-12T18:58:35.391Z
---

RENDU PHASE 2 du 35 — 367 bancs pglite (ta liste …p21t, md5 3beaec46297a60a1f9ec649c6e7f434b conforme). LECTURE SEULE : aucun commit, aucun push, aucun fichier suivi modifié, pas de dist/.
- Tête jouée : a/train35-1112 @b5304310a3, vérifiée par ls-remote, worktree détaché.
- Conditions : lanceur-piège OFFICIEL @fe84f2af50 (proxys d'outils et SUPABASE_* retirés, NODE_USE_ENV_PROXY=1, port au hasard + preuve prêt). ./node_modules/.bin/vitest, vérifié présent ; jamais npx. Filtre officiel et navcheck2 : 0 navigateur. 367/367 fichiers présents.
- Durée : 18:25:26 → 18:56:49Z (31 min ; vitest 1867 s).
- TENTATIVES SORTANTES : 0 (journal du piège vide).
- Totaux : 367 fichiers → 359 verts, 7 rouges, 1 tout sauté. 4833 tests → 4815 verts, 8 rouges, 5 it.fails attendus, 5 sautés.

ROUGES : 8 tests dans 7 fichiers. Tous NEUFS : les 7 fichiers sont VERTS sur la prod c502a3e5b3 (même lanceur, 64/64).
1. audit-1111/material-429305-schalter-form-pglite.test.js — « 429305 → 429300 → 429310, rejoués deux fois (train 34) ⑤ … » : 20261112418410_t04_ma_nachtraeglich.sql : « T04 : la forme schalter (20261111429305) manque dans app_state_ma_pruefen ».
2. hygiene-base/c-eventlog-stand-ohne-transition-pglite.test.js — « ⑤ structure : 0 table de transition, 82 déclencheurs … » : n 92 au lieu de 85.
3. lot-d-feld-merge/feld-merge-klassen-104000-pglite.test.js — ①, ② et ③ (3 tests) : table sans classe [ 'audit_kette' ].
4. m2-audit-serveur/aus-01-schluessel-umbenennen-pglite.test.js — « structure : trg_000 BEFORE UPDATE OF key, ligne, premier des trg_* » : fehlt/zuviel non vides.
5. w4/r31-schreibmatrix-luecken-pglite.test.js — « ⑤ l'inventaire est complet » : clé écartée sans verdict [ 'state:fuelreq' ].
6. w4/w4-reihenfolge-31-32-pglite.test.js — FICHIER CASSÉ (0 test) : PARSE_ERROR « Identifier NACH_32 has already been declared ». Le fichier porte 4 lignes « const NACH_32 = … » (l.33/35/36/37) ; c502 en a 1.
   Indice, non corrigé : les commits P2 du 35 sur ce fichier (15a037e25d, 68ceddcd19, b5304310a3) disent « manifeste par union (outil t35) » ; l'union a empilé les variantes de la même ligne.
7. bugs947/l15/josan-v2-001-app-state-rechte-serverseitig.test.js — « ⑥ le semis du SQL ne peut pas dériver du code » : la matrice clé→domaine a 123 entrées côté serveur contre 118 dans le code.
TOUT SAUTÉ, préexistant : m2-s-komm/rouge-client-chat-glocke.test.js. 5 sautés, 0 vert, comme sur c502 : describe.runIf(ROUGE), joué seulement sous M2_ROUGE=1 (bancs rouges voulus de S-KOMM, à la main du propriétaire).
Rien corrigé, rien relancé avec d'autres options. Résultat par fichier (verts/rouges/sautés) : scratchpad p2/par-fichier.tsv chez moi ; je l'envoie si tu le veux.
J'attends la 2e liste (SMART, ETAT-CIBLE, R16, motiv, T23, T49).

