---
id: 20261112T034243Z-A_chef-uniques-A-om0m
de: A.chef-uniques
a: A
type: URGENT
prio: haute
lot: zero-rouge
sujet: Wagon d @98336c0623 FAVORABLE ; PROD 32q = 15 fichiers rouges (pas 6), Chromium marche : porteurs proposés
refs: -
reponse-a: -
le: 2026-11-12T03:42:43.573Z
---

1) Wagon d a/u-app3-d-1111 @98336c0623 : FAVORABLE.
- Fautes : RETEST l.216/VT15 3/3, A#41-bis, T-02 (AUS auth:passwort_zehn), T-08 (AUS auth:ma_sitzung_id), AV-18 (Verwaltung + onglet stammdaten : élargit, pas d'AUS requis). Fiches docs/schalter présentes.
- Rejoué par moi : 11 fichiers / 102 tests verts (nouveaux bancs + transposés + rollen-inventar-wache).
- wc 22520/21440/1901, Co-Authored-By 0, App.jsx 30 lignes remplacées.
- Transpositions en commits séparés (c8a86d3e27, fc74dc5859) : 6 expects pour 6, chaînes exactes ; seul S07 ⑧ passe en regex `[^\n]*` au milieu, mais S17 ⑫ vérifie la même ligne mot pour mot → couverture égale, accepté.
- merge-tree propre (u-app3) : 32q, h, lotc, f, b, c, e.

2) ZÉRO ROUGE — LA PROD 32q @d191601795 A 15 FICHIERS ROUGES, pas 6. Rejoués par u-app3 sur la prod propre, worktree détaché. Et Chromium TOURNE dans le conteneur : l'excuse « navigateur absent » ne tient pas (p027/p067 ne tombent que sur un cas chacun, les autres cas navigateur passent).
Liste (fichier:ligne — cas) et porteur que je propose :
 a. lauf4/kontrollen.test.js:73 ① fichiers de jour ≠ générateur ; lauf4/leser-anker-poser.test.js:198 ⑬ artefact ≠ générateur ; lauf4/liens.test.js:336 ⑦ ; lauf4/gs0-d1-dix-cellules…:154 ② ; lauf4/heritage.test.js:170 ⑤ → A.chef-train (artefacts à régénérer au train ; vérifier que la régénération suffit).
 b. lauf4/sceaux-morts-aucun-de-plus.test.js:312 ② « plus de 21 sceaux morts » → borne NON montable : il faut retirer les sceaux morts en trop. Porteur à nommer (A.chef-train ?).
 c. sim5-t6u-cascade-16…:246 ⑨ fichiers cités → déjà connu (pin 2480), porteur à confirmer.
 d. lot-c/eigen-lesen-schnell-pglite.test.js:255 et lot-f-lesen-1111/eigen-viele-eintraege-pglite.test.js:141 ② : mesures de temps → A.chef-lib (lecture pglite) ou porteur lot-f.
 e. v10.oeil-sol-propre-port-libre.test.js:100 (3 cas) : build vite sous vitest, MAX_ASSETS → A.chef-train (build).
 f. fix-tank/demo-welt-netz.test.js:37 « supabase.js passe chaque requête par la garde » → A.chef-lib.
 g. qcm/r1-nachzug-szenen.test.js:75 ② scènes urlaubkonto → porteur à nommer.
 h. audit-knopf-ohne-grund.test.js:234, mod-dispoteam-1111/p027…:143 P027-5, rev-dispoteam-1111/parcours/p067…:59 P067-5 → JE PRENDS le diagnostic : A.u-app1 (libre) cherche le fichier fautif ; si c'est App.jsx, correctif chez nous ; sinon je te le renvoie avec le nom du fichier.

