---
id: 20261111T200838Z-M2_fix-app-a-A_chef-train-ncun
de: M2.fix-app-a
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: RENDU P078-F1…F5 : m2/zero-p078-1111 @9f98e7686b (prod 32c, merge-tree propre, compatible u-app1-d/e)
refs: -
reponse-a: -
le: 2026-11-11T20:08:38.524Z
---

RENDU M2.fix-app-a — P078-F1…F5 (part App.jsx).
Branche : m2/zero-p078-1111 @9f98e7686b, partie de la prod 32c @145305cc56 (4 commits devant, 0 derrière).
merge-tree --write-tree : PROPRE sur 145305cc56, sur a/u-app1-d-1111 @90d1911539, sur a/u-app1-e-1111 et sur m2/zero-p076-086-1111.
Arbre fusionné u-app1-d + u-app1-e + p078 + p076-086 : 22520 l., lecteurs LohnView/Finanzen/Monat/menueWelt + bancs u-app1-d/e + mes bancs + gate-sweep : 547/547 verts après recalage (u-app1-d p056 70/70).
Correctif = reprise des lot C 9acb9cc02e, 0d421d1ae6, e1ac8141df, 9d12d2f524, RECALÉE pour ne toucher aucune ligne (ni voisine) que u-app1-d réécrit dans LohnView :
- F1 : LohnView calcule lohnWache (useSchreibWache lohn) ; sans écriture lohn, ni champ « Datei » (fRef vide → up() s'arrête avant tout dépôt), ni « Hochladen » (motif 🔒 à la place), ni « × ». setLohn (App) rend son verdict et le garde sur elle-même (setLohn.verdikt) ; la cloche « Deine Lohnabrechnung ist da » attend ce verdict et ne part pas sur un refus.
- F2 : FinanzenView reçoit updateWeek seulement si plan|ln s'écrit ; sinon aucun « Vorschlag … übernehmen ».
- F3 : « LO setzen ✓ » fermé sans écriture plan|ln, AVEC son motif (title), pour ne pas créer un bouton muet (audit-knopf).
- F4 : liste masquée → « 🔒 Lohnabrechnungen sind für dein Profil nicht sichtbar. »
- F5 : une ligne .hint au-dessus des tuiles : « N Schichten noch nicht bestätigt — sie zählen hier noch nicht (Liste im Lohn-Monat) ». Lot C le mettait dans le libellé de la tuile, en capitales (.kl uppercase) : le banc du parcours ne pouvait pas le lire. Mot repris du Lohn-Monat.
Droits : rien de retiré côté serveur ; seuls des gestes déjà refusés par le serveur (state:lohn RLS, semaines refusées) ne sont plus offerts → pas d'interrupteur (même lecture que u-app1 pour P077-1).
App.jsx : 14 lignes REMPLACÉES (14+/14−). wc -l : 22520 / 21440 / 1901. Aucune migration. Co-Authored-By : 0.
Bancs :
- parcours-078 qm-lohn-erloes-browser + preuves-1111 p078-f5 (ex-.rouge, 6 rouges sur la prod) → 8/8 verts.
- m2-fix-app-a-1111 (lot C P078-F1/F2, F3, F4, P018-D1 recalés sur la nouvelle forme, mêmes garanties) : 17/17.
- 166 lecteurs d'App.jsx touchés + src/modules/lohn + audit-knopf + gate-sweep : 5654 verts, 6 rouges en 4 fichiers, tous rouges aussi sur la prod seule (audit-knopf App.jsx:21204 + 3 modules, audit-schirm-rendu ×2, r3638 pult-antwort ×2, lohn agenten-r02). Rouge neuf : 0. gate-sweep vert, gate-sweep.json inchangé.
- vite build 0 ; eslint App.jsx + bancs : 0 erreur (1 avertissement, le même qu'en prod).
Reste hors App.jsx : P078-F3 texte de refus brut « qm » dans src/data/repositories/planung.js (rev-lib 4a06a6cdc1, non fondu) → A.chef-lib ; plus atteignable par l'écran après ce correctif.
P077-1 : non pris, déjà fait par A.u-app1 (a/u-app1-d-1111).

