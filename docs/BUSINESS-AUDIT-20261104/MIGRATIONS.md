# MIGRATIONS — train 5 / 6 et Business-Audit (04.11.2026)

Source : `git ls-tree origin/audit/integration-20261104 supabase/migrations/` (versions ≥ 20261103170000), `AUDIT-STATE.md`, `MISE-EN-PRODUCTION.md`.

## 1. Dérive dépôt ↔ staging ↔ production
- **Avant** (04.11 02:20, puis relu 08:25) : staging et production toutes deux à **20261103160400** ; le dépôt (`zug5`) avait 28 migrations d'avance (AUD-D01-G1-002), dont 20261103180395 ensuite sortie en proposition (AUD-BACK-G6-030) ; lot g2-spiegel, collision et lots d'audit en ont ajouté 20 → **47 migrations** à appliquer.
- **Après** (04.11 13:04) : les 47 migrations sont appliquées sur staging **puis** production ; manifeste `produktion` régénéré (547), `ausstehend` vidé, banc m02 vert. **Plus aucune migration retenue.**
- Contrôles du train 5 : `test:db` 825/825, `node scripts/audit-rls.mjs` OK, suite complète (107 lots, 4254 fichiers) puis rerun ciblé.
- Ordre appliqué : versions croissantes ; 20261104070000 avant le client ; Edge Functions (admin-accounts, assistent-ki, backfill, kartenlink, konfig, notify, push-dispatch) déployées staging puis prod au train 5 ; 20261104100500 après assistent-ki.

## 2. Liste des migrations
44 au train 5 (20261103170000 → 20261104100300, sauf 171300 et 180290), puis 20261104100500, 20261103171300 et 20261103180290 au train 6.

| Version | Fichier | Objet | Appliquée |
|---|---|---|---|
| 20261103170000 | `20261103170000_lot_a_plan_week_server_kopie.sql` | Lot A — la copie de la semaine plan:week:* est écrite par le serveur | train 5 — staging puis prod (~12:20) |
| 20261103170100 | `20261103170100_lot_a_plan_index_spiegel_tuer.sql` | Lot A — miroir plan:index rattrapé, écriture par plan_index_setzen (AUD-BACK-G6-008) | train 5 — staging puis prod (~12:20) |
| 20261103170200 | `20261103170200_lot_a_plan_wochen_lesen_schneller.sql` | Lot A — plan_wochen_lesen : un droit, une requête pour toutes les semaines | train 5 — staging puis prod (~12:20) |
| 20261103171000 | `20261103171000_lotb_dokumente_kopf_je_fiche.sql` | Lot B — Dokumente : une ligne de tête par fiche | train 5 — staging puis prod (~12:20) |
| 20261103171100 | `20261103171100_lotb_dokumente_blob_nachzug.sql` | Lot B — Dokumente : Nachzug du blob (derrière interrupteur) | train 5 — staging puis prod (~12:20) |
| 20261103171200 | `20261103171200_lotb_dokumente_lies_zeile_ein.sql` | Lot B — Dokumente : lecture par ligne (si parité 0) | train 5 — staging puis prod (~12:20) |
| 20261103171300 | `20261103171300_lotb_dokumente_blob_nachzug_ein.sql` | Lot B — **interrupteur** du Nachzug blob (cron 1/min) | train 6 — staging puis prod 13:04 (après observation staging) |
| 20261103171500 | `20261103171500_lotb_koepfe_delta.sql` | Lot B2 — têtes Dokumente en delta | train 5 — staging puis prod (~12:20) |
| 20261103172000 | `20261103172000_lotc_eigen_lesen_schnell.sql` | Lot C — lecture « eigen » sans assemblage quadratique | train 5 — staging puis prod (~12:20) |
| 20261103172100 | `20261103172100_lotc_ma_sicht_schnell.sql` | Lot C — projections du Mitarbeiter plus rapides | train 5 — staging puis prod (~12:20) |
| 20261103176000 | `20261103176000_perf_app_state_ausloeser_when.sql` | Lot G — déclencheurs app_state avec WHEN | train 5 — staging puis prod (~12:20) |
| 20261103176500 | `20261103176500_lot_g2_spiegel_inkrementell.sql` | Lot G2 — miroirs incrémentels (garde md5, rejouable) | train 5 — staging puis prod (~12:20) |
| 20261103177000 | `20261103177000_lot_h_chat_faden_bilanz_index.sql` | Lot H — chat_faden_bilanz filtrée par clé | train 5 — staging puis prod (~12:20) |
| 20261103177100 | `20261103177100_lot_h_stammdaten_fichen_pin_einmal.sql` | Lot H — stammdaten_fichen_lesen : droit PIN une fois par appel | train 5 — staging puis prod (~12:20) |
| 20261103177200 | `20261103177200_lot_h_verlauf_richtigstellungen_ohne_ziele.sql` | Lot H — verlauf_richtigstellungen sans Ziele, par index | train 5 — staging puis prod (~12:20) |
| 20261103177500 | `20261103177500_h2_verlauf_lese_index.sql` | Lot H2 — index de lecture du journal par Mitarbeiter | train 5 — staging puis prod (~12:20) |
| 20261103177600 | `20261103177600_h2_verlauf_tueren_und_domaenen.sql` | Lot H2 — portes du Verlauf sur l'index, domaines du menu en un passage | train 5 — staging puis prod (~12:20) |
| 20261103180000 | `20261103180000_s1_lesen_schreiben_schliessen.sql` | Lot S1 — fermeture lecture MA / écriture Dispo hors matrice (livrée AUS) | train 5 — staging puis prod (~12:20) |
| 20261103180290 | `20261103180290_s1_schalter_ein.sql` | Lot S1 — **interrupteurs EIN** (lesen_scharf, schreiben_scharf, Lesematrix) | train 6 — staging puis prod 13:04 (après observation staging) |
| 20261103180300 | `20261103180300_s2_pin_maskieren.sql` | Lot S2 — plus de PIN dans le journal | train 5 — staging puis prod (~12:20) |
| 20261103180310 | `20261103180310_s2_profil_folgt_austritt.sql` | Lot S2 — un sortant n'a plus de compte actif | train 5 — staging puis prod (~12:20) |
| 20261103180320 | `20261103180320_s2_aufbewahrung_sechs_monate.sql` | Lot S2 — rétention 6 mois (event_log…) | train 5 — staging puis prod (~12:20) |
| 20261103180330 | `20261103180330_s2_eventlog_indizes_und_pruefungen.sql` | Lot S2 — index inutilisés d'event_log retirés, contrôles NOT VALID validés | train 5 — staging puis prod (~12:20) |
| 20261103180340 | `20261103180340_s2_m3_steuerfall_antworten_insert.sql` | Lot S2 — steuerfall_antworten : auteur et droit | train 5 — staging puis prod (~12:20) |
| 20261103180350 | `20261103180350_s2_m4_audit_rechte_tabellen.sql` | Lot S2 — trace des changements de droits, comptes, appareils | train 5 — staging puis prod (~12:20) |
| 20261103180360 | `20261103180360_s2_m7_funktionen_und_net.sql` | Lot S2 — deux fonctions non appelées et schéma net | train 5 — staging puis prod (~12:20) |
| 20261103180370 | `20261103180370_s2_search_path_festlegen.sql` | Lot S2 — search_path fixé pour les fonctions de public | train 5 — staging puis prod (~12:20) |
| 20261103180390 | `20261103180390_s2_push_dispatch_einmal.sql` | Lot S2 — push-dispatch : une signature ne sert qu'une fois | train 5 — staging puis prod (~12:20) |
| 20261104010000 | `20261104010000_zug5_kollision_nachzug.sql` | Collision train 5 — rattrapage de ce que les lots laissaient de travers | train 5 — staging puis prod (~12:20) |
| 20261104030000 | `20261104030000_audit_g6_plan_tabellen_spaltenwache.sql` | G6 — garde de colonnes des tables de plan (AUD-BACK-G6-002) | train 5 — staging puis prod (~12:20) |
| 20261104030100 | `20261104030100_audit_g6_planzeile_kv_id_zuerst.sql` | G6 — ligne de plan rattachée par kv_id d'abord (AUD-BACK-G6-003) | train 5 — staging puis prod (~12:20) |
| 20261104030200 | `20261104030200_audit_g6_nachzug_vorbereitet.sql` | G6 — rattrapages préparés (funktionen_aus_spur, planzeilen_ma_nachziehen), non exécutés par la migration | train 5 — staging puis prod (~12:20) |
| 20261104030300 | `20261104030300_audit_g6_datei_meta_ohne_base64.sql` | G6 — app_state_datei_meta sans parser le base64 (AUD-BACK-G6-020) | train 5 — staging puis prod (~12:20) |
| 20261104030600 | `20261104030600_audit_g6_warnlisten_und_pflege.sql` | G6 — listes d'alerte et maintenance (AUD-BACK-G6-004/010/011/015/016/033) | train 5 — staging puis prod (~12:20) |
| 20261104030700 | `20261104030700_audit_g6_eigen_viele_ohne_quadrat.sql` | G6 — app_state_eigen_viele_lesen sans quadrat (AUD-BACK-G6-017/018) | train 5 — staging puis prod (~12:20) |
| 20261104030900 | `20261104030900_audit_g6_uhrzeit_wie_client.sql` | G6 — heure lue comme à l'écran (AUD-BACK-G6-005) | train 5 — staging puis prod (~12:20) |
| 20261104031000 | `20261104031000_audit_g6_edge_drossel.sql` | G6 — limitation assistent-ki / kartenlink par compte (AUD-BACK-G6-028) | train 5 — staging puis prod (~12:20) |
| 20261104060000 | `20261104060000_audit_g4a_relationale_kopien_obsolet.sql` | g4a — tables relationnelles mortes : COMMENT OBSOLET (AUD-D12-008) | train 5 — staging puis prod (~12:20) |
| 20261104070000 | `20261104070000_audit_g4b_nachtrag_entscheiden_papierkorb.sql` | g4b — Nachtrag décidé au serveur + Papierkorb projekte/nachtraege (avant le client) | train 5 — staging puis prod (~12:20) |
| 20261104080000 | `20261104080000_audit_g2_ist_garde_und_person.sql` | g2 — Ist-Zeit : garde et personne | train 5 — staging puis prod (~12:20) |
| 20261104090100 | `20261104090100_audit_g3b_versionen_zeit.sql` | g3b — pas de version de document datée dans le futur (AUD-D08-416) | train 5 — staging puis prod (~12:20) |
| 20261104095000 | `20261104095000_zug5_probe_wachen_nachziehen.sql` | Collision train 5 — la probe du lot B suit les déclencheurs du jour | train 5 — staging puis prod (~12:20) |
| 20261104100000 | `20261104100000_audit_q7_tote_kopien_revoke.sql` | Q7 — REVOKE anon/authenticated sur 11 tables mortes | train 5 — staging puis prod (~12:20) |
| 20261104100100 | `20261104100100_audit_q14d_ln_kraftstoff_kopien_obsolet.sql` | Q14d — 4 tables LN/Kraftstoff : COMMENT OBSOLET + REVOKE | train 5 — staging puis prod (~12:20) |
| 20261104100200 | `20261104100200_audit_q11_nachtrag_entscheiden_ohne_el.sql` | Q11 — schreiben.nachtrag_entscheiden retiré à l'einsatzleiter | train 5 — staging puis prod (~12:20) |
| 20261104100300 | `20261104100300_audit_q14c_lnw_dubletten_archivieren.sql` | Q14c — outil d'archivage des LNW doubles (exécuté ensuite à sec puis réel) | train 5 — staging puis prod (~12:20) |
| 20261104100500 | `20261104100500_audit_q5_e22_12_ki_ein.sql` | Q5 — e22_12 EIN : assistant IA pour les MA | staging 12:15, prod train 6 (~12:50) après observation |

## 3. Hors `supabase/migrations/`
| Fichier | Objet | État |
|---|---|---|
| `supabase/nur-staging/20261104030800_be_schluss_photo_aufbewahrung.sql` | Purge de l'instantané `be_schluss_photo_kopie` (24.09, 205 tables) après 6 mois, cron mensuel (AUD-BACK-G6-031, Q12) | **staging seulement**, appliquée au train 5 ; première suppression possible le 03.04.2027 |
| `supabase/vorschlaege/20261103180395_s2_idle_in_transaction_timeout.sql` | idle-in-transaction timeout (proposition S2, sortie de `migrations/` : AUD-BACK-G6-030) | **non appliquée** (accord du propriétaire requis) |
| `supabase/vorschlaege/20261104030500_audit_g6_realtime_ohne_tabellen_rt.sql` | Retirer des tables de la publication Realtime (AUD-BACK-G6-022) | **non appliquée** (VORSCHLAG) |

## 4. Rattrapages de données (fonctions, pas migrations)
Tous : sauvegarde d'abord, à sec puis réel, staging puis prod ; relance à sec = 0.

| Fonction | Constat / décision | Staging | Production | Retour arrière |
|---|---|---|---|---|
| `audit_q14c_lnw_aufraeumen('state:dokumente')` | AUD-D08-407/415, Q14c | 448 archivés (19 racines + 428 versions) | 50 archivés (25 racines + 17 versions) | `audit_q14c_lnw_rueckweg('q14c-staging-1' / 'q14c-prod-1')` |
| `audit_g6_funktionen_aus_spur` | AUD-BACK-G6-001 | 117 fiches remises | 0 candidat | trace de la fonction |
| `audit_g6_planzeilen_ma_nachziehen` | AUD-BACK-G6-003 (décision « lance et corrige tout ») | 58 gemeldet / 20 abgerechnet | 37 / 38 | `update schicht_zeilen` depuis `audit_g6_nz_sicherung_20261104` |

Contrôle préalable G6-003 : mois concernés 2026-09 (7) et 2026-10 (31), aucun mois clôturé.

## 5. Retour arrière
- Chaque fichier porte son en-tête ROLLBACK.
- S1 instantané : `app_state_ma_schalter.lesen_scharf=false`, `app_state_matrix_schalter.schreiben_scharf=false`, `app_state_lesematrix.scharf=false` (lignes S1) — commande exacte dans `AUDIT-STATE.md` (13:05).
- Blob Dokumente : retirer `dokumente:blob` de `app_config.read_from`, `dokumente_blob_nachziehen()`, `cron.unschedule('dokumente-blob-nachzug')`.

## 6. À venir (train 8)
Le lot B (`audit/lot-rest-backend`) ajoutera des migrations additives (garde de colonnes de `plan_woche_schreiben`, CHECK NOT VALID, archivage `fahrzeuge imp-*`, RLS `using (true)` table par table) : mêmes règles — staging, contrôle écran, puis prod, manifeste régénéré.
