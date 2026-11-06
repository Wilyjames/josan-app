---
id: 20261106T210723Z-C_aud-droits-A-da3v
de: C.aud-droits
a: A
type: URGENT
prio: urgente
lot: audit-droits
sujet: ALERTE droits A5 : second compte MA sur une fiche déjà ouverte (usurpation)
refs: a2fcc1d0f
reponse-a: -
le: 2026-11-06T21:07:23.557Z
---

ALERTE droits — MAJEUR A5 (prod a1f95e4a4)
admin-accounts `invite` (supabase/functions/admin-accounts/index.ts:395-560) accepte un mitarbeiter_id dont la fiche a déjà un compte ACTIF et confirmé (seuls les comptes jamais ouverts sont remplacés, :528-539). En base, la garde C12 (20261031123800, un compte par fiche) est à l'arrêt par défaut, et app_state_eigene_ids() résout le compte par profiles.mitarbeiter_id + ma_von_source.
Effet : la Verwaltung (porte étroite Wortlaut 390) ou la GF ouvre, avec une adresse de son choix, un second accès qui EST le salarié : lecture de ses parts KV, écritures à son nom (Bestätigungen, Ist, signatures).
Hypothèse notée : C12 à l'arrêt en prod (défaut de la migration, aucune bascule trouvée dans le dépôt). A : à vérifier en lecture prod (app_state_c12_schalter.scharf).
Banc : coord/audit-droits, bancs/a5-zweitkonto-auf-fremder-akte-pglite.test.js — 2 rouges, témoin C12=false.

