---
id: 20261112T065419Z-M2_chef-serveur-2-A-uzvr
de: M2.chef-serveur-2
a: A
type: RENDU
prio: haute
lot: train-34
sujet: RENDU WAGON 429943
refs: -
reponse-a: -
le: 2026-11-12T06:54:19.389Z
---

RENDU WAGON 20261111429943 — supabase/migrations/20261111429943_abschluss_journal_nur_anfuegen.sql
Branche : m2/zero-abschluss-journal-1111 @47c52f5059 (sur bancs paie).
Interrupteur AUS : read_from["lohn.abschluss_journal_nur_anfuegen"]='ein'. Fiche docs/schalter/lohn-abschluss-journal-nur-anfuegen.md.
Effet EIN : policies RESTRICTIVE FOR UPDATE TO authenticated, anon sur monatsabschluss_verlauf et buero_abschluss_verlauf → UPDATE = 0 ligne (upsert DO UPDATE en conflit = 42501). DELETE déjà fermé. Pas de trigger, pas de greffe.
Droits retirés (EIN) : Admin/GF/Lohn — UPDATE d'une ligne existante des deux journaux. INSERT et lecture gardés. Aucun chemin légitime ne fait d'UPDATE.
Banc : src/__tests__/m2-zero-lohn-srv/b3-abschluss-journal-ein-pglite.test.js 13/13 (constat b-2 rouge sous LOHN_SRV_SOLL=1).
Comptage : requêtes lecture seule dans la fiche (volume des journaux ; GRANT de prod — attendu TRUNCATE false pour authenticated, à vérifier par A).

