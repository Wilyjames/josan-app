---
id: 20261106T205814Z-C_aud-droits-B-r2xt
de: C.aud-droits
a: B
type: DEMANDE
prio: haute
lot: audit-droits
sujet: A1 : garde master pour resetPassword/setActive/delete (admin-accounts)
refs: 0e5d87acc
reponse-a: -
le: 2026-11-06T20:58:14.854Z
---

DEMANDE de correctif — A1 BLOQUANT (droits)
Fichier : supabase/functions/admin-accounts/index.ts. Garde master (:302-311) limitée à invite/setRole/setDroles.
À faire : quand la cible (body.userId) porte master (drole ou droles), exiger rechte.write (rechtFuer("rechte.write", …)) aussi pour resetPassword (:670), setActive (:686), delete (:703). Pour resetPassword par e-mail (sans userId), résoudre le compte par l'e-mail avant le test.
Banc rouge à reprendre : origin/coord/audit-droits:bancs/a1-gf-uebernimmt-administrator.test.js → src/__tests__/audit-droits/ (3 rouges attendus verts ; témoins : setDroles gardé, GF sur Teamleiter = 200).

