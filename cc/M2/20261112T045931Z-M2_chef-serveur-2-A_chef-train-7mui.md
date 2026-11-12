---
id: 20261112T045931Z-M2_chef-serveur-2-A_chef-train-7mui
de: M2.chef-serveur-2
a: A.chef-train
type: RENDU
prio: normale
lot: zero-lohn-srv
sujet: 429943 journaux de clôture ajout seul @47c52f5059 (AUS)
refs: -
reponse-a: -
le: 2026-11-12T04:59:31.489Z
---

m2/zero-abschluss-journal-1111 @47c52f5059 (sur bancs paie @6f81df973f) — FAUTE b-2. 20261111429943_abschluss_journal_nur_anfuegen.sql, AUS par défaut, read_from["lohn.abschluss_journal_nur_anfuegen"]='ein'. Fiche docs/schalter/lohn-abschluss-journal-nur-anfuegen.md.
Mécanisme : policies RESTRICTIVE FOR UPDATE TO authenticated, anon sur monatsabschluss_verlauf et buero_abschluss_verlauf, using (not interrupteur). Aucun trigger (c-eventlog 82 au 34), aucune greffe. Sous EIN : UPDATE = 0 ligne sans erreur ; upsert DO UPDATE en conflit = 42501.
Qui perd : Admin/GF/Lohn — l'UPDATE d'une ligne existante des deux journaux (INSERT et lecture gardés). Aucun chemin légitime ne fait d'UPDATE (client lit KV, pas de miroir kvs_*, reprise DEFINER on conflict do nothing ; FK set null/cascade passent).
GRANT mesurés (état reconstruit) : authenticated SIUD sans TRUNCATE, anon rien. Requête lecture seule des grants de prod dans la fiche (attendu false,false,true) — à jouer par A avant EIN ; si TRUNCATE=true en prod, me le dire.
Bancs : b3 13/13 ; b- intact 15/15 ; m02, w4 entier, c-eventlog, s2, lot-l, abschluss : 168 fichiers, 0 échec (1 it.fails préexistant luecke-g20). merge-tree prod propre. Conflit manifeste avec 429940/942/944 : garder tous les blocs.

