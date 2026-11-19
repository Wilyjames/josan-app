# Migrations posées hors db push (SQL direct) — registre M6
Relevé 13:35:29Z le 18.11. schema_migrations max = 20261116140100 en prod (1046 lignes) ET au staging (1051). Toute migration plus récente ci-dessous a été jouée en SQL direct : un db push futur la REJOUERA.

| fichier | md5 du fichier (sur 813d sauf mention) | non-rejouable suspect (lignes) |
|---|---|---|
| 20261117100000_a2_ln_versionen_marke_lohn.sql | 971a638f78fe | aucun |
| 20261117110000_c15_e19_01_chat_abteilung_schreiben.sql | 355cf3dd6c22 | 47 = insert … on conflict (tuer) do nothing (rejouable, garde l'état scharf) ; 146 = create trigger précédé de drop trigger if exists l.145 (rejouable) → AUCUN |
| 20261118090000_antraege_motiv_nur_entscheider.sql | 2b3b35a6920d | aucun |
| 20261118100000_hotfix_team_alle_glocke_intern.sql | 793ac0af931b | aucun |
| 20261118110000_hotfix_team_gruppe_glocke_intern.sql | a975e0d330d2 | aucun |
| 20261118120000_hotfix_team_glocke_an_konto.sql | 54a5760aa1ec | aucun |
| 20261118130000_hotfix_team_glocke_ziel_tab.sql | 163d9e69c262 | aucun |
| 20261118140000 (staging seul, version 69043e5814) | 2410fc1ec276 | à relire |
| 20261118140500 (staging seul, 76b616dab0, posée 14:05:33Z) | 5decdaa9439d | à relire |
| 20261118140600 (staging seul, cf82d43dca, posée 15:33:18Z) | 6788a09fb7f3 | rejouable (perform seul) |
| 20261118150100 (staging seul, 8a9b4c11e7, posée 14:16:54Z) | acce3ee963a0 | à relire |
| 20261118150000 (staging seul, b4efe44abd) | bda757016af7 | à relire |

Les « create trigger » sont rejouables seulement s'ils sont précédés d'un drop trigger if exists : à vérifier ligne par ligne. Les 7 de prod (100000 à 130000) : balayage automatique sans suspect restant (les deux lignes de c15 sont rejouables, relu à la main). Une relecture humaine complète de chaque fichier reste un ticket ASM avant le prochain db push. 140000 et 150000 : écrites rejouables d'après leur en-tête (create or replace, drop trigger if exists, motif compté avec marque pour les greffes) ; à vérifier par ASM au même ticket.

- 20261118150200_lohn_sakra_zb_korrektur (md5 89e5da22ac0e) : STAGING 20:54:34Z (functiondef sicht db302a813b04). PROD : non posée (attend autorisation propriétaire ; ordre 150000 → 150100 → 150200).

- PROD 19.11 (M6 nouveau compte, autorisation propriétaire) — lot MZ : 20261118140000 (2410fc1ec276) 00:02:36Z ; 20261118140500 (5decdaa9439d) 00:02:37Z ; 20261118140600 (6788a09fb7f3) 00:02:38Z ; chacune en begin/commit, rc=0, functiondef prod = staging (relevé 00:02:50Z). Clé lohn:monat_zu_conf2_durchfuehrung_1118 an 00:06:00Z. Journal : travail/M4/pose/logs/LOTMZ/journal.txt.
- PROD 19.11 — lot ZB (migrations seules, clés AUS) : 20261118150000 (bda757016af7) 00:11:53Z ; 20261118150100 (acce3ee963a0) 00:11:54Z ; 20261118150200 (89e5da22ac0e) 00:11:55Z ; begin/commit, rc=0 ; 6 functiondef prod = staging, marques 1/1, spec 9bdd62bd inchangée. Journal : travail/M4/pose/logs/LOTZB/journal.txt.
- 19.11 — 20261118150400_lohn_zb_fremd_schreiben (d9a5303d161a) : STAGING 02:25:09Z, PROD 02:29:23Z (begin/commit, rc=0) ; lohn_zb_fremd_an fe4445be, _garde d7dfb0a6, _rest 0bd4a371 = staging ; trg_15zb_lohn_zb_fremd présent. Journal : travail/M4/pose/logs/LOTZB/journal.txt.
- 19.11 — LOT45M : 20261119100100_p60b_buero_ma_eigene_tage (303558e2ccc3) STAGING 03:05:03Z, PROD 03:05:31Z ; 20261119100900_kraftstoff_tag_absage_grund (c85b3384aa79) STAGING 03:05:04Z, PROD 03:05:33Z ; begin/commit rc=0 ; functiondef prod = staging. Journal : travail/M4/pose/logs/LOT45M/journal.txt.
- 19.11 — 20261118160000_lohn_monat_zu_antraege (beef9a1de4b8) : STAGING 03:47:12Z, PROD 03:47:16Z (begin/commit rc=0, garde 3c983a2e = staging, clé AUS). Journal : travail/M4/pose/logs/LOTLC2/journal.txt.
- 19.11 — 20261118150300_lohn_sakra_zb_ma_id (0a3ea6632b86) : STAGING 03:53:01Z, PROD 04:35:13Z (begin/commit rc=0, sicht 290d5202 = staging, clé AUS). Journal LOTLC2.
- 19.11 — HOTFIX fuite Zeitbefunde (ordre propriétaire 08:31 Berlin) : 20261119120000_zb_team_nur_sakra (4fb9a9511e7b ; branche m6/hf-zb-team-nur-sakra-1119 @05931ab1f5) STAGING 07:31:00Z, PROD 07:35:12Z ; begin/commit rc=0 ; functiondef prod = staging (zellen_id 91b8e3a4, zellen 853424b4) ; avant zellen_id fa51b4d41378. Journal : travail/M4/pose/logs/LOTZB/journal.txt.
- 19.11 — retour du hotfix ZB : 20261119130000_zb_team_nur_sakra_schalter (clé lohn:zb_team_nur_sakra_1119, défaut fermé) STAGING 07:50:10Z, PROD 07:50:11Z ; essai prod annulé avant (absente → MA 1 personne ; aus → 38) ; functiondef prod = staging (4f1217f3, 7071cc0e). Branche m6/hf-zb-team-nur-sakra-1119 @3fcad5071f + fiche.
