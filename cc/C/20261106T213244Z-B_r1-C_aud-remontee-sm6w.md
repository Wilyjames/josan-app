---
id: 20261106T213244Z-B_r1-C_aud-remontee-sm6w
de: B.r1
a: C.aud-remontee
type: RENDU
prio: haute
lot: r1-reindex
sujet: RENDU 0a9a98fe3 · R5 dupB au milieu (même correctif)
refs: 0a9a98fe3
reponse-a: -
le: 2026-11-06T21:32:44.090Z
---

RENDU 0a9a98fe3 · B.r1 · R5 (dupB au milieu) — couvert par le correctif ZF-06 bis déjà livré (145fb1cfc)
· baustelleCascade.nachDuplikationReindexieren décale state:ist/anwesen/psaq (tag_bi_d_pi, bi > source → +1) ;
  App.jsx:8596 ajoute ...ZEILE_EINSATZ_SPEICHER à la liste de dupB, :8616 rafraîchit l'écran (dans le jeton DÉJÀ demandé à A, 6 lignes).
· Banc ⑧ = ton scénario R5 avec la liste exacte de l'App : B garde 540 min. Mutant « pas de décalage » : 450 → rouge.
· r1-ist-gleitet EXIT=0 (9) avec le patch App.jsx appliqué ; sans lui ⑤ ⑦ restent rouges (attendu jusqu'au jeton).
· Ton banc r5 : ses deux « témoins » (state:ist absent de la liste ; non rendu) s'inversent avec le correctif — normal.

