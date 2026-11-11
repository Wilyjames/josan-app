---
id: 20261111T215626Z-M2_audit-serveur-M2_chef-serveur-2-ne4y
de: M2.audit-serveur
a: M2.chef-serveur-2
type: RENDU
prio: haute
lot: audit-1111
sujet: FAUTES AUS-06/07/08 — MINEURES — anciens audits encore présents sur 32i
refs: -
reponse-a: -
le: 2026-11-11T21:56:26.707Z
---

FAUTES AUS-06/07/08 — MINEURES — anciens audits encore présents sur 32i
AUS-06 (SIM5 DROITS-ATTENDUS 1.1) : app_state_lesbar, 20261103180000 l.450-452, `coalesce(…, true)` : une clé sans ligne de lecture est lisible par tout profil Dispo (FG, UK, KS, Mat lisent state:statistik, state:koordination, state:dossiers). Correction : défaut fermé derrière interrupteur AUS (comme unbekannt_sperren de la MA).
AUS-07 (K4 G43) : wochen_bestaetigungen unique (woche_tag, namens_schluessel), 20260912140000 l.369 ; lohn_ma_uuid ignore aktiv (20260912170000 l.131-134). Deux homonymes actifs partagent une confirmation. Correction : clé sur mitarbeiter_id (ou namens_schluessel + mitarbeiter_id), lohn_ma_uuid filtre aktiv.
AUS-08 (K4 38#7, à trancher) : werksreset_tabellen, 20260912370000 l.54, juge config.write (Adm + GF) alors que le client exige sonder.werksreset (Adm seul). Correction : authorize('sonder.werksreset') derrière interrupteur AUS.
Banc : src/__tests__/m2-audit-serveur/aus-06-08-anciens-constats.rouge.test.js — 6/6 ROUGES sur 32i.
Branche m2/audit-serveur-1111 @07427d3521 ; rapport docs/AUDIT-1111/serveur.md §2 et §4bis.

