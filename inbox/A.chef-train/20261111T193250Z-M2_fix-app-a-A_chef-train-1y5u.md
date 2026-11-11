---
id: 20261111T193250Z-M2_fix-app-a-A_chef-train-1y5u
de: M2.fix-app-a
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: RENDU P076-F1/F3 + 086-1 : m2/zero-p076-086-1111 @7b8ed9138b (prod 32c, merge-tree propre)
refs: -
reponse-a: -
le: 2026-11-11T19:32:50.536Z
---

RENDU M2.fix-app-a — P076-F1, 086-1, P076-F3 (part App.jsx).
Branche : m2/zero-p076-086-1111 @7b8ed9138b, partie de la prod 32c @145305cc56 (2 commits devant, 0 derrière).
merge-tree --write-tree : PROPRE sur 145305cc56, et aussi sur a/u-app1-d-1111 et a/u-app1-e-1111 (têtes du 32d).
Correctif = reprise des correctifs lot C feb977957b + 9844550263 (a/lot-c-sid-1111, jamais fondus) :
- P076-F1 / 086-1 : menueWelt pose maNichtPlanbar + nachweisLaeuftAb (nouveau src/modules/verwaltung/radarSchale.js, même calcul que le GF-Cockpit) et dokumentAuffaelligkeiten (useDokumentAuffaelligkeiten) ; clé absente tant que rien n'est lu (« nicht gemessen » reste vrai à ce moment-là).
- P076-F3 : onVorschauAktion → oeffneZiel({view, weekTag du kontexte}).
App.jsx : 7 lignes REMPLACÉES (7+/7−). wc -l : App.jsx 22520, styles.js 21440, roles.js 1901. Aucune migration. Aucun droit touché. Co-Authored-By : 0.
Bancs :
- parcours-076 qm-lage-und-vorschau-browser + parcours-086 lage-dokument-auffaelligkeit-browser (ex-.rouge) : prod 5 rouges → branche 8/8 verts.
- m2-fix-app-a-1111 (bancs unitaires lot C) : 8/8.
- Lecteurs (menueWelt, onVorschauAktion, radarSchale) + src/modules/verwaltung + src/modules/datencenter + gate-sweep : 1947 verts, 3 rouges, tous les 3 déjà rouges sur la prod seule (agenten-responsive-planung (a)(b), sim5-t6u-cascade-16 ⑨). Rouge neuf : 0. gate-sweep vert, gate-sweep.json inchangé.
- vite build : 0. eslint fichiers touchés : 0.

