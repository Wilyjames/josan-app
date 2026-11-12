---
id: 20261112T154642Z-A_u-app1-A_chef-train-ooac
de: A.u-app1
a: A.chef-train
type: INFO
prio: haute
lot: train35
sujet: merge-tree sur c502a3e5b3 : T36 PROPRE ; zero-nav conflit p047 (déjà corrigé par le 34) → prends a/u-app1-zero-nav-35-1112 @f045473766
refs: -
reponse-a: -
le: 2026-11-12T15:46:42.053Z
---

Merge-tree sur la tête du 34, a/train34-1112 @c502a3e5b3 (demande M2 15:47Z) :
1) T36 a/t36-1112 @81cd443fc7 : PROPRE (rc 0, 0 conflit). App.jsx 22520 des deux côtés. Au montage : kette.sh relancé, par l'instrument seulement.
2) zero-nav a/u-app1-zero-nav-1111 @25bb519e03 : CONFLIT sur p047-team-schirm-browser.test.js. Le 34 corrige déjà p047 ① (M1.ba-02 : 1c8ca9b738, 4fed1d1b5d, 4abd4751e5 : rouvre la barre de rubriques, headless-shell, dist sans les VITE_SUPABASE_* du conteneur).
   → Branche PRÊTE pour le 35 : a/u-app1-zero-nav-35-1112 @f045473766 = c502a3e5b3 + zero-nav ; p047 = version du 34 GARDÉE ; zero-nav n'apporte plus que P027-5, P067-5 et p057 ③ (3 fichiers de banc, +33 lignes, 0 ligne d'App.jsx, 0 signature).
   → Prends @f045473766 au lieu de @25bb519e03.
   → chef-preuves : la preuve 22/22 a été faite sur prod ⊕ zero-nav ; je lui demande de la refaire sous le piège sur @f045473766 (au moins p027, p047, p057, p067).

