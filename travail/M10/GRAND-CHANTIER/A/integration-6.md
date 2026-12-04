# A16 — intégration 6 (M10-A16) — rapport tenu au fil de l'eau

**Branche : `m10/a-integration-6-1204`**, créée sur `origin/m10/a-integration-5-1204` @98020ad431 (contient la prod b0470d0c47, train16). Worktree /home/user/wt/integration-6 (node_modules = lien vers /home/user/josan-app/node_modules). Rien posé, rien lu en staging/prod.
Commits auteur `M10-A16 <m10@bus>`, sans attribution. Merge seulement (jamais rebase, jamais force-push).

## 1. Lots intégrés (ordre de pose de la branche)
| # | lot | source @SHA | commit(s) d'intégration | état |
|---|---|---|---|---|
| 1 | G1-bis | m10/a-g1bis-1204 @0a43c1f225 | 1f6f4c97e4 (merge) · f6baed4133 (revert du revert e971f14f1b) · e0d4ecf7b5 (décision 44 : greffe f20ec4792b dans reglerSimulation*.js) | légers verts ; lourds en file |
| 2 | T7 | m10/a-t7-1204 @d63dabb36c | 403fc5483b (merge) · 6df0ed3893 (décision 14) | légers verts ; lourds en file |
| 3 | T12 | m10/a-t12-1204 @fc01fd03f8 | 9f… (merge) · 204a943aa7 (décision 39) | légers + 66 voisins verts ; Chromium en file |
| 4 | T17 | m10/a-t17-eskalation-1204 @ac8fac9fa1 (tête actuelle, WIP porte visuelle) | merge · c0debada36 (201950 : 3 lignes moteur + ligne ketten) | lourds en file |
| 5 | T6a | m10/a-t6a-1204 @6efe659f62 | 7c5146f00e (merge) · eb4280060e (décision 45 : 201960) | légers verts ; lourds en file |
| 6 | T8 | m10/a-t8-1204 @2b76899da4 (tête actuelle, WIP A9) | c5db765989 (merge) | légers verts ; lourds en file |
| 6b | T8 (nouvelle tête) | m10/a-t8-1204 @4f459b83b2 (WIP porte visuelle) | bf19725550 (merge, sans conflit) | **schritt-steuerung-1204-aus ROUGE 1/3 — rouge AUSSI sur la tête de T8 seule** (contre-épreuve AN : la carte repliée a changé, WIP d'A9) → à refusionner quand A9 livre |
| 8 | T15 (demande M10) | m10/a-t15-1204 @59dd2d6297 | e2948ab7c8 (merge ; 201300, objets neufs) | **accroches S103 NON posées** (clé AUS) |
| 7a | décision 28 | — | a1965aefd3 (201970) | lourds en file |
| 7b | décisions 1–2 (greffe T1 200430) | m10/zw-schritt-ende-1204 @2c68807f89 | **NON FAITE** (§7) | — |

## 2. Conflits et choix
### Lot 1 — G1-bis
- Merge : 5 modify/delete (fichiers G1 retirés par e971f14f1b, modifiés par G1-bis) → version G1-bis. NetzRegelTest.jsx : fusion à trois voies depuis la prod (dd3dbcf245) : résultat = version G1-bis + exactement les lignes « lot G2 » (2 imports, `ketteTeil`, montage `EskalationKetteTeil`) — vérifié par diff contre G1-bis.
- Revert du revert e971f14f1b : 6 add/add / contenu → version déjà fusionnée gardée. Rend les fichiers G1 que G1-bis garde tels quels (_rejeu-global-daten, bancs aus/gleich/carte, scène navigateur), `rejoueZerlegt`, `reglageKalender`. Vérifié : tous les fichiers G1 = origin/m10/a-g1bis-1204 à l'octet, sauf reglerSimulationSchnell.js / rejeuReglage.js / NetzRegelTest.jsx dont les seuls écarts sont des lignes « lot G2 » / « lot T0 ».
- Décision 44 : diff f20ec4792b^1..f20ec4792b limité à reglerSimulation.js et reglerSimulationSchnell.js appliqué tel quel (`git apply --3way`, propre). historie/summieren/beobachtungen en générateurs déroulés d'un tenant, vorbereitenFeinSchritte, marque `fein` prise par rejoueZerlegt seul.

## 3. Migrations (ordre de pose) et inverses
Héritées de l'intégration 5 (inchangées) : 20261204100050 → 200000 → 200010 → 200100 → 200110 → 200120 → 200130 → 200140 → 200150 → 200200 → 200210 → 200220 → 200230 → 200400 → 201100 → 201110 → 201900.
Ajoutées par l'intégration 6, ordre de pose (numéro) : 20261204200700 (T6a) · 200900 (T7) · 201000 (T8) · 201320 (T17, renuméroté décision 16, à confirmer M3) · **201950** netz_verantwortung_motor (A16, lignes T17 du moteur) · **201960** fuhrpark_signal_regler_waechter (A16, décision 45).
Ordre complet de la branche : 100050 → 200000 → 200010 → 200100 → 200110 → 200120 → 200130 → 200140 → 200150 → 200200 → 200210 → 200220 → 200230 → 200400 → 200700 → 200900 → 201000 → 201100 → 201110 → 201320 → 201900 → 201950 → 201960 → 201970.
**201970** netz_geld_stufe_setzen (A16, décision 28) : netz_motor_stufe_setzen = corps 20261202000520 + 1 ligne ; inverse avant 200000⁻¹.
Inverses (supabase/rollback/, jamais d'office, ordre inverse) : 201960⁻¹ (avant 200700⁻¹ et 200100⁻¹/200110⁻¹) · 201950⁻¹ (avant 201320⁻¹, qui l'exige ; rend ketten = corps 201900) · puis ceux de l'intégration 5.
Numéros neufs : 201950 / 201960 = minute 19 (%15 = 4), plage de l'intégrateur 201900–201990 ; 201910 est pris par A1b (G2 « juger une fois par Ablauf », m10/a1b-g2-ablauf-1204) → **quand 201910 entre (via l'intégration 5), 201950 doit être RÉGÉNÉRÉ sur le corps de ketten de 201910** (générateur prêt : scratchpad gen/t17motor.py, 4e argument).

## 4. Corps redéfinis (dernier corps en vigueur → nouveau)
- netz_motor_ticken : 200400 (T1) → **201950** (+2 lignes « -- lot T17 », ⓕ après l'appel netz_motor_empfaenger, ⓖ avant v_einheit).
- netz_motor_ausfuehren : 20261202000400 → **201950** (+1 ligne « -- lot T17 »).
- netz_eskalation_ketten : 100050 → 201320 (T17, +1 ligne) → 201900 (plafond G2, repart de 100050 : la ligne T17 disparaissait) → **201950** (= 201900 + la ligne T17).
- _fz_tuev_soll (20261130020000), _fz_tuev60_soll (200100), _fz_fs_soll (20261130160100), _fz_fs60_soll (200110) → **201960** (+ lignes « -- lot T6a »).
- Client : NetzCockpit.jsx (décision 14, 7 lignes marquées), katalogFusion.js (décision 39, 6 lignes), reglerSimulation*.js (décision 44, diff f20ec4792b), NetzRegelTest.jsx (G1-bis + lignes G2), signalRegler.js (texte wirkung, décision 45).
Chaque corps neuf est vérifié par banc : corps sans les lignes marquées = corps d'avant à l'octet (a16-verantwortung-motor, a16-signal-regler-waechter).

## 5. Clés (toutes AUS, aucune allumée)
G1-bis `zwilling:rejeu_global_1204` (client) · T7 `zwilling:funktion_regler_1204` · T12 `zwilling:kette_fusion_1204` (client) · T17 `zwilling:eskalation_verantwortung_1204` · T6a `zwilling:signal_regler_1204` (lit aussi les gardiens, décision 45) · T8 `zwilling:schritt_steuerung_1204`. Décision 14 : sous T7 ET T9 komplett. Décision 39 : lue sous T12, effet sous `netz:kette_start_d2_1204`.

## 6. Bancs (UTC / Berlin)
Méthode : chaque lot a son instantané (worktree détaché /home/user/wt/i6-l1 … i6-l6 au SHA du lot) pour que les bancs lourds en file
jugent CE lot pendant que la branche avance ; légers lancés sur la branche avant le lot suivant. Journaux :
/tmp/claude-0/s/978880248723/scratchpad/i6/logs/<lot>-<UTC|Berlin>.log (runner : scratchpad i6/run.sh = banc.sh, --maxWorkers=1).
- Lot 1 (e0d4ecf7b5) légers : 11 fichiers G1/R/tempo + netz-regler-simulation : 91/91 UTC, 91/91 Berlin.
- Lot 2 (6df0ed3893) légers : 14 fichiers (T7 ×3, banc décision 14, was-waere ×4, cockpit-1202, schnell, rejeu-global-aus) 193/193 UTC et Berlin ; T11 aus/carte + k4-chunk + r35 + schalter 105/105 ×2.
- Lot 3 (204a943aa7) : banc décision 39 + T12 ×3 : 60/60 UTC et Berlin ; 66 voisins (src/lib/zwilling hors pglite/navigateur + tagesbericht netz-cockpit*, netz-steuerung*, netz-vorschlaege*, schalter, schnell*, zwilling-*) : 912 passés, 2 sautés, UTC ET Berlin.
- Lot 5 (eb4280060e) légers : T6a pur/carte/aus + lot S : 41/41 ×2.
- Lot 6 (c5db765989) légers : T8 ×2 + netz-steuerung* : 37/37 ×2.
- EN FILE (verrou saturé : --seul d'autres agents) : l1-lourd (tempo-gleich, gleichlauf-1201, was-waere-tempo, anciens-39 ×3), l1-seul (③ G1 CPU×4 et R browser, --seul), l2-lourd (funktion-last, vertretung, t12-etat-cible, audit-schirm-rendu) + Chromium T7, l3-chromium T12, l4-manifest (db-manifest vergleich : entrée 201950 à ajouter selon sa sortie), l4-a/b/c (a16-verantwortung-motor, T17 ×2, vertretung, motor-1/2/3, schritt-ende, gleichlauf, eskalation, deckel, eskalation-gleich, steuerung-4, perf, echt-alles), l5-a (a16-signal-regler-waechter, netz-signal-regler ⑦, t45 tuev60/fs60, tuev-server-tick, l6-protokoll, a1-t45-inverse-garde), l6-a (a16-geld-stufe-setzen, schritt-steuerung-pglite, vertretung, motor-2, geld-stufe1, steuerung-1201) + Chromium T8.

### Résultats lourds tombés (≈17:30Z)
- l2 (6df0ed3893) : funktion-last + vertretung + t12-etat-cible + audit : 615/616 UTC et 615/616 Berlin — **rouge audit-schirm-rendu ⑨**
  (« un écran s'est éteint » : 184 écrans vides contre 183 déclarés ; un composant d'un lot peint vide hors ligne). Rejeu filtré lancé
  (tâche b6cwnoprr, worktree i6-l2) pour nommer l'écran ; correctif attendu : une entrée VIDE_PAR_DESSEIN avec sa raison (ajout de
  liste) — NON FAIT. Chromium T7 1/1 UTC.
- l3 Chromium T12 : 2/2 UTC et Berlin.
- l4-a UTC (c0debada36) : a16-verantwortung-motor et vertretung VERTS ; netz-verantwortung ① ③ et zwilling-verantwortung-gleich ① ②
  ROUGES (201900 retire la ligne T17 de ketten dans leur monde) → corrigé 6bb75dcde0 (monde sans 201900 ni 201950), rejeu l4b en file.
- l5-a UTC (eb4280060e) : 57/60 — gleichlauf ⑦ T6a (effet voulu de la décision 45 : réglage lu sous AN) et helper de mon banc →
  corrigés 07ec6082c4, rejeu l5b en file. Mon banc ② (AUS = hier, j−2…j+200) et ③ (AN = jumeau) VERTS.
- l6-a UTC (a1965aefd3) : 74/76 — banc décision 28 (attente fausse : sans décision echt_alles écrite, hier refuse déjà) → corrigé
  0abd56de84 (AUS comparé à hier), rejeu l6b en file sur /home/user/wt/integration-6 ; **netz-steuerung-1201 ① rouge préexistant**
  (3 lignes de 20261202000520 non filtrées — rouge aussi sans 201970 ; la ligne 201970 s'y ajoute) : à traiter par le propriétaire du banc.
- En file encore : l1 (tempo-gleich, gleichlauf-1201, ③ G1 --seul), l4-manifest, l4-b/c, l5-a Berlin, l6 Berlin + Chromium T8.
- **Disque** : à 97 % pendant la session (7 instantanés × 2,7 Go) ; i6-l3 retiré ; à retirer dès leurs bancs finis : i6-l1, i6-l2,
  i6-l4, i6-l4b, i6-l5, i6-l5b, i6-l6 (`git worktree remove --force`).

## 7. Reste à faire / questions
### T15 (demande M10 du 04.12) — accroches S103 NON posées
Fusionné (e2948ab7c8). À faire : poser les accroches de docs/schalter/fuhrpark-fuehrerschein-d2-1204.md (edge
supabase/functions/netz-vorschlaege/index.ts l.64–71, src/modules/tagesbericht/netzVerbindungen.js l.131 et 190,
netzVorschlaege.js l.514–521) après vérification que l'id S103 et le groupe « fuehrerschein » sont libres ; décision 60 (un seul
dossier par permis : S54 et S103 se rattachent au même) ; bancs du lot + netz-draht-qe-1202 / t45-client-aus-an (empreintes edge).
**L'edge netz-vorschlaege est à redéployer à la pose** (après les migrations, avant d'allumer fuhrpark:fuehrerschein_d2_1204).
### Décisions 1–2 : greffe T1 en 20261204200430 — NON FAITE (place de contexte ; plan exact pour le successeur)
Source m10/zw-schritt-ende-1204 @2c68807f89 : son 200400 crée netz_schritt_ende_an / _bedingung / _fertig / _fertig_da / _katalog /
_ketten / _lesen et netz_schritt_erledigt ; son 200410 redéfinit netz_motor_fakt_da (31 lignes « -- lot T1 » avec ticken) ;
jumeaux (reglerSimulation.js +27, Schnell +15) sous la marque schritt_ende_1204 ; clé client zwilling:schritt_ende_1204.
**Collisions de noms avec A5 (200400 de la branche) : netz_schritt_ende_an et netz_schritt_ende_ketten existent déjà** (sens à
comparer) → 200430 doit réutiliser ceux d'A5 si identiques en effet, sinon renommer les siens. Contenu de 200430 :
(1) fonctions neuves _katalog (21 conditions = KATALOG de katalog.js, banc d'égalité client/serveur), _bedingung, _fertig(_da),
_lesen, netz_schritt_erledigt (porteur ou Leitung, ligne de journal erledigt:vorgang:…, puis netz_motor_ausfuehren ; 55000/42501) ;
(2) netz_motor_fakt_da = corps 200230 (T2) à l'octet + lignes « -- lot T1 » (reprises de l'ancien 200410) ;
(3) décision 2 : plus de relais après la dernière étape sous netz:schritt_ende_1204 AN → la ligne va dans le DERNIER corps de
netz_motor_ticken (aujourd'hui 201950) — soit 200430 redéfinit ticken (corps 200400 + lignes) et **201950 est régénéré** sur le
corps de 200430 (gen/t17motor.py, 2e argument), soit la ligne va dans une migration après 201950 ; jumeaux : même règle.
(4) client : bouton « Erledigt » dans MeineAblaufSchritte.jsx (étapes ouvertes du porteur), sous la clé, 1 appel rpc
netz_schritt_erledigt, refus en mots ; porte visuelle (PORTE-VISUELLE-1204) ; (5) bancs des deux versions (A5 netz-schritt-ende 15,
ancien netz-schritt-ende + zwilling-schritt-ende-gleich + schalter) ; listes vertretung / netz-motor-2/3 ; manifeste.
### Autres
- 201950 à régénérer quand 201910 (A1b) entre par l'intégration 5 (ketten = corps 201910 + ligne T17) ; le banc a16-verantwortung-motor
  lit alors 201910 au lieu de 201900 (VORHER.netz_eskalation_ketten) ; deckel ① lit déjà « 201950 si présent ».
- Manifeste (db-manifest vergleich) : entrées ausstehend 201950 / 201960 / 201970 à écrire selon la sortie du run l4-manifest
  (en file) — PAS ENCORE FAIT.
- T17 : tête prise = ac8fac9fa1 (WIP porte visuelle d'A13, Chromium « pas encore lancé ») ; T8 : 4f459b83b2 (WIP, son banc aus
  rouge chez lui aussi). Refusionner leurs têtes finales.
- Lots à venir (non livrés) : T14, T16, T3, T15, T6b ; T7-bis, T12-bis, T6a-bis, T1-bis selon les décisions.
- Questions à M3 : numéros 201950 / 201960 / 201970 (plage de l'intégrateur) ; 201320 (décision 16) ; décision 45 : texte du palier
  60 (« weniger als 2 Monaten ») inchangé même si le 1er seuil réglé dépasse 60 jours (bornes T6a 1–180) — proposer une borne 60
  pour le 1er seuil ou un texte neutre ; le navigateur (FuhrparkWaechter) garde le standard (même clé de cloche : la première posée vaut).
