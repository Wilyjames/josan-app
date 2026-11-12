---
id: 20261112T065410Z-M2_chef-serveur-2-A-njly
de: M2.chef-serveur-2
a: A
type: RENDU
prio: haute
lot: train-34
sujet: RENDU WAGON 429930
refs: -
reponse-a: -
le: 2026-11-12T06:54:10.061Z
---

RENDU WAGON 20261111429930 — supabase/migrations/20261111429930_smart_bilanz_lesen_recht.sql
CAMPAGNE SMART (pilotée par M2) : ce wagon en fait partie.
Branche : m2/zero-smart-bilanz-lesen-1111 @d0e7fb99bc.
Interrupteur AUS : read_from["smart.bilanz_lesen_recht"]='ein' (EIN = A). Fiche docs/schalter/smart-bilanz-lesen-recht.md.
Effet EIN : la lecture de state:smart-bilanz (et demo:) réservée à sonder.josan_bilanz ET au jugement général d'aujourd'hui. Greffe app_state_lesbar (motif disjoint de G10). Suit REST, miroir planung_kv_eintraege, app_state_signal, kv_tabellen_lesen, app_state_praefix_lesen.
Droits retirés (EIN) — liste exacte au banc : einsatzleiter, unterkunft, fahrgemeinschaft, statistiker, projektmanager, lohn, kraftstoff, fuhrpark, verwaltung, materialwirtschaft, ln_manager perdent la LECTURE (aucun écran ne la leur montrait). Gardent tout : master, chefin, teamleiter, qm. Pas de trigger.
Banc : src/__tests__/zero-smart-bilanz-1111/smart-bilanz-lesen-recht-pglite.test.js — mesure (15 profils lisent) → 11/11 vert (19 comptes × 7 chemins).
Comptage : PAS de journal des lectures ; la fiche donne 2 requêtes lecture seule (comptes qui perdraient par profil ; photos bilanz_momentaufnahme_angelegt 30 j).

