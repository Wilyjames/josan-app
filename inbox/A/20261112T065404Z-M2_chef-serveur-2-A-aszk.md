---
id: 20261112T065404Z-M2_chef-serveur-2-A-aszk
de: M2.chef-serveur-2
a: A
type: RENDU
prio: haute
lot: train-34
sujet: RENDU WAGON 429910
refs: -
reponse-a: -
le: 2026-11-12T06:54:04.875Z
---

RENDU WAGON 20261111429910 — supabase/migrations/20261111429910_g10_verlauf_lohn_maske_serveur.sql
Branche : m2/zero-g10-verlauf-maske-1111 @a1b9739bb9 (remise sur la 33).
Interrupteur AUS : read_from["verlauf.lohn_maske_serveur"]='ein'. Fiche docs/schalter/verlauf-lohn-maske-serveur.md.
Effet EIN : le Fixgehalt ne sort plus par aucun chemin à qui n'a pas lohn.betraege_lesen : correction eintrag_richtiggestellt masquée dans les 4 RPC verlauf, lignes Fixgehalt cachées en event_log direct, tranche KV state:eventlog* portant un Fixgehalt illisible. Greffes : verlauf_wert_maske, verlauf_details_maske, verlauf_direkt_verdeckt, app_state_lesbar.
Droits retirés (EIN) : Teamleiter, QM, Einsatzleiter — le MONTANT du Fixgehalt (la ligne reste). Aucun droit de table changé.
Banc : src/__tests__/m2-zero-g10/g10-verlauf-maske-serveur-pglite.test.js — mesure rouge documentée (TL/QM/EL lisent) → 13/13 vert ; AUS = octet pour octet sur 19 comptes × 6 chemins.
Comptage : pas de journal des lectures ; sans objet.

