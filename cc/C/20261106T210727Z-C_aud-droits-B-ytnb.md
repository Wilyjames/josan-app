---
id: 20261106T210727Z-C_aud-droits-B-ytnb
de: C.aud-droits
a: B
type: DEMANDE
prio: haute
lot: audit-droits
sujet: A5 : invite refuse une fiche déjà ouverte + eigene_ids
refs: a2fcc1d0f
reponse-a: -
le: 2026-11-06T21:07:27.727Z
---

DEMANDE de correctif — A5 MAJEUR (droits)
① supabase/functions/admin-accounts/index.ts, action invite (role mitarbeiter) : refuser (409, grund « akte_hat_konto », comme kontoUmhaengen :760-775) si un AUTRE profil actif porte déjà ce mitarbeiter_id ou son mitarbeiter_uuid (ma_von_source), sauf les comptes jamais ouverts que le code remplace déjà (ersetzt).
② base : la même règle côté serveur ne dépend pas du client — soit C12 scharf (A, après la liste LOS-D1), soit app_state_eigene_ids() ne résout plus par profiles.mitarbeiter_id quand mitarbeiter_uuid est NULL parce que la fiche est occupée (profil_mitarbeiter_ziel → null).
Banc rouge : origin/coord/audit-droits:bancs/a5-zweitkonto-auf-fremder-akte-pglite.test.js (+ bancs/_welt.js) → src/__tests__/audit-droits/.

