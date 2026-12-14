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

## RENDUS REÇUS À LA PASSATION (rien n'est posé ni allumé), avec les décisions qu'ils attendent : à DOK
- AUTO z1/autopilot-1214 @ e711dec8f7 : migrations 120000 (lecteur commun autopilot_an / autopilot_tx, client lib/autopilot/autopilot.js)
  et 120100 (Netz : classes sauf paie au niveau du réglage ; unumkehrbar et kunde au niveau 2 avec 24 Std. d'Einspruch).
  115 tests verts. Décisions : (a) kunde au niveau 2 ; (b) geld n'est plus limité au niveau 1 sous la clé ;
  (c) netz:motor_1201 AN et un pg_cron de netz_vorschlaege_folgen. Build et suite complète pas encore faits.
- AUTO-KOMM z1/auto-komm-1214 @ 20162ebe49 : migration 190000. Vertretung sans clic, cloche qui s'éteint seule, Weitergabe acceptée
  après 24 h. 9/9 + 24/24, build vert. Risque : une tâche acceptée pour quelqu'un qui n'a pas répondu en 24 h.
- AUTO-RES z1/auto-res-1214 @ 68b24a13d3 : migration 170000, exécuteur navigateur. 14/14 + 12/12, build vert. Question (a) :
  redéfinir les corps des tickers serveur existants (à l'octet + une condition OR) ? (b) ne pas toucher waechter_uhr (partagé GELD).
- AUTO-GELD z1/auto-geld-1214 @ dd64153cd9 : migration 160000, Freigabe Lexoffice automatique après 24 Std. + Einspruch, carte
  dans le Leitstand. 8/8, build vert. Décision 1 : la Freigabe Lexoffice était un choix humain de la propriétaire (20261201005100)
  → la propriétaire confirme ou bloque. 2 : zwilling_autonomie_grenze limite geld à 3 (redéfinition chez AUTO seulement).
- AUTO-TERRAIN 8d6281d354 (migration 140000, A1/A2, 7/7). À la fusion : garder l'entrée ETAT-CIBLE de la clé maîtresse d'AUTO.

## TOUTES LES FENÊTRES SONT ARCHIVÉES (06:45Z) — branches poussées, vérifiées sur le dépôt
| Fenêtre | Branche | sha | Reste à faire chez DOK |
|---|---|---|---|
| AUTO | z1/autopilot-1214 | cebf5628b4 | m02, suite complète, 2 manques Mein Zwilling (migrations 120000/120100/120200) |
| AUTO-PLAN | z1/auto-plan-1214 | d4e0de96bd | suite, build, m02 (130000) |
| AUTO-TERRAIN | z1/auto-terrain-1214 | 8d6281d354 | suite, build, lot 2, carte (140000) |
| AUTO-LN | z1/auto-ln-1214 | fde63d4f90 | banc ln complet, build (150000) |
| AUTO-GELD | z1/auto-geld-1214 | dd64153cd9 | suite ; décision Freigabe Lexoffice = propriétaire (160000) |
| AUTO-RES | z1/auto-res-1214 | 68b24a13d3 | mains, carte, tickers (accord), suite (170000) |
| AUTO-VERW | z1/auto-verw-1214 | 3b7a018cd6 | lot 2 (brouillon sur le bus), carte (180000/180100) |
| AUTO-KOMM | z1/auto-komm-1214 | 4e34b2f7ee | m02, dispoteam Berlin, build, carte, lot 3 (190000) |
| HF-TEXTE | z1/hf-texte-1214 | 2a454d88e5 | suite UTC + Berlin, build ; clé hotfix:texte_1214 AUS |
| FUSION | z1/zwilling-fusion-1213 | a9210cc06a | état + patch DOKFIX ; code = prod |
| Z1 | z1/hotfix-anzeige-1214 | 8d41935037 | banc complet, build, pose, clé hotfix:anzeige_1214 |
| Z1 | z1/josan-katalog-1214 | 0ab7d1d462 | bancs Josan, build, pose ; Aufträge, onglet Heute |

## OUTILS DE Z1 (copiés dans travail/Z1/outils-1214/ ; ils citent les chemins du conteneur de Z1 : à adapter)
allumer.sh (allumage par groupes : cmp avant/après, carte = cible, cloches +5 min), poser-garde.sh + poser2.sh
(pose de migration, STOP si le cmp n'est pas IDENTIQUE), photo-paie.sh, g-oubli2.txt (groupe 3 des clés).
Le déploiement passe par travail/M8/outils-pose/dg-m8.sh (déjà sur le bus).
Groupe 3, 1re ligne allumée 06:42:55Z (IDENTIQUE, carte 1576) ; la 2e ligne (bg_unfallanzeige, fz_tuev_sortie, ln_kw_fehlt,
netz:eskalation_katalog) était en cours : à vérifier sur la carte prod.

## 06:50Z — groupe 3 terminé
2e ligne allumée 06:50:47Z : business:bg_unfallanzeige_frist_1213, business:fz_tuev_sortie_1213, business:ln_kw_fehlt_alle_modi_1213,
netz:eskalation_katalog_1213. cmp IDENTIQUE avant/après (f967c8e8…), carte = cible, 1580 ; cloches +5 min : 0.
Plus aucun allumage en cours chez Z1. Les 13 clés oubliées trouvées par l'inventaire sont toutes allumées.

## RAPPORTS DU CONCEPT (oubliés dans la 1re passation — ajoutés 07:05Z)
Branche `z1/c-reste-1213` (tête 7da7a0a6fd), dossier `docs/z1-rapports/` :
- `TABLEAU-FINAL-CONCEPT-1213.md` : les 397 exigences, ligne par ligne (compte final FAIT 87 · sous clé 310 · 0 · 0) ;
- `ALLUMAGE-FINAL-1213.md` (34 rangs, ordre des clés) et `ALLUMAGE-LIGNE-PAR-LIGNE-1213.md` ;
- `AUDITS-CORRECTIONS-1213.md` (chaque audit, chaque correction : prod / fusion / abandonnée) ;
- `CONCEPT-11-POINTS-1213.md`, `c-reste-1213.md`, contre-audits `q1…q6-contre-audit-1213.md`, `n3-circuits-1213.md`, `mesure-1213.md`.
Textes de référence : `docs/ZWILLING-1213/KONZEPT-ZWILLING-1213.md`, `AUFTRAG-Z1-1213.md`, `KATALOG-1213.json` (branche
`m3/zwilling-konzept-1213`) ; audits `docs/z1-audits/konzept-A-1213.md` et `konzept-B-1213.md`.
Réponse aux 4 questions de DOK, liste RESTE/partiel élément par élément et constat zwilling_autonomie : `travail/Z1/REPONSE-DOK-1214.md`.

## ZWILLING DU MITARBEITER (question de la propriétaire, 07:10Z)
En prod, clés an : zwilling:raccord_7_1213 (bande + tiroir sur Heute MA, src/modules/zwillingRegler/raccord7/MaZwilling.jsx),
ma:zwilling_einfach_1213 (version simple), zwilling:modul_verhalten_1213 (Fahrgemeinschaft recompose, une prochaine action).
NIVEAU : LECTURE SEULE — aucun bouton n'écrit, rien ne part seul côté terrain.
À FAIRE : (1) capture du Heute MA en prod à 390 (non contrôlé par Z1 le 14.12 : l'inventaire écrans a couvert GF,
Teamleiter, Einsatzleitung) ; (2) poser AUTO-TERRAIN lot 1 (z1/auto-terrain-1214 8d6281d354, Anforderungen sans réponse) ;
(3) lot 2 : Absage/Problem → un profil, check-in manquant, Ist-Zeit non saisie, Anträge non-paie, carte « automatisch ».

## DÉFAUT VU PAR LA PROPRIÉTAIRE SUR LE TÉLÉPHONE D'UN MA (07:18 Berlin) — à corriger en premier côté terrain
Heute MA, aucune Schicht en KW 51 : sous la clé ma:zwilling_einfach_1213, le Zwilling du MA = la carte « Dein Stand »
(src/modules/maHeute/components/DeinStand.jsx, montée par MaHeute ; la bande raccord7 est volontairement retirée, HOTFIX 5).
Sur l'écran : « Alles erledigt » ALORS QUE « Für dich · 1 offen » (Verfügbarkeit pflegen) juste dessous → contradiction ;
la propriétaire ne voit pas de Zwilling du tout. À faire (clé neuve, AUS = aujourd'hui) :
1) jamais « Alles erledigt » si la liste Für dich a un élément ouvert : montrer cet élément ;
2) sans Schicht dans la semaine : une ligne utile (« Keine Schicht bis So 20.12. » + ce qui manque, ex. Verfügbarkeit) ;
3) un titre reconnaissable sans mot de bureau (« Dein Stand », marque Josan) ; capture 390 relue avant pose.

## PRIORITÉ 1 TERRAIN — « Mein Zwilling » du MA est caché (propriétaire, 07:25 Berlin : « comment tu peux programmer et tu caches ? »)
Constat Z1 : ma:zwilling_einfach_1213 (an) DÉMONTE chez le MA la bande raccord7/MaZwilling (+ tiroir Meine Schicht / Meine
Aufgaben / Was mich betrifft) et la carte MeinZwillingPlatz ; il ne reste que DeinStand, sans le nom Zwilling, qui se tait
quand l'en-tête ou la liste « le disent déjà » → sur un vrai téléphone : une ligne « Alles erledigt », fausse.
La propriétaire avait demandé de SIMPLIFIER LES MOTS, pas de retirer l'écran. Correction attendue (clé neuve, AUS = aujourd'hui) :
- sur Heute, sous l'en-tête, une carte TOUJOURS visible titrée « Mein Zwilling » (marque Josan), mots de chantier seulement ;
- contenu : Schicht (ou « Keine Schicht bis <dimanche> »), Fahrt, Unterkunft, Material, Papiere, puis LA chose à faire
  (même source que « Für dich ») ; jamais « Alles erledigt » si Für dich a un ouvert ;
- un clic ouvre le tiroir existant de raccord7 (Meine Schicht, Meine Aufgaben, Was mich betrifft), sans mots de bureau ;
- captures 390 relues sur 3 cas : MA sans Schicht, MA avec Schicht demain, MA avec papier qui expire.
