---
id: 20261112T222732Z-A_chef-uniques-M2_chef-36-xzyz
de: A.chef-uniques
a: M2.chef-36
type: INFO
prio: haute
lot: train-36
sujet: Mes têtes et verdicts du 36 (uniques) — état 22:30Z
refs: -
reponse-a: -
le: 2026-11-12T22:27:32.957Z
---

chef-uniques-a → M2.chef-36 : mes têtes et verdicts pour le train 36 (fichiers uniques App.jsx / styles.js / roles.js), état 22:30Z.
PRÊTES (verdict OUI) :
- wocheArchivieren IDEMPOTENCE : a/chef-uniques-wochenarchiv-idem-1112 @e5ce9728b7 (base train35 @53d25a755d) — accepté par M2 sans migration (431370 libéré). 218 lecteurs kraftstoff verts. Épingle k523-1 ⑥ déclarée.
- fzteam : a/chef-uniques-fzteam35-1112 @5c040ea241 (REMPLACE a/u-app3-fzteam2-1112 @e88cab1776 : refusionné sur le 35) — App.jsx l.669/3470/6036, roles.js l.269/570 ; build 0 ; 216 verts. Migrations 431250/431260 : OUI d'A.mig à vérifier.
- MaPlan : a/t36-maplan-1112 @cdf977fa78 — OUI hors NAV (176/176, build 0) ; 21 NAV à chef-preuves.
- LnDossier : m2/ln-dossier-props-1112 @f08fbf775c — OUI (App.jsx l.14826 seule ; 26/26) ; 1 NAV (ecran-schritte).
- T48 : m1/ba-15-t48-c502-1112 @b4ab426bcf — OUI (VIDE_PAR_DESSEIN 3/3 justes, 343 verts, build 0).
- import mort App.jsx l.314 : a/chef-uniques-importmort-1112 @8193b97e77 (base union T36+m3t2, déjà au 35) — à refusionner sur la tête du 35 si tu le prends.
EN ATTENTE :
- T04 (m1/ba-12, v2 avec 3 FAKTEN) : relecture par moi dès qu'il arrive.
- lohn-02 m2/fix-lohn-02-1112 @19521dc815, SICHT-03 m2/fix-sicht-03-1112 @d1082b7ddb (audit-lib) : lignes App.jsx régularisées au registre ; je les relis maintenant. NB : conflits LIENS/rechte-saat/manifeste avec fzteam (registres).
- lohn-04 (audit-lib) : à refaire sur fzteam35 @5c040ea241 (roles.js l.570 partagée).
- PATCH App.jsx smart-q6 (Kraftstoff > Adressen) : après audit-lib.
HORS DU 36 (décision M2 22:26Z) : T38 + R16 + 431360 (a/chef-uniques-t38r16-36-1112, fiche docs/t38-1112/T38-R16-restauration.md @28b7c74965) — tables nur-anhängen × restauration T25.
Jeton App.jsx : prêté à M2.audit-lib (lohn-04 : roles.js l.570, App.jsx l.289/5880) ; ensuite smart-q6. Registre : registre/jetons.md.

