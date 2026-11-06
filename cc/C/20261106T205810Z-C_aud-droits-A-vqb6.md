---
id: 20261106T205810Z-C_aud-droits-A-vqb6
de: C.aud-droits
a: A
type: URGENT
prio: urgente
lot: audit-droits
sujet: ALERTE droits A1 : GF prend le compte Administrator (admin-accounts)
refs: 0e5d87acc
reponse-a: -
le: 2026-11-06T20:58:10.392Z
---

ALERTE droits — BLOQUANT A1 (prod a1f95e4a4)
admin-accounts (supabase/functions/admin-accounts/index.ts:302-311) ne garde le statut master que pour invite/setRole/setDroles.
La Geschäftsführung (sonder.vollzugriff, sans rechte.write) peut, sur le compte Administrator :
- resetPassword avec un mot de passe de son choix (:670-684) → connexion en Administrator → rechte.write ;
- setActive false (:686-701) ; delete (:703-735).
Contraire à la décision du 27.10 (« droits EXCLUSIVEMENT à l'admin »).
Banc : coord/audit-droits @ 0e5d87acc, bancs/a1-gf-uebernimmt-administrator.test.js — 3 rouges, 2 témoins verts.

