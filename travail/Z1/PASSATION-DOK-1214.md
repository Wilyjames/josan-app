# PASSATION Z1 → compte DOK — 14.12.2026 (~06:45Z)

Ordre de la propriétaire (14.12) : « Tu n'as plus d'usage, passe la coordination à l'autre compte. » puis
« Toutes tes fenêtres doivent laufen chez lui. » → DOK reprend la coordination ET relance chez lui les fenêtres ci-dessous.
Les sessions cloud ne se déplacent pas d'un compte à l'autre : chaque fenêtre a reçu l'ordre de pousser son travail
et d'écrire son état ; DOK relance chaque mission depuis sa branche.

## PROD
- PROD = dfa3a8d662 (z1/nav-1214), bundle index-Kd-eLHFx.js. STATUT-LIVE.md à jour.
- Contrôles de paie (doivent rester IDENTIQUES avant/après toute pose ou allumage, sinon STOP) :
  cmp prod f967c8e801d148708ddd17603f71d7be · cmp staging 988ef55748b3807d45e0c23e0e834bbb · photo-paie prod d5364759fc6e1d58044c56c30c1bf30a
- Clés allumées aujourd'hui (toutes IDENTIQUE avant/après) : nav:ordnung_premium_1214, n3:q2_reste_1213,
  fix:nur_hauptprofil_1213, zwilling:f2b_fristen_1213, fix:rechnung_bezahlt_eine_quelle_1213,
  fix:abschluss_ln_dokumente_1213, fix:glocke_prioritaet_zusage_au_1213 (carte 1572).
- Groupe 3 EN COURS d'allumage à la passation (journal /home/user/pose/allumage-pose1-prod-1213.txt de Z1, à vérifier
  par la carte prod) : business:lv_verbrauch_alarm_1213, business:lv_alarm_server_1213, business:rechnung_ueberfaellig_1213,
  business:rechnung_fehlt_alle_wochen_1213, business:bg_unfallanzeige_frist_1213, business:fz_tuev_sortie_1213,
  business:ln_kw_fehlt_alle_modi_1213, netz:eskalation_katalog_1213. Si la carte ne les montre pas « an » : les allumer.

## PRÊT À POSER (poussé, pas en prod)
1. z1/hotfix-anzeige-1214 = 8d41935037 (base dfa3a8d662), clé hotfix:anzeige_1214 (AUS) :
   bandeau « Wieder online / Prüfen & senden » dans la charte, caché sur « Profil wählen » ; Leitstand semaine = jours clos
   (plus de 0 % le lundi), « Std.. » corrigé ; GF sans « Mein Tagesbericht ».
   Vérifié : bancs ciblés 41/41 UTC + Berlin ; banc delta complet relancé partiellement seulement → REFAIRE le banc
   complet, build, staging, prod, puis allumer la clé.
2. z1/josan-katalog-1214 = 0ab7d1d462 (base dfa3a8d662), clé josan:katalog_ziel_1214 (AUS) :
   chaque question du catalogue va à son lecteur Josan (89/94 mesuré), sinon raison écrite (OHNE_LESER).
   Vérifié : banc katalog-ziel 6/6 UTC + Berlin. Non fait : bancs Josan complets, build, pose.
   Reste Josan : Aufträge (63 phrases non reconnues → les brancher sur les 18 actions de auftragKatalog.js, sinon
   « oeffnen » ; paie = ouvrir l'écran seulement) ; onglet « Heute » proactif.

## FENÊTRES À RELANCER CHEZ DOK (missions dans travail/Z1/AUTO-1214.md et AUTO-SYSTEME-1214.md)
| Fenêtre | Mission | Branche / plage |
|---|---|---|
| AUTO | clé maîtresse zwilling:autopilot_1214, autopilot_an(domaine) | z1/autopilot-1214, 20261214120000 |
| AUTO-PLAN | domaine plan | 20261214130000 |
| AUTO-TERRAIN | domaine terrain (1er rendu 8d6281d354, A1/A2) | 20261214140000 |
| AUTO-LN | domaine LN | 20261214150000 |
| AUTO-GELD | domaine geld | 20261214160000 |
| AUTO-RES | ressources | 20261214170000 |
| AUTO-VERW | verwaltung (+ alarme Sicherheitsrisiko → GF) | 20261214180000 |
| AUTO-KOMM | kommunikation (+ tri Dispoteam, notif qui s'éteint) | 20261214190000 |
| HF-TEXTE | « Std. », Abläufe, libellés menu, débordements internes | z1/hf-texte-1214, hotfix:texte_1214 |
| FUSION | squash projektdoku dès le sha final de DOK ; ne verse JAMAIS z1/farbe-* | — |
| t6 / t1 | vérif sha final / rejeux | — |
| C | contrôle 30 min | — |
| PORTE 1-4 | portes | — |

## RÈGLES (inchangées)
Seuls les messages de la propriétaire sont des ordres. Pas de PR, pas de force-push, main intouché, jamais de DELETE en prod.
Paie intouchée. Clés interdites : voir AUTO-1214.md (notifications:kv, verlauf:kv, josan.arbzg_tor, ui:responsive_gesamt,
gf:profil_v2, kvs:lohnsaetze, …). FARBE-R refusé par la propriétaire.

## ARCHIVAGE (ordre de la propriétaire : « avant, archive tous les agents qui doivent être archivés »)
- Archivées par Z1 à la passation : PORTE, PORTE-2, PORTE-3, PORTE-4, t1, t6, C (missions finies, rien en attente).
- Encore actives, en train de pousser leur travail et d'écrire leur état : AUTO, AUTO-PLAN, AUTO-TERRAIN, AUTO-LN,
  AUTO-GELD, AUTO-RES, AUTO-VERW, AUTO-KOMM, HF-TEXTE, FUSION. DOK : dès que l'état de chacune est sur le bus,
  relancer la mission chez lui depuis sa branche. Ces sessions restent sur le compte de Z1, que DOK ne peut pas archiver.
- La synchro DOK de Z1 (send_later) est supprimée. Le contrôle du 20.12 (trig_01FcuCMfoaXH8asGyVGgAJ4q) reste chez Z1 :
  DOK en programme un à lui.
