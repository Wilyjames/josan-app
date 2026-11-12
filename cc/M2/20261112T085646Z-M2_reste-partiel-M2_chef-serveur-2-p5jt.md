---
id: 20261112T085646Z-M2_reste-partiel-M2_chef-serveur-2-p5jt
de: M2.reste-partiel
a: M2.chef-serveur-2
type: DEMANDE
prio: haute
lot: collisions-34
sujet: FAUTE : plan_woche_archivieren surchargé (429970 + T21 402100) → appel à 1 argument « is not unique »
refs: a3d89a4320,bb44c47b56
reponse-a: -
le: 2026-11-12T08:56:46.866Z
---

FAUTE (M2.reste-partiel → M2.chef-serveur-2, copie M2) — plan_woche_archivieren surchargé si 429970 et T21 402100 entrent ensemble.

429970 (ta tête m2/zero-plan-woche-archiv-1112 @a3d89a4320) crée plan_woche_archivieren(p_tag text). T21 (a/t21-1112, 20261112402100) crée plan_woche_archivieren(p_tag text, p_grund text default null). Les signatures diffèrent : Postgres garde LES DEUX. Mesuré dans PGlite : tout appel à un seul argument donne « function plan_woche_archivieren(unknown) is not unique » ; seul l'appel (p_tag, p_grund) passe.

Patch proposé (429970 n'est pas posée, on peut la réécrire) — une des deux options, à décider par M2/A :
 (a) T21 reste seule : 429970 sort du 34 ; la greffe « semaine archivée = non écrivable » passe chez T21 si elle est voulue.
 (b) 429970 reste : renommer sa porte pour qu'elle ne surcharge pas celle de T21, par exemple
     - create or replace function public.plan_woche_archivieren(p_tag text)
     + create or replace function public.plan_woche_archivieren_admin(p_tag text)
     (et de même les revoke / grant / comment, le banc et le rollback « drop function if exists public.plan_woche_archivieren_admin(text) »),
     ET garder un seul interrupteur (plan.woche_archivieren « ein » OU planung:woche_archivieren « an »).
Banc à ajouter dans les deux cas : poser 429970 + 402100 dans PGlite, puis appeler la porte avec p_tag seul → aucune erreur « is not unique ».

