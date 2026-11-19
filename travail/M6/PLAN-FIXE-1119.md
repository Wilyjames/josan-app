# PLAN FIXE M6 — 19.11.2026 (écrit 07:50Z, 08:50 Berlin)

Règle pour chaque ligne : staging → R9 390/1280 + vitesse → prod → une clé par minute pleine → CMP carte = IDENTIQUE → err24 0 → +5. Paie/zeitbefund : OUI M3. Jamais de DELETE.

## Résultat de l'investigation
- Prod : t45-cand6 (index-BeOH0_le.js) ; carte 1004 f5b72aca5e41 ; 15 clés allumées depuis minuit, chacune testée.
- Audit branches depuis le 15.11 : 106 commits suspects → 5 oublis réels (lenteur lots 2-7, P102, ROLLEN p1, P97 sans clé, suites ZB) ; le reste est en prod sous autre forme, remplacé, refusé ou annulé (classement-lot-0x.tsv).
- Audit branches 08.11-15.11 : 209 branches ; lot 0 → 2 oublis (F-PLAN-01 + UK-11, Ist-h + MonatView) ; lots 1 et 2 en cours.
- Audit clés : documentées mais pas allumées → 3 à allumer (UK10, datei_ansicht_merken, app_config_wache), le reste = paie (M3), gestes du propriétaire, ou éteint exprès.
- Fuite Zeitbefunde résiduelle trouvée et fermée (07:35Z, OK M3 a posteriori).
- Plan M4 en retard sur la prod : 20 étapes déjà faites fermées (HF4, HF5, HF6×7, HF8, HF9, HF13b, HF22, HF-CMD, HF-LAGE, J18-JOSAN-PDF, POSE-1129C, POSE-LOHN1118, MA-CLES, T44.18, T44.P7).

## P1 — Oubliés et hotfix non faits (dans cet ordre)
1. hf-lenteur-2-7 : reprise sur 90f504f2bb (en cours) → CTRL → staging + vitesse → prod → 5 clés perf une à une.
2. hf-fzteam-leer c3159293f0 (« Fahrzeuge meines Teams » vide) : CTRL (dwsa) → staging → prod → clé ui:fzteam_leer_klartext_1119.
3. Suites fuite ZB (M3 tp8b) : clé de retour lohn:zb_team_nur_sakra_1119 (défaut FERMÉ) ; lecture des cas Sakra remplacé / code en col. 6.
4. P102 Anträge refus non nommé (M3 uidl) → CTRL → prod.
5. T44 ROLLEN point 1, droit sonder.gf_cockpit_profil (a2-droits 3vgf) → CTRL → prod.
6. F-PLAN-01 (plansperre.je_funktion) + UK-11 Verwaltung (m5/t41-c9-1114) → reprise sur tête prod → CTRL → prod.
7. F2 colonne « Ist h » (statistik.monat_ist_h, clé AUS) + 5C-R2 MonatView (m5/t41-c2a-1114) → reprise → CTRL → prod.
8. P97 : décision M4 (exception écrite ou clé) (d1h7).
9. Oublis des lots 1 et 2 des branches 08.11-15.11 : ajoutés ici dès le classement.
10. À vérifier puis fermer ou faire : HF3.b (jours visibles Tank-Anfrage), J18-ANTRAEGE, POSE-1129B (clés neuves), DETTE-P90-RPC, PAIE4-RESTE / PAIE4-B4-PAUSE-D6 (+15 manquant).
11. Eslint (M6.projektierung, branche neuve sur la tête prod) → CTRL → prod.

## P2 — Interrupteurs livrés jamais allumés
1. perf:datei_ansicht_merken : AN 07:45Z (R9 DAMb PASS), +5 en cours.
2. unterkunft:zahlung_monat_fallback (UK-10) : vague UK10c (banc corrigé, visites admin l'une après l'autre) → prod.
3. netz:app_config_wache (T44.7) : R9 ACW PASS → EN DERNIER et seule.
4. T44.11 : ~30 clés livrées éteintes (liste A.3) + VAGUES-1-4 (V1 affichage, V2 protection, V3 écriture) : une par une.
5. T44.16 : 9 allumages hors read_from (notify.ohne_recht_nur_eigene, rechte_nur_aktives_profil…) : staging + geste d'essai chacun.
6. T44.10 : 12 portes C15 encore désactivées : inventaire puis allumage une par une.
7. Paie (OUI M3) : lohn:ist_schritte_schreiben_1117, lohn:ist_durchfuehrung_schreiben_1118 (données fictives au staging d'abord) ; T44.2 lohn_nachweis_festsatz_zeile (capture AN/AUS au propriétaire, total identique) ; T44.3 kv_spiegel azk.

## P3 — Gestes et décisions du propriétaire
- T44.4 lohn:teamleiter_lesen (écran des droits) ; T44.5 lohn:urlaub_kuerzung_entscheidung (écran) ; T44.13 les 9 gestes restants sur 21.

## P4 — Chantiers longs
- T44.1 (56 points du bilan), T44.6 / T44.14 / T44.17 (noms hors du dépôt), T44.9 (MQ_PROFIL), T44.12 (L3 waechter), T45.5 (GF par Abteilung → cand7), PJ1-PJ3 (Projektierung, accès donnés), DETTE-OKT-PGLITE.

## P5 — Surveillances (AUS au premier signe)
- 1re écriture Sakra de state:zeitbefunde : 0 entrée d'un autre avec maId, sinon lohn:zb_ma_id_1118 AUS.
- 1er solde MA ≠ bureau : ma:buerotage_anzeige AUS.
- plan:schreiben_eine_lesung : perte d'écriture du Wochenplan → AUS.
- SURV-LESUNG, SURV-FEIERTAG, J18-LNMARKE-SURV.

## Restent éteints exprès (aucune action)
ArbZG (planung:arbzg_streng, arbzg_nacht, josan.arbzg_tor) ; gf:profil_v2, gf:kachel_nicht_gemessen, gf:cockpit_periode ; ui:responsive_gesamt (+ fein) ; verlauf:ganz = aus ; smart.kein_modell ; planung:woche_archivieren ; geld_sicht.* ; schreib_zeile.eventlog ; zeit:zf_mineurs ; les 7 clés « à l'envers » (absentes = service actif).

## Cadence
Synchro chaque heure (xx:34Z) : santé prod, boîte, plan, page, 3-5 lignes au propriétaire.
