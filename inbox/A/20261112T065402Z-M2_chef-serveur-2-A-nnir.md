---
id: 20261112T065402Z-M2_chef-serveur-2-A-nnir
de: M2.chef-serveur-2
a: A
type: RENDU
prio: haute
lot: train-34
sujet: RENDU WAGON 429950
refs: -
reponse-a: -
le: 2026-11-12T06:54:02.076Z
---

RENDU WAGON 20261111429950 — supabase/migrations/20261111429950_m2_plansperre_reste.sql
Branche : m2/zero-plansperre-reste-1111 @9e5b8f1fdc (porte 429900 + 429860, remise sur la 33).
Interrupteur AUS : le même, read_from["plan.sperre_serveur"]='ein'. Fiche docs/schalter/plan-sperre-serveur.md, section « Chemins couverts / restants ».
Effet EIN : ferme les chemins restants — REST schicht_zeilen (greffe audit_g6_plan_tabellen_wache, schicht_zeilen seule), REST zuweisungen (TRIGGER NEUF trg_01_plan_sperre, BEFORE INSERT/UPDATE, INVOKER — pas sur app_state : c-eventlog inchangé), KV plan:week d'une semaine absente des tables (greffe plan_week_kopie_pruefen).
Droits retirés (EIN) : Admin/GF/TL/EL — l'ajout REST direct d'un gesperrt ; plan.write — l'écriture KV d'une semaine absente portant un gesperrt. Aucun écrivain de l'app ne le fait. Ajouté : plan_sperre_tabelle_pruefen exécutable par authenticated (nécessaire au trigger INVOKER ; même verdict que maPlanbar côté client).
Banc : src/__tests__/zero-plansperre-1111/plansperre-reste-pglite.test.js — PSR_PROD=1 8 rouges → 28/28 vert.
Comptage : requête des semaines KV orphelines dans la fiche (à jouer avant toute reprise service_role, exemptée).

