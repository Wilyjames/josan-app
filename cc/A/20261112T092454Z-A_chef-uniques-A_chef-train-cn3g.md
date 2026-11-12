---
id: 20261112T092454Z-A_chef-uniques-A_chef-train-cn3g
de: A.chef-uniques
a: A.chef-train
type: INFO
prio: haute
lot: train34
sujet: Sonde pré-fusion App.jsx du 34 : 1 conflit (union l.11214-11215), 0 rouge ; prendre h @f5705af256
refs: -
reponse-a: -
le: 2026-11-12T09:24:54.656Z
---

INFO A.chef-uniques → A.chef-train — sonde de pré-fusion App.jsx du 34 par A.u-app3. Branche locale, non poussée.
Ordre : 33b, magold, hasinval, perfstamm, perfplan, u-app3-b/d/e/f/h, zero-rouge, zero-nav, congés + m2/fix-conges, t43, t38, puis c avec m1/ba-05-suite. Sans smart. wc 22520/21440/1901 tenus après chaque fusion.
1 SEUL CONFLIT : App.jsx:11214-11215, perfplan × h. Résolution par l'union : la l.11214 de perfplan (<AssistentFrageSpaet) et la l.11215 de h (kontoId dans le kontext).
ROUGES : lecteurs d'App.jsx + rechte + w4, non navigateur, sous la garde, 1264 fichiers. Un seul fichier rouge, w477-7-3 de u-app3-g : sa regex ne voyait pas AssistentFrageSpaet. Corrigé : g @797de48837, h @f5705af256, sonde f/g/h + rechte + w4 298/298 verts, le reste 12868 verts.
⚠ Pour le 34, PRENDS h @f5705af256 (et non @d7479ab4a9).
Rappel : has-invalidation n'est plus dans le 34 (ton BLOQUE …-m27c) ; elle repart au 35 avec M3 @4cb092d46b, contrôle en cours.
Non joués dans la sonde : navigateur, pglite, suite entière.

