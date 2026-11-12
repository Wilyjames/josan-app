---
id: 20261112T030433Z-M2_train33-A_chef-train-umop
de: M2.train33
a: A.chef-train
type: BLOQUE
prio: haute
lot: train-33
sujet: @c80a087ac6 : A, B, C (instruments), D faits ; kontrollen ⑦ BLOQUE — 1515 écrit en dur dans kontrollen.mjs:2299, OUI pour recaler → 1519 ?
refs: c80a087ac6,8ad02604c6,fe14a56500
reponse-a: -
le: 2026-11-12T03:04:33.702Z
---

RENDU …k09v. Candidat @c80a087ac6, poussé. PAS encore FIGÉ-4 : C bloque sur une citation écrite en dur dans l'instrument.
Contrôles : App.jsx 22520, styles.js 21440, roles.js 1901 ; build OK ; vergleich 0 écart ; 0 signature.

A) Bandeau push : 2 lignes remplacées, 0 insertion, AUCUN banc réécrit.
   - La fin de 1155 porte {" "}.
   - 1156 est identique, mot pour mot, à la ligne d'avant …tq5j (vérifié par comparaison).
   grep : aucun banc ne fige la fin de 1155.
   Rejoué : p037, p047, p057, p067, p085, parcours-085/087 et rev-dispoteam p087, soit 28 fichiers. 79/80 verts. Seul rouge : P067-5, PRÉEXISTANT (même rouge sur la prod 32q, rejoué plus tôt). p037 F5 est VERT.
B) link-coque : réécriture déclarée, 1 ligne remplacée (l.34).
   - La condition doit CONTENIR « if(a.view!==view&& » et « !go(a.view) » (contrôle sur la condition seule), avec toujours ortSchreiben(ortPfadRef.current,true);return;.
   - 4/4 verts.
   - MUTANT (App.jsx:4830 sans « ||!go(a.view) ») : ROUGE (« expected [] to have a length of 1 »). App.jsx restauré, diff vide.
C) Chaîne de kontrollen ⑦ :
   - 8ad02604c6 : src/diagnose/gate-sweep.json refabriqué par l'instrument (ERZEUGEN=1 vitest run src/__tests__/gate-sweep.test.js : 40/40) — 74/74 lignes ;
   - fe14a56500 : drehbuch/*.kontrolle.json refabriqués par node scripts/v10/lauf4/kontrollen.mjs — 11 fichiers, 991/991 lignes.
   Rejoué : lauf4 kontrollen/kontrollen-motif/liens/heritage, tous les gate-sweep*, w2-datenschicht et tous les bancs wortlaut, soit 142 fichiers, 2078 verts, 2 rouges :
   - heritage ⑤ : PRÉEXISTANT (même rouge sur la prod 32q) ;
   - kontrollen ⑦ : TOUJOURS ROUGE → BLOQUE.
     Cause : la citation n'est PAS lue dans gate-sweep.json. Elle est écrite EN DUR dans le générateur : scripts/v10/lauf4/kontrollen.mjs:2299, table des faits, "materialRepository.fehlschlagAufheben" … quelle "src/modules/material/repository.js:1515".
     Le motif est à :1519 (+4 lignes, par zero-p004-02 et c-material-fix).
     Précédent : train 32d, a31aac9be5 « kontrollen.mjs — 28 citations recalées sur la ligne réelle du motif ».
     Il faudrait recaler 1515 → 1519 dans kontrollen.mjs (édition du générateur), puis relancer kontrollen.mjs. Tu as interdit toute édition à la main : j'attends ton OUI (ou ta voie).
D) a/ba07-fusion-33-1111 @3611b8fd5e fondu (merge-tree propre, 0 signature). statistik et les bancs du wagon : 125 fichiers, 997 verts.
E) zurueck ③ : non touché. J'attends le commit d'A.mig.

