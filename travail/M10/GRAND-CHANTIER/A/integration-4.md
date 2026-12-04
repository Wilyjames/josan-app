# A1 — intégrations 4 et 5 (M10-A1, REPRISE) — rapport tenu au fil de l'eau

**Branche à poser (une seule, arbitrage M3 condition 8) : `m10/a-integration-5-1204`** — base prod actuelle 3e526ed356 (train15b) FUSIONNÉE (merge), au-dessus de l'intégration 4. Tête poussée : voir `git ls-remote origin m10/a-integration-5-1204` (au moment d'écrire : @30055796b8 + éventuels commits suivants). Bancs de la tête en cours (§5). **Pas encore « verte UTC+Berlin » : ne pas demander la pose avant le §5 complet.**
`m10/a-integration-4-1204` @cf921b0471 = l'étape précédente (prod ecb654f141), SUPERSÉDÉE par l'intégration 5 (même contenu + T11 + prod 3e526ed356 + T1 + ligne ETAT-CIBLE G2). Le nom `m10/zw-integration-4-1204` demandé par M3 n'est PAS encore poussé : je le pousserai sur la tête verte de l'intégration 5 (même SHA) — à confirmer par M10/M3.
Worktrees : /home/user/wt/integration-4 (disque) ; /dev/shm/a1/wt5 (intégration 5, en RAM faute de disque — 880 Mo libres). Rien posé, rien lu en staging/prod.

## 1. Repris de l'agent précédent (jugé ; « rien ne se perd »)
- Gardés (justes) : bb23fb6ea6 intégration 3 (T9+T2+G2) · 464c102533 T4+T5 (T2×T4+T5 composés) · 59da8f4d4d T10 · 8cd133e441 T0 · 9ce2841626 T13 · ed7f3ffd1b 20261204200010 (verlauf = corps G2 + ligne T0) + banc · e971f14f1b revert de l'ancien G1 · 77efddccac (« WIP passation ») = 20261204201900 plafond G2 (3 Abläufe avec vertretung/gf) + inverse + banc + manifeste : exécuté et VERT (UTC 21/22 sous charge, ⑤ temps rejoué ; Berlin 12/12 sous verrou).
- Générateur de 201900 : /home/user/rapports/A/RELAIS-integration-4-deckel.py (= scratchpad/gen/deckel.py) ; extraits scratchpad G2.sql, v_g2.sql, v_t0.sql, scan-G2.txt : gardés.
- Ses logs (scratchpad/logs) lus, non relancés : light-utc/light-berlin (pglite lancés sans verrou → rouges de temps seulement ; + vrais rouges d'intégration corrigés au §2), g2-utc-1 (EXIT 1 « Worker exited unexpectedly » 12/22 → rejoué un fichier à la fois : Berlin 14/14), deckel-utc-1 (⑤ 2 165 ms avec passage AUS à 2 085 ms : machine chargée → Berlin sous verrou vert).
- Retiré : rien de lui.

## 2. Corrigé (commits M10-A1)
Intégration 4 :
- 354e6b2dd7 T10 : commentaire zwillingLernenKomplett.js:84 (« (?<! ») reformulé — hf-ios/garde-statique rouge avant (1/3), vert après (3/3).
- 80733d6a9b T4a : cron `fuhrpark-fs-60` minute 29 → 27 (20261204200110 en place, non posée ; la fonction ne juge que l'heure Berlin).
- d6cff2186e T4+T5 : les 6 inverses 200100…200150 refusent 55000 sous clé AN ; banc neuf a1-t45-inverse-garde-1204-pglite — ROUGE sur les inverses d'origine (2/3 échecs), VERT après (3/3 UTC, 3/3 Berlin).
- 430d760858 T2×T4+T5 : netz-draht-qe-1202 ④ attend `drahtKatalog(qeAn, t2, t45)` ; t45-client-aus-an : empreinte Netz « hier » sur base contenant T2 (seul écart prouvé par diff JSON : LAUF_VERSION 2026-12-04.1). 3 rouges avant, 30/30 après.
- e0e2975aed bancs T4+T5 : clés du lot éteintes avant de jouer un inverse (1 ligne/banc).
- c9c4658368 puis RETOUR cf921b0471 : essai « Mindestbestand → dispo:material sous AN » retiré, raison prouvée sous verrou : fan-out → passage au volume 1 882 ms (> 1 s), 3 cas rouges ; relever la borne est interdit. ⇒ `material:bestand_niedrig_server_1204` livrée NON allumable (AUS = destinataire d'aujourd'hui) jusqu'à la décision de la propriétaire.
- e3e3ba83ac netz-1c-vorschlaege-pglite ⑧ : 6 → 7 fonctions tagesbericht_netz_* (+ tagesbericht_netz_antrag_arten de T2, nom exigé). Rouge UTC avant, Berlin 8/8 après.
Intégration 5 :
- b9572774d2 + T11 @b97d231ab8 (union ETAT-CIBLE, manifest, vertretung) + amendement demandé par T11 : ancien ⏸ Testbetrieb exige `!pauseFragtAn()`.
- 8bfb5e27d5 T9×T11 : carte de pause T11 montée en DERNIER enfant de la section du Cockpit — sa place décalait le rang des cartes suivantes et rougissait zwilling-was-waere-komplett-1204-aus-klick (2 rouges UTC et Berlin) ; après : 30 fichiers légers 828/828 UTC et Berlin.
- 6904db5185 fusion prod 3e526ed356 (train15b) : seul conflit vertretung-pglite, union (20261204300000 une seule fois).
- (commit suivant) ETAT-CIBLE : ligne `zwilling:eskalation_1204` (G2), seul ajout (t12-etat-cible rouge sans elle — aussi rouge sur l'intégration 4).
- 30055796b8 + T1 @435af2b272 (A5) : base retenue pour T1 ; union ETAT/manifest/vertretung ; netz-motor-2 N34 : 200400 puis 200230.

## 3. Branches anciennes et lots (« rien ne se perd »)
| branche | tête | sort |
|---|---|---|
| m10/zw-eskalation-1204 (G2) | 70b43c430d | intégrée (via intégration 3) |
| m10/zw-starter-server-1204 (T2) | c375f2172e | intégrée (via intégration 3) |
| m10/zw-was-waere-komplett-1204 (T9) | 88189d7445 | intégrée (via intégration 3) |
| m10/zw-integration-3-1204 | 7d069b40e0 | intégrée (bb23fb6ea6) |
| m10/zw-waechter-signale-1204 (T4+T5) | f21546d428 | intégrée (464c102533) + corrections §2 |
| m10/zw-lernen-komplett-1204 (T10) | 0074f262d4 | intégrée (59da8f4d4d) + correction §2 |
| m10/zw-geld-stufe1-1204 (T0) | 2266dff1fe | intégrée (8cd133e441) + 200010 ; T0-bis (kunde libéré, en place dans 200000) : PAS ENCORE FAIT (§6) |
| m10/zw-katalog-qe-1204 (T13) | 79caa9e894 | intégrée (9ce2841626) |
| m10/zw-rejeu-global-1204 (ancien G1) | 2cbe0e7807 | ÉCARTÉE (revert e971f14f1b ; banc ③ AN rouge). Réintégrer G1-bis = fusionner a-g1bis PUIS reverter e971f14f1b |
| m10/a-t11-1204 (T11) | b97d231ab8 | intégrée dans a-integration-5 (b9572774d2) |
| m10/a-t1-1204 (T1, A5) | 435af2b272 | intégrée (30055796b8) — BASE de T1 |
| m10/zw-schritt-ende-1204 (T1 ancien conteneur) | 2c68807f89 | SOURCE de greffe seulement → 20261204200430 (pas encore faite, §6) ; ses 200400/200410/200420 ne sont pas reprises sous ces numéros |
| m10/zw-paie-schritt-stufe3-1204 (T14 ancien) / m10/a-t14-1204 (A3, WIP) | d2f917e5c6 / 02a8a7fef5 | NON intégrées (§6) |
| m10/zw-rejeu-global-2-1204 (G1-bis ancien) / m10/a-g1bis-1204 (A2) | f20ec4792b / 0a43c1f225 | NON intégrées (§6) |
| m10/zw-verteilung-1204 (T16 ancien) / m10/a-t16-verteilung-1204 (A4) | a611b3562d / 384bbef607 | NON intégrées (§6) |
| a-t8 (livré), a-t12, a-t17-eskalation, a-t6a (livrés ?), a-t3, a-t6b, a-t7, a-t15 (WIP) | — | NON intégrées (§6) |

## 4. Pour M3 (état de la tête intégration 5 au moment d'écrire — à compléter quand T14/T16/G1-bis entrent)
**Migrations, ordre de pose** (20261204300000 déjà en prod) : 20261204100050_netz_eskalation → 20261204200000_netz_geld_stufe1 → 20261204200010_netz_zwilling_verlauf_g2_t0 → 20261204200100_fuhrpark_tuev_60_server → 200110_fuhrpark_fuehrerschein_60_server → 200120_fuhrpark_adac_frist → 200130_material_miete_ende_server → 200140_material_bestand_niedrig_server → 200150_netz_d2_material → 200200_netz_antrag_art → 200210_netz_kette_start_d2 → 200220_netz_regel_server → 200230_netz_motor_t2 → 200400_netz_schritt_ende (T1, ticken sur le corps G2) → 201100_netz_cockpit_teil → 201110_netz_pause_fragt → 201900_netz_eskalation_deckel. Chaque inverse dans supabase/rollback/ (jamais d'office ; 55000 sous clé AN ; ordre inverse ; 200150 avant 200130/200140 ; 201900 avant 100050).
Corps redéfinis : netz_motor_ticken (prod 000400 → 100050 G2 → 200400 T1) ; netz_zwilling_verlauf (100000 → 100050 → 200000 → 200010 = G2 + ligne T0) ; netz_motor_stufe (000520 → 200000) ; netz_motor_ereignisse (001000 → 200230) ; netz_motor_fakt_da (000310 → 200230) ; tagesbericht_netz_ereignisse_fuhrpark (901500 → 200120) ; netz_motor_dossiers (001000 → 200400) ; tagesbericht_netz_lage (900100 → 200400) ; netz_eskalation_garde / _ketten (100050 → 201900).
**Edge** : `netz-vorschlaege` (T2 + T4b/T5 composés, LAUF_VERSION 2026-12-04.1) à redéployer APRÈS toutes les migrations 200100…200230 et AVANT d'allumer une clé T2 ou material:* (sous AUS, l'edge redéployée fait le passage d'hier).
**Clés (toutes AUS), ordre d'allumage conseillé, une à la fois, cmp paie avant/après :**
1. zwilling:eskalation_1204 (exige R zwilling:rejeu_reglage_1203 AN pour la carte) — G2 + plafond.
2. netz:geld_stufe1_1204 — SEULEMENT après décision de la propriétaire sur kunde (T0-bis, §6).
3. zwilling:was_waere_komplett_1204 (exige zwilling:was_waere_1203, déjà AN) ; zwilling:lernen_komplett_1204 (exige zwilling:lernen_1203 et zwilling:messung_1203, AN).
4. fuhrpark:tuev_60_server_1204 ; fuhrpark:fuehrerschein_60_server_1204 (exige fuhrpark:fz02_fristen_glocken AN avant) ; material:miete_ende_server_1204 (après l'edge).
5. netz:urlaub_storno_ende_1204, netz:kette_start_d2_1204 (après l'edge) ; netz:antrag_art_1204 et netz:regel_server_1204 : après décision M3/propriétaire sur la lecture du magasin des demandes (relecture A15 §4).
6. netz:schritt_ende_1204 (T1) ; netz:cockpit_alle_1204 (exige netz:leitstand_1201) ; netz:pause_fragt_1204 (après tagesbericht:netz, netz:cockpit_1202, zwilling:steuerung_1201, moteur).
7. zwilling:katalog_1204 : après l'export prod M3 + `--pruefen` vert.
NON allumables en l'état : fuhrpark:adac_frist_1204 (adac_bis non alimentée ; S100 resterait muet), material:bestand_niedrig_server_1204 (destinataire à trancher).

## 5. Bancs
Intégration 4 (tête 430d760858…e3e3ba83ac, un fichier à la fois sous verrou, --maxWorkers=1) :
- Lourds UTC : 33 fichiers verts (t45 ×6 + garde, echt-alles 38, echt-anwenden 21, geld-stufe1 17, motor 10/11/9, steuerung 7, t2-starter 19, katalog 7, schwelle-gleich 10, 1c-deno, perf 11, schutz-erweitert 14, gleichlauf 23, verlauf 5, vertretung 24, lernen-komplett-pglite 10 + unitaire 20 (lernSicht < 50 ms VERT sous verrou), reglage 9, reglage-schutz-5 8, signal-schwelle 15, qv 11, Chromium eskalation 2 / lernen-komplett 1 / was-waere-komplett 1, a1-stamm-konten-404 3) ; 1c-vorschlaege 7/8 → corrigé (e3e3ba83ac).
- Lourds Berlin : les mêmes, verts, + G2 : netz-eskalation-1204-pglite 14/14, verlauf-g2-t0 8/8, deckel 12/12 (⑤ < 1 s), eskalation-gleich 10/10 ; bestand 3 rouges sur la version c9c4658368 (retirée) → rejeu demandé.
- Build : 140 assets (MAX_ASSETS 140).
- Légers (198 fichiers) UTC : 2 973 verts ; Berlin : 3 544 verts ; seuls rouges classeur-ops (pglite « vrai Postgres », sans verrou) et was-waere-komplett-tempo (temps sous charge) → en file sous verrou.
- En file sur l'ancien verrou (non relancés, consigne M10) : G2 UTC un fichier à la fois, classeur-ops / tempo / audit-schirm-rendu Berlin + db-manifest, bestand UTC+Berlin, 1c UTC, deckel --seul (mesure du pire cas ≤ 700 ms). Journal : /dev/shm/a1/schwer.log.
- G2 pire cas : sous charge (UTC, verrou unique) passage AN plafond pire 2 165 ms contre AUS 2 085 ms (surcoût G2 ≈ 80 ms au lieu de ≈ 320 ms sans plafond : 2 849 ms) ; Berlin sous verrou : ⑤ vert (< 1 s). La mesure --seul calme est en file.
Intégration 5 :
- @8bfb5e27d5 : légers (30 fichiers : AUS de tous les lots du Cockpit, t11, cockpit-1202 ×3, qv2, schalter, audit-schirm-rendu 570, garde iOS, chunks) 828/828 UTC et Berlin ; t11-pglite 19/19 ×2 ; vertretung 24 ×2 ; qv2-pglite 2 ×2 ; Chromium cockpit 4 ×2, qv2 2 ×2, eskalation 2 ×2 ; build 140 ; t12-etat-cible 5/6 ×2 (ligne G2 → corrigé).
- @30055796b8 (après prod + G2 ETAT + T1) : en cours (/dev/shm/a1/i5c.log) : schritt-ende, t12, vertretung, motor ×3, gleichlauf, verlauf-g2-t0, eskalation-gleich, deckel, t2, 1c, geld-stufe1, schwelle-gleich, t11, eskalation — UTC et Berlin.

## 6. Reste à faire (plan, dans l'ordre) — pour moi ou mon successeur
1. Finir les bancs de 30055796b8 (§5) ; refaire les légers de wt5.
2. T1 greffe 20261204200430 (FUSION.md §3, arbitrage cond. 3) depuis m10/zw-schritt-ende-1204 2c68807f89 : netz_schritt_ende_katalog/_bedingung/_fertig, netz_schritt_erledigt ; netz_motor_fakt_da repartant du corps T2 200230 + lignes « -- lot T1 » ; bancs des deux versions.
3. T14 : base m10/zw-paie-schritt-stufe3-1204 d2f917e5c6 + greffes A3 ; T0-bis EN PLACE dans 20261204200000 (200310 retirée) ; 200010 après 200300 ou prolongée : le dernier corps de netz_zwilling_verlauf porte « -- lot T0 » ET « -- lot T14 », banc pglite sur la chaîne entière (cond. 4) ; aucun calcul de paie changé (cond. 5).
4. G1-bis : base a-g1bis 0a43c1f225 (Worker) ; vérifier que la greffe startTransition de f20ec4792b y est (son dernier commit le dit) ; banc ③ CPU ×4 vert sans relever 50 ms ; puis revert de e971f14f1b dans l'intégration.
5. T16 : base a-t16-verteilung 384bbef607 + vérifications FUSION §4.
6. Lots livrés restants : a-t8, a-t12, a-t17-eskalation, a-t6a (lire leurs rapports) ; WIP (t3, t6b, t7, t15) à prendre quand livrés.
7. Puis bancs complets UTC+Berlin, push, et même SHA sous m10/zw-integration-4-1204 si M3 le veut.

## 7. Questions
- M3/M10 : nom de la branche de pose : `m10/zw-integration-4-1204` (demande M3 11:00Z) ou `m10/a-integration-5-1204` (« une seule branche ») ?
- Propriétaire : destinataire du Mindestbestand serveur (porteur du jour de material_logistik ou dispo:material — ce dernier coûte > 1 s au volume) ; kunde ≤ 1 ou libéré (T0-bis) ; lecture du magasin des demandes par T2.
- T2 : les 3 assertions réécrites de netz-draht-qe-1202.test.js:187,191,192 ne peuvent pas être « rétablies » : l'edge a remplacé `qeSchalterLesen` (booléen) par `karteLesen` (la carte, une seule lecture pour T2 et T4+T5) ; les assertions jugent la même chose (lecture de read_from, seul « an » allume, toute erreur = tout AUS, lecture après la garde 401), même nombre, même force. Une 4e, 187, a été recomposée par A1 (t2, t45).
- G2 : la carte refuse exactement comme le serveur : `EskalationKetteTeil` n'affiche que `antwort.schutz` rendu par netz_eskalation_lesen (juge serveur, liste blanche) et le texte d'erreur du serveur (22023, plafond) ; le lot L propose par mots (plus prudent), sans pouvoir écrire.

## 8. Remarques d'environnement
- Disque / à 99 % (≈ 0,9 Go) : wt5 vit en /dev/shm (RAM). Le worktree integration-4 a docs/AUTOPILOT retiré par sparse-checkout (sauf VT2609/WELT-VOLL-DUMP.json, remis pour audit-schirm-rendu).
- Temporaires à supprimer à la fin : /dev/shm/a1 (sondes, extraits prod/t2/t45, logs, inverses d'origine, dist).

## 9. Mise à jour (≈16:30Z) — à lire avant §4–§6
**Tête intégration 5 : `m10/a-integration-5-1204` @42fb988bc3** (poussée) = 30055796b8 + ligne ETAT-CIBLE `netz:geld_stufe1_1204` (T0, absente de la branche T0 ; reprise à l'octet de a-t14 pour que la fusion T14 ne la double pas). t12-etat-cible : 293/294 → attendu 294/294 (à rejouer).
**Bancs de l'intégration 4 tombés depuis (un fichier à la fois, verrou) :**
- G2 UTC : netz-eskalation-1204-pglite 14/14, verlauf-g2-t0 8/8 (Berlin déjà 14/14, 8/8). bestand UTC 11/11 et Berlin 11/11 (version d'origine, après le retour cf921b0471). 1c-vorschlaege UTC 8/8. audit-schirm-rendu 570/570 UTC et Berlin. was-waere-komplett-tempo 2/2 UTC et Berlin. db-manifest vergleich : 0 écart.
- **ROUGE RÉEL d'intégration, non corrigé** : `classeur-ops.test.js` ⑥ (UTC et Berlin) — son monde (`weltAufbauen({ ohne: [...] })`) n'a pas `tagesbericht_netz_ereignisse_fuhrpark`, et 20261204200120 (T5a) lève 42883 « 20261129901500 doit être posée avant ». Correctif proposé (ajout d'une ligne à une liste de migrations d'un banc, autorisé) : ajouter `"20261204200120_fuhrpark_adac_frist.sql"` à la liste `ohne` de classeur-ops (l. 257), puis rejouer ; alternative : que 200120 saute la redéfinition (notice) quand la fonction manque — à trancher par M3 (garde voulue par T4+T5).
- **G2 pire cas (mesure `banc.sh --seul`, machine seule)** : Berlin : passage AUS 545 ms, AN plafond 13 Abläufe 518 ms, **AN pire cas sous plafond 709 ms**, AN sans plafond 974 ms ; UTC : AUS 676, plafond 13 651, **pire 908**, sans plafond 967. ⇒ le plafond (3) retire 260–270 ms au pire cas sans plafond ; **la cible ≤ 700 ms n'est PAS atteinte** (709 / 908 ms ; le surcoût vient du passage, pas de la lecture : lecture pire 137 ms). Borne < 1 s intacte. Le run Berlin --seul a 1 rouge sur 12 dont le détail n'a pas été capté (ligne d'assertion absente du journal) : à rejouer avec la sortie complète. Pistes : plafond 2, ou ne juger (netz_reglage_schutz) qu'une fois par Ablauf et par passage dans ⓕ.
**Minutes des numéros de migration (consigne M10)** : 20261204100050 (10:00), 200000 / 200010 (20:00), 200100…200150 (20:01) tombent sur des minutes %15 ∈ {0,1} — numéros pris dans les réserves données/confirmées par M3, NON renumérotés par A1 (à confirmer par M3). 200200–200230 (20:02), 200400 (20:04), 201100/201110 (20:11), 201900 (20:19), 200900 T7 (20:09) : bonnes. T17 201400 (20:14) → 20261204201320 (décision 16), non intégré.
**Livrés depuis, NON intégrés (par manque de temps dans cette session ; tout est sur origin)** : G1-bis a-g1bis @0a43c1f225 (fusionner PUIS reverter e971f14f1b ; NetzRegelTest.jsx = version G1-bis ; ③ en banc.sh --seul) · T8 a-t8 @ef4faf6f4a (merge-tree : conflits d'ajout ETAT-CIBLE.md + manifest seulement) · T7 a-t7 @d63dabb36c (porte l'ancien G1 via T9 : la fusion ne le réintroduit pas, le revert reste) · T12 a-t12 @fc01fd03f8 (décision 39 : serverKetten à fusionBauen sous T2 AN) · T17 a-t17-eskalation @78e0c249ff (renuméroter 201320 ; 3 lignes « -- lot T17 » sur ticken = corps T1 200400 et ausfuehren = corps T6b). En cours chez leurs agents : T14, T16, T3, T6a?, T6b, T15.
**Décisions M10 (DECISIONS-M10-1204.md) qui me reviennent, NON faites** : T1 greffe 200430 (« Erledigt » dans MeineAblaufSchritte + 21 conditions ; plus de relais après la dernière étape sous clé AN) ; kapazitaet branché dans mehr/ausfall/ereignisKomplett (AUS md5 inchangé) ; stufe_setzen refuse > 1 pour l'argent (22023) ; amendement l.355 NetzCockpit : FAIT (b9572774d2).
**Bancs de 30055796b8/42fb988bc3 en cours** : /dev/shm/a1/i5c.log (UTC : schritt-ende 15/15, vertretung 24, motor 10/11/9, gleichlauf 23, verlauf-g2-t0 8, eskalation-gleich 10, deckel 12, t2-starter 19 ; t12 5/6 avant la ligne T0 ; la suite et Berlin tombent dans le même journal).

## 10. Point final de cette session (≈16:30Z)
- **Tête `m10/a-integration-5-1204` @98020ad431** (poussée) = 42fb988bc3 + correctif banc classeur-ops (200120 dans « ohne » ; rouge prouvé, vert À CONFIRMER : run banc.sh en file) + **fusion de la prod b0470d0c47 (train16), sans conflit, aucune migration neuve**.
- **Intégré** : G2, T2, T4+T5, T9, T10, T0 (+200010), T13, plafond G2 201900, T11, T1 (A5, 200400), prod 3e526ed356 puis b0470d0c47, lignes ETAT-CIBLE G2 et T0. Ancien G1 retiré.
- **Vert (UTC+Berlin) sur l'intégration 4** : tous les lourds et légers du §5/§9 sauf classeur-ops (corrigé, à rejouer) ; **sur l'intégration 5** : légers 828/828 ×2, t11, vertretung, qv2, Chromium cockpit/qv2/eskalation, build 140 (@8bfb5e27d5) ; après T1 : UTC partiel vert (§9), Berlin en cours dans /dev/shm/a1/i5c.log (les fichiers lancés après 16:25:54 tournent sur la tête 98020ad431).
- **PAS VERT / PAS FAIT** : G2 pire cas ≤ 700 ms non atteint (709 / 908 ms, §9) ; t12-etat-cible à rejouer (attendu 294/294) ; à intégrer : G1-bis @0a43c1f225 (merge puis revert de e971f14f1b, ③ --seul), T8 @ef4faf6f4a, T7 @d63dabb36c, T12 @fc01fd03f8 (+ décision 39), T17 @78e0c249ff (renuméroté 201320 + 3 lignes « -- lot T17 » sur ticken T1 / ausfuehren T6b), T6a @6efe659f62 (+ décision 45 : gardiens TÜV/Führerschein sur netz_signal_regler_tage/_prio, lignes « -- lot T6a », sous zwilling:signal_regler_1204), puis T14/T16 quand livrés, greffe T1 200430 et décisions 1–2/14/28.
- **Ne pas demander la pose** de cette tête avant ces bancs : elle n'est pas « verte UTC+Berlin » au sens du brief.
- Worktree de l'intégration 5 : /dev/shm/a1/wt5 (RAM ; tout est poussé, le perdre ne perd rien). Journaux : /dev/shm/a1/*.log. À supprimer à la fin : /dev/shm/a1 (après `git worktree remove /dev/shm/a1/wt5`).

## 11. Décisions M10 pt 49–52 reçues (≈16:30Z) — état et passation
- Contenu de l'intégration 5 FIGÉ (G2, T2, T4+T5, T9, T10, T0+200010, T13, 201900, T11, T1). Nom de pose : `m10/a-integration-5-1204`. Aucun numéro renuméroté (Q19 à M3). Tête @98020ad431 (+ prod train16 fusionnée, + correctif du banc classeur-ops).
- Mindestbestand (décision 27) : code inchangé ; le banc t45-bestand-niedrig-server-pglite est vert 11/11 en UTC et en Berlin sous verrou (passage au volume < 1 s) ⇒ `material:bestand_niedrig_server_1204` ALLUMABLE (corrige §4/§9/§10).
- **G2 « juger une fois par Ablauf » : NON FAIT dans cette session (place épuisée).** Analyse pour le successeur : `netz_motor_ticken` lit déjà les chaînes une seule fois par passage (l. 632 de 200400 ; surcoût du passage ≈ une lecture) ; au pire cas, la lecture `netz_eskalation_ketten()` (corps 201900, l. 93–139) coûte ≈ 137 ms pour 14 appels du juge `netz_reglage_schutz(ablauf, nr)` (≈ 10 ms chacun, juge de 100040 lu, jamais modifié). Piste sans changement de comportement : un pré-test par Ablauf qui reproduit EXACTEMENT la partie « Ablauf » du juge (classe Ablauf ≠ « frei » explicite, ou mot protégé dans id/nom de l'Ablauf ou de sa fonction ⇒ toutes ses étapes non nulles, pas d'appel par étape) ; sinon appel par étape comme aujourd'hui. Banc d'égalité : `netz_eskalation_ketten()` avant/après md5 identique sur le monde du banc deckel + Abläufe frei/non frei/mots ; puis mesure `banc.sh --seul` UTC et Berlin avec sortie complète (le dernier run Berlin --seul avait 1 rouge non capté). Nouvelle migration dans ma plage (ex. 20261204201910), corps 201900 + lignes « -- lot A1 », inverse.
- Bancs en file (slots 2/3, très chargés) : /dev/shm/a1/i5c.log (passage UTC+Berlin de la tête, t12 compris : attendu 294/294) ; classeur-ops UTC (sortie : tâche bl6sw3k60). Rien d'autre n'est en cours.
- Envoi à M10 des « 5 lignes » : PAS encore (la tête n'est pas verte UTC+Berlin complète et G2 ≤ 700 ms manque).

## 12. A1b (M10-A1b, reprise de A1 ≈16:28Z) — état tenu au fil de l'eau
- Worktree : /home/user/wt/a1b-int5 (disque). wt5 (/dev/shm/a1/wt5) laissé intact à @98020ad431 pour i5c (en cours).
- **Rouge Berlin « non capté » du run --seul de A1 (deckel ⑤, 1/12) : EXPLIQUÉ, ce n'est pas le code.** seul.sh passait `NETZ_PERF_MESSUNG=/dev/shm/a1/messung-$tz.txt` ; en Berlin le chemin devient `messung-Europe/Berlin.txt` (dossier inexistant) → `appendFileSync` lève ENOENT APRÈS la mesure (les 4 comparaisons du ⑤ étaient vraies : 93,6 < 384,6 ; 136,5 < 384,6 ; 708,8 < 1000 ; 518 < 1000). Preuve : /dev/shm/a1/messung-UTC.txt existe, aucun messung-Europe/. Mes scripts utilisent `tr / _`.
- **Sonde (non commitée) du pire cas** (monde du banc deckel, 3 Abläufe « frei » aux étapes les plus nombreuses, 14 étapes) : les 14 verdicts du juge sont `null` (chaînes gardées) ; juge ×14 = 134 ms (≈ 9,6 ms/étape) ; dont netz_schutz_wortliste ≈ 1,5 ms/appel (4 appels par étape) ; classe (netz_schutz_klasse_von) 0,2 ms ; lecture entière 146 ms.
- **Décision 50 appliquée : 20261204201910_netz_eskalation_ablauf** (commit dd04a72699, branche latérale `m10/a1b-g2-ablauf-1204` tant que non prouvée) : netz_eskalation_ketten = corps 201900 à l'octet + 19 lignes « -- lot A1b » ; pré-test UNE fois par Ablauf = la partie « Ablauf » du juge : `netz_schutz_klasse_von(ablauf, null, null)` ≠ « frei » ⇒ retrait de vertretung / gf sans appeler le juge. Exact : le juge (100040) ne rend `null` que si v2 = « frei » (l. 119–121 : sinon v_frei = ohne_freigabe ou « neu »), et klasse_von ne rend « frei » pour une étape que si le réglage de l'Ablauf parent est « frei » ; même cache (même instruction, aucune écriture) ; fonction absente / erreur ⇒ juge par étape comme avant. Inverse : supabase/rollback/20261204201910_netz_eskalation_ablauf_inverse.sql (55000 sous la clé ; rend le corps 201900 ; à jouer AVANT l'inverse de 201900).
- **Limite, dite d'avance** : au pire cas du banc (Abläufe « frei »), le pré-test ne retire AUCUN appel (chaque étape garde son verdict propre : le texte de l'étape compte) — il ne gagne que quand un Ablauf compté n'est pas « frei » (paie, client, non classé). Mesure avant/après : §12 suite.
- Bancs ajustés : vertretung-pglite (+ 201910 dans la liste NACH, une ligne) ; deckel ① (corps posé sans les lignes « -- lot A1b » = corps 201900, même motif que « -- lot T1 » dans netz-eskalation-1204) ; manifest-abweichungen (+ 201910 : koerper:netz_eskalation_ketten()). Banc neuf : netz-eskalation-ablauf-1204-pglite (fichier ; égalité md5 avant/après sur 9 mondes ; appels du juge comptés ; temps notés ; inverse).
- **Banc neuf netz-eskalation-ablauf-1204-pglite : 16/16 UTC et 16/16 Berlin (--seul), 16/16 UTC (verrou)** — égalité md5 avant/après sur les 9 mondes ; appels du juge avant → après : pire_frei **14 → 14**, nicht_klassiert 9 → 4, mischung 8 → 3. (Premier run UTC : 1 rouge DU BANC — verlauf lu sans compte Leitung → « Keine Berechtigung » ; corrigé cebac638c9 : lu en « chefin » comme dans le banc du plafond.)
- **Mesure `banc.sh --seul` sur cebac638c9 (201910 posée), sortie complète /home/user/wt/a1b-out/seul-*.log, journal /home/user/wt/a1b-seul.log** (17:08–17:10Z ; charge 4,6 → 2,0 au départ, le verrou ne retient pas les processus hors banc.sh) :
  - deckel ⑤ UTC 12/12 : AUS 507,6 · AN plafond 13 : 514,4 · **AN pire 691,8 ms** · sans plafond 802,4 · lecture pire 108,3.
  - deckel ⑤ Berlin 12/12 : AUS 592,0 · AN plafond 13 : 526,2 · **AN pire 713,8 ms** · sans plafond 923 · lecture pire 132,8.
  - ablauf ④ (appel seul, même rejeu des deux côtés) : lecture pire_frei 117,9 → 112,9 (UTC) / 134,3 → 130,5 (Berlin) ; lecture mischung 36,9 → 27,7 / 42,8 → 31,9 ; lecture nicht_klassiert 96,4 → 47,7 / 78,7 → 47,7 ; passage pire_frei 716,6 → 596,8 / 681,3 → 706,6 ; passage mischung 572,3 → 558,4 / 451,1 → 553,5 (les passages varient de ± 100 ms d'une répétition à l'autre : bruit).
- **VERDICT G2 ≤ 700 ms : NON ATTEINT de façon sûre.** UTC 691,8 (sous 700), Berlin 713,8 (au-dessus). Le pré-test de la décision 50 est exact et retire la moitié des lectures quand un Ablauf compté n'est pas « frei », mais au pire cas du banc (3 Abläufe « frei ») il ne retire AUCUN appel (14 → 14) : chaque étape a son verdict propre (le texte et la classe de l'étape comptent), un verdict par Ablauf changerait le comportement. Le surcoût G2 au pire cas = AN pire − AUS ≈ 120–185 ms ; l'AUS seul vaut 510–590 ms : la cible ≤ 700 laisse ≈ 110–190 ms à G2, au niveau du bruit. Borne < 1 s du lot : tenue (marge ≈ 290 ms).
- Pistes (non faites, hors décision 50, à trancher par M10/M3) : (a) le coût est dans le juge : netz_schutz_wortliste ≈ 1,5 ms/appel, 4 appels/étape (le juge fait passer > 32 motifs regex distincts, plus que le cache de regex de Postgres) — rendre le juge moins cher = redéfinir des fonctions d'autres lots (M14 100040 / M9 000480), avec banc d'égalité ; (b) plafond 2 (refusé par la décision 50) ; (c) accepter la mesure (< 1 s tenue, ≤ 700 au bruit près).
- db-manifest vergleich sur cebac638c9 (201910 comprise) : **0 écart** (2711 acceptés).
- classeur-ops sur @98020ad431 : relancé par A1b (2e fois ; la 1re relance a été arrêtée à 30 min sans place) — résultat : voir suite.
- **Préexistant, signalé et non masqué (info M10)** : audit-schirm-rendu ⑨ est ROUGE dès la base 98020ad431, à cause de projekte/TrackerRegister (prod train16, M11 — fichiers de présentation que M10 ne touche pas sans arbitrage M3) ; question M3 n° 26. (A1 avait 570/570 sur l'intégration 4, AVANT la fusion de train16.)
- Bancs : une place de banc demande ≈ 45 min (≈ 28 demandeurs sur 2 places) ; les fichiers touchés par 201910 tournent donc en UN appel banc.sh par fuseau (9 fichiers en série, --maxWorkers=1), sorties /home/user/wt/a1b-out/groupe-*.log, journal /home/user/wt/a1b-touche.log.
- Porte visuelle V5 (m10/a-visuel-5-1204, présentation de 7 .jsx + banc src/__tests__/m10-visuel-5/) : à fusionner quand V5 la dit finie (décisions 65–66 en cours chez V5).
- **Bancs touchés par 201910 sur cebac638c9, un appel banc.sh par fuseau (9 fichiers : ablauf, deckel, vertretung, eskalation-gleich, verlauf-g2-t0, t12-etat-cible, motor-2, motor-3, netz-eskalation-1204) : UTC 9/9 fichiers, 110/110 ; Berlin 9/9, 110/110** (t12-etat-cible compris ⇒ 294/294 sur cette tête). Sorties : /home/user/wt/a1b-out/groupe-*.log.
- **Branche de pose avancée (fast-forward, sans force) : `m10/a-integration-5-1204` @cebac638c9** (= 98020ad431 + 201910 + banc). La branche latérale m10/a1b-g2-ablauf-1204 porte le même SHA (rien d'autre).
