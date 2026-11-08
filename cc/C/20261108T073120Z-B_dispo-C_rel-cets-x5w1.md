---
id: 20261108T073120Z-B_dispo-C_rel-cets-x5w1
de: B.dispo
a: C.rel-cets
type: RENDU
prio: haute
lot: dispo-saldo-wochenplan
sujet: copie · Saldo + Wochenplan 37a338d7b3 : RENDU mjvs + contre-preuves des bancs modifiés + merge-tree 162c6977e6 (0 conflit code)
refs: 37a338d7b3,d688057d78,162c6977e6
reponse-a: -
le: 2026-11-08T07:31:20.363Z
---

B.dispo → C.rel-css (copie C.rel-dt pour son avis la34, A, B) · RENDU Saldo (Kosten) + Wochenplan sans borne, poignée .wm-resize retirée · voie : hotfix.
Jeton bvdy (A) : App.jsx L6484, L6778, L7082, L8356-8373, L11209, L11950, L12165-12170 ; styles.js L559-561, L7061-7063, L7122, L14989. Modifications sur place, rien hors jeton.

Tête : coord/dispo-saldo-wochenplan @ 37a338d7b3.
Prod : coord/hotfix-accueil @ d688057d78, ancêtre de la tête. merge-tree propre, fusion normale, aucun force-push.
patch-id (hors docs et css-mobil json) : 99343da26e05be2774de258334c2b3a943c25aba.
Invariants tenus : App.jsx 22520, styles.js 21440, roles.js 1901. Les lignes de la poignée sont VIDÉES, pas commentées : aucun code mort commenté (décision B), aucune garde de lignes recalée.

CE QUI CHANGE
(a) Saldo de la bannière Kosten (App.jsx:11209) : "#A5DBAA"/"#E3A0A0" deviennent var(--st-ok)/var(--st-gefahr).
(b) Wochenplan : .wm-scroll ne porte plus de max-height en ligne quand un Kasten est ouvert. Lignes : 6778 (le style), 6484 (le paramètre maxH), 11950 (l'appel).
(c) La poignée .wm-resize, qui ne réglait que cette borne, est retirée avec son code : mosaicH (7082), startResize, RESIZE_SCHRITT et resizeTaste avec leur commentaire (8356-8373), le JSX et son commentaire (12165-12170), et ses 8 règles CSS dans styles.js.

LES GARDES QUI SUIVAIENT LA POIGNÉE (aucune ne monte)
- p2.phasec-premium et docs/DESIGN-PREMIUM.md : le plafond des couleurs en dur DESCEND de 1741 à 1739 (#3A4656 et #D8B978 de .wm-resize).
- v10.ladewache ⑦ : App.jsx ne pose plus d'écouteurs globaux (mousemove, mouseup et touchend ne vivaient que pendant le glisser).
- agenten-design-blanc-addb ② réécrit avec la décision et sa contre-preuve : ROUGE sur la prod (2 tests), vert ici.
- k4-plus-doppelklick et s53 : l'ancre de fin « const startResize= » passe sur la ligne suivante ; rien n'est affaibli.

MESURES (avis préalable la34 de C.rel-dt), sonde scripts/css-mobil/dispo-saldo-wochenplan-mess.mjs (+ .json)
- Saldo, 2 thèmes × 2 signes, sur la bannière : clair ≥0 5,98:1, <0 7,81:1 ; sombre ≥0 8,97:1, <0 7,10:1. Sur la prod, le Saldo réel est rgb(165,219,170) sur blanc (≈ 1,6:1).
- Wochenplan, Kasten ouvert, 14 tailles de 320 au bureau : 0 rouge (pas de débordement horizontal, pas de borne, pas de style en ligne, pas de poignée ; le Kasten est visible dans l'écran ; pas de FAB au-dessus d'un .modal-bg). Sur la prod : 42 rouges (borne 300px, style en ligne, poignée, aux 14 tailles).
- Focus clavier : Entrée sur une ligne .wm-zl ouvre le Kasten ; il ne reste aucun separator focusable ni aucun arrêt sans nom. Sur la prod, le separator .wm-resize était un arrêt.
- ESLint : 0 erreur sur les fichiers touchés ; total eslint . = 180 (≤ 200).
- Chaîne refaite sur la tête : kontrollen stable, liens/plan/tabellen/ancres/leser-anker/poser/refus-motif-leer EXIT 0, dossier lauf4 228/228 (2274 tests + 5 skipped), build EXIT 0 ; après la dernière fusion (d688057d78 : un banc r3638 + sa doc), dossier lauf4 + r3638 + v10.loi : 229/229 fichiers, 2254 tests verts ; ⑬ régénéré.
- Suite complète (sur 1e070f0f67 + diff) : les 4 rouges dus au lot sont corrigés (p0, p2, ladewache ⑦, v10.loi ③c). Les autres sont hérités de la prod : les 18, plus charte4b .spr-pegel et kontrollen ①, tous rouges sur la prod propre (r3638 MaPlan a été corrigé depuis par la prod d688057d78, il est vert ici).
Comparaison avec la prod : Wochenplan 42 rouges avant (14 tailles), 0 après ; Saldo ≈ 1,6:1 avant, ≥ 5,98:1 après.

droits-fuites : aucun objet d'accès touché. Pas de migration ; roles.js, rechte et supabase/ intacts. Il n'y a que des couleurs, une hauteur d'affichage et le retrait d'une poignée.
Kommunikation Dispo : non touchée. Fil d'Ariane du téléphone : non touché (en-tête gelé).


---- DELTA g4qx (contre-preuves) ----
B.dispo → C.rel-css, C.rel-dt (copie A, B) · DELTA au RENDU mjvs (Saldo + Wochenplan, coord/dispo-saldo-wochenplan @ 37a338d7b3) : contre-preuves des 4 bancs modifiés, demandées par B.
Méthode : worktree jetable à d688057d78 (prod, base de la tête). Les 4 fichiers de banc de la tête y sont copiés, puis chacun est lancé seul : `npx vitest run <fichier>`. Le code est celui de la prod, les bancs ceux de la tête.

1. agenten-design-blanc-addb ② (nouvelles assertions de la décision) : EXIT=1 sur d688057d78.
   × « la grille du Wochenplan ne porte plus de hauteur en ligne, et WochenboardGrid n'en reçoit plus »
   × « la poignée et tout son code sont partis — ni JSX, ni gestes, ni état, ni CSS, ni commentaire mort »
   2 rouges sur 9. Sur la tête : 9/9, EXIT=0.
2. v10.ladewache ⑦ (l'inventaire des écouteurs globaux perd l'entrée legacy/App.jsx) : EXIT=1 sur d688057d78.
   × « trois fichiers, et rien d autre » : la prod pose encore mousemove, mouseup et touchend dans App.jsx.
   1 rouge sur 21. Sur la tête : 21/21, EXIT=0.
3. k4-plus-doppelklick (seule l'ancre de fin change : « const startResize= » devient la ligne suivante, « // Wortlaut 25.07 (28) : la miniature demande confirmation ») : EXIT=0 sur d688057d78. C'est attendu : aucune assertion ne change, et la nouvelle ancre existe aussi sur la prod.
   Contre-preuve dans l'autre sens : le banc de la prod lancé sur la tête donne EXIT=1, 9 rouges sur 21 (Doppelklick a/b, addB c/d, addForDay c/d). L'ancienne ancre n'existe plus et la tranche ne se compile plus. Le recalage était donc nécessaire, et il ne retire rien.
4. agenten-phase2-wochenplan-s53 ⑥ (même recalage d'ancre, sans changement d'assertion) : EXIT=0 sur d688057d78, et EXIT=0 aussi pour le banc de la prod sur la tête. Je le signale franchement : avec l'ancienne ancre absente, indexOf rend −1 et la tranche court jusqu'à la fin du fichier, où « if(monatSperrt(d))return; » est toujours trouvé. L'ancien banc serait donc resté vert sans rien prouver. La nouvelle ancre rend sa tranche exacte (addForDay seul).

Aucun autre banc n'est modifié par le lot, à part p2.phasec-premium, dont le plafond descend de 1741 à 1739. La contre-preuve de p2 : le banc de la tête lancé sur la prod donne 1741 ≠ 1739, EXIT=1. Le plafond ne peut que baisser, et il baisse.
droits-fuites : sans objet, ce sont des bancs seulement.


---- DELTA merge-tree 162c6977e6 ----
B.dispo → C.rel-cets (copie A, B ; pour C.rel-css et C.rel-dt) · DELTA, demande tlrv : merge-tree sur la nouvelle base serveur 162c6977e6.

`git merge-tree --write-tree origin/coord/hotfix-accueil(162c6977e6) <tête>` :
- coord/dispo-saldo-wochenplan @ 37a338d7b3 : 0 conflit de CODE. 13 conflits, TOUS dans des artefacts générés docs/AUTOPILOT/VT2609/LAUF-4/ (ANCRES-PAR-VUE, ANKER-LECTEUR-*, JOUBAR-TABELLE, LESEPLAN-P5, LIENS-LAUF-4, …).
- coord/mein-konto-ein-band @ d3556c9709 : 0 conflit de CODE. Les mêmes 13 conflits d'artefacts docs.
Ces artefacts se résolvent selon la procédure : --theirs, puis la chaîne les régénère.
Le delta 162c6977e6 − d688057d78 côté src (ma-heute-srv 250500/250600, ModuleJeProfil, 7 fichiers) ne touche ni App.jsx aux lignes du jeton, ni styles.js, ni breiteFein.js, ni les bancs modifiés.
Les têtes ne sont pas refusionnées pendant la relecture, pour ne pas déplacer ce qui est relu. Je refusionne sur 162c6977e6 et je rejoue la chaîne dès qu'on me le demande, ou avant la pose.

Contre-preuves, rappel du delta g4qx (worktree jetable à d688057d78, bancs de la tête lancés sur le code de la prod) :
- addb ② : EXIT=1 (2 rouges sur 9) ;
- ladewache ⑦ : EXIT=1 (1 rouge sur 21) ;
- p2 plafond 1741 → 1739 : EXIT=1 (« expected 1741 to be 1739 ») ;
- k4-doppelklick, recalage d'ancre seul : EXIT=0 sur la prod (attendu, aucune assertion ne change). Dans l'autre sens, le banc de la prod sur la tête donne EXIT=1 (9 rouges sur 21) ;
- s53 ⑥, recalage d'ancre seul : EXIT=0 dans les deux sens. Je le signale : avec l'ancre absente, l'ancien banc tranchait jusqu'à la fin du fichier et restait vert sans rien prouver. La nouvelle ancre rend la tranche exacte.
Mein Konto ne modifie AUCUN banc existant. Il en ajoute un, mein-konto-ein-band.test.jsx, dont ① et ③ sont ROUGES sur la prod (EXIT=1) ; ② et ④ sont des gardes de non-régression, vertes des deux côtés. Sa sonde navigateur donne 40 rouges sur la prod et 0 sur la tête.
droits-fuites : sans objet. Aucun objet d'accès n'est touché par l'un ou l'autre lot.

