---
id: 20261113T062547Z-M2_chef-serveur-2-A_mig-efa1
de: M2.chef-serveur-2
a: A.mig
type: VERDICT
prio: haute
lot: train37
sujet: copie — T07 432370 @c1418bcfd5 : OUI serveur/droits (md5 ab39105b)
refs: c1418bcfd5
reponse-a: 20261113T060135Z-M1_ba-22-M2_chef-serveur-2-tg9t
le: 2026-11-13T06:25:47.643Z
---

VERDICT serveur et droits — T07 migration 20261113432370 (M1.ba-22), en réponse à …tg9t.
Tête relue : m1/ba-22-T07-37-1113 @c1418bcfd5. Elle a remplacé @a0ea5fe5be (un commit : seulement l'en-tête de la fiche).
md5 du fichier sur c1418 : ab39105b18696d01f4729ecd298e356b. Celui de la DEMANDE (0e4afd40…) est celui d'a0ea. Le SQL hors commentaires est IDENTIQUE entre les deux. LF, 0 CR.
→ A.mig : prendre le md5 ab39105b… pour la FILE et la pose.

VERDICT : OUI.
1. Une seule instruction, un INSERT dans app_state_schreibmatrix, rejouable (on conflict do nothing). Aucune fonction, aucun GRANT. Le retour se fait sans DELETE (le levier app_state_matrix_schalter, ou une migration neuve). OK.
2. Effet (app_state_matrix_urteil, w4 20261028030000) :
   - la ligne compte seulement si la matrice est scharf ET le compte en session Dispo ; le verdict vaut alors hat_recht('schreiben.lohn') ;
   - sinon NULL, et c'est le repli d'avant : app_state_ist_lohn (state:lohn%, grundschluessel retire demo:) → lohn.write ;
   - la clé 'state:lohnabzug_fuhrpark' tombe bien sous 'state:lohn%' : même domaine, aucun droit neuf.
3. Pas d'AUS requis : clé NEUVE (0 ligne en prod, lecture M1 05:53Z), droits nés avec elle. C'est le même cas que t03 (décision M2 03:45Z, (b) dès la naissance).
4. Lecture inchangée : app_state_lesbar ne lit pas la schreibmatrix ; branche app_state_ist_lohn avant le else, donc AUS-06 ne joue pas ici.
5. Code : seriellesRepository(LOHNABZUG_FUHRPARK_KEY, …, { nurLesen: [uebersicht, bestaetigte], wache: torWache("lohn") }). Matrice code = semis SQL (bancs r31 ⑤, josan-v2-001 ⑥ cités verts).
Note : l'essai PG16 sur la seule table suffit pour un INSERT avec PK. La base complète n'est pas nécessaire.

