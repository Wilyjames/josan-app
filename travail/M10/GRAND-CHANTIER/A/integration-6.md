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
  (« un écran s'est éteint » : 184 écrans vides contre 183 déclarés ; un composant d'un lot peint vide hors ligne). Rejeu filtré (tâche b6cwnoprr, worktree i6-l2) fini mais mon filtre grep n'a rien capté :
  relancer `-t "⑨"` SANS filtre pour lire le diff et nommer l'écran ; correctif attendu : une entrée VIDE_PAR_DESSEIN avec sa raison (ajout de
  liste) — NON FAIT. Chromium T7 1/1 UTC.
- l3 Chromium T12 : 2/2 UTC et Berlin.
- l4-a UTC (c0debada36) : a16-verantwortung-motor et vertretung VERTS ; netz-verantwortung ① ③ et zwilling-verantwortung-gleich ① ②
  ROUGES (201900 retire la ligne T17 de ketten dans leur monde) → corrigé 6bb75dcde0 (monde sans 201900 ni 201950), rejeu l4b en file.
- l5-a UTC (eb4280060e) : 57/60 — gleichlauf ⑦ T6a (effet voulu de la décision 45 : réglage lu sous AN) et helper de mon banc →
  corrigés 07ec6082c4, rejeu l5b en file. Mon banc ② (AUS = hier, j−2…j+200) et ③ (AN = jumeau) VERTS.
- l6-a UTC (a1965aefd3) : 74/76 — banc décision 28 (attente fausse : sans décision echt_alles écrite, hier refuse déjà) → corrigé
  0abd56de84 (AUS comparé à hier), rejeu l6b en file sur /home/user/wt/integration-6 ; **netz-steuerung-1201 ① rouge préexistant**
  (3 lignes de 20261202000520 non filtrées — rouge aussi sans 201970 ; la ligne 201970 s'y ajoute) : à traiter par le propriétaire du banc.
- l1-lourd UTC (e0d4ecf7b5) : 61/61 VERT (tempo-gleich, gleichlauf-1201, was-waere-tempo, anciens-39 ×3). l4b et l6b : premier lancement mort (worktree recréé sous le job / « No test files ») → relancés 17:46Z.
- En file encore : l1 (Berlin ; tempo-gleich, gleichlauf-1201, ③ G1 --seul), l4-manifest, l4-b/c, l5-a Berlin, l6 Berlin + Chromium T8.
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

---
# A16b (M10-A16b) — reprise d'A16, 04.12 dès 17:34Z — rapport tenu au fil de l'eau
Branche `m10/a-integration-6-1204`, reprise @0abd56de84, worktree /home/user/wt/integration-6. Commits auteur `M10-A16b <m10@bus>`.
Journaux A16b : /tmp/claude-0/s/978880248723/scratchpad/a16b/logs/ (runner a16b/r.sh : banc.sh, HEAD lu À L'ENTRÉE sous verrou).

## B1. Commits A16b (dans l'ordre)
| SHA | objet |
|---|---|
| f0d22e9ae1 | audit-schirm-rendu ⑨ : `projekte/TrackerRegister` déclaré vide par dessein — ligne reprise À L'OCTET de c37bf14071 (M11, origin/m11/projekt-format3-1204). Rouge de la PROD b0470d0c47 (TrackerRegister.jsx l.42 `if (!zeilen.length) return null`, train16), présent sur la base intégration 5 ; aucun lot de l'intégration 6 en cause. |
| 49517fc0d4 | netz-steuerung-1201 ① : **PAS préexistant** (contrairement à la note d'A16). Preuve statique (même logique que le banc, script scratchpad a16b/st.mjs) : base 98020ad431 et prod b0470d0c47 → setter = corps 000520 à l'octet, ramené par `ohne39` au corps 003400 → 1 ligne en plus = la ligne attendue (vert) ; HEAD → dernier corps 201970, `ohne39` ne le reconnaît pas → 4 lignes (rouge). Correctif : le corps de 201970 ajouté à la liste `ohne39` (comme M9 pour 000510/000520), jugé par a16-geld-stufe-setzen. Aucune assertion retirée. |
| 936c80a63b | manifeste : `ausstehend` 201950 (koerper ketten / ausfuehren / ticken), 201960 (koerper des 4 `_fz_*_soll`), 201970 (koerper netz_motor_stufe_setzen). |
| 39e13db8fe | accroches S103 (T15, décision 61) : edge netz-vorschlaege (import drahtT15, `t15 = t15Schalter(karte)` sur la MÊME carte, `t15Gruppen(…)`, groupe fuehrerschein dans la boucle, `drahtKatalogT15(drahtKatalog(qeAn, t2, t45), t15)`) ; netzVerbindungen.js (catalogue par défaut + « neu ») ; netzVorschlaege.js (`netzT15Schalter`, texte du jour du permis sous clé, lien S103 sous clé). Id S103 et groupe « fuehrerschein » vérifiés libres sur toutes les branches origin/m10/*. Banc neuf src/__tests__/m10-t15/a16b-t15-accroches.test.js 6/6 UTC et Berlin ; 13 voisins (t15-draht, netz-draht-qe, p4, p6, netz-lauf, t2-starter, t45-client-aus-an, t45-schirm-rendu, verbindungen ×2, vorschlaege ×2, 1c-deno) 151 passés + 2 sautés (deno absent) UTC. netz-draht-qe ④ : l'expression régulière suit l'appel enveloppé (même exigence, « hier » noté). Fiche T15 mise à jour. |
| c14f129629 | décision 62 : 201960 + 2 lignes « -- lot T6a (décision M10 62) » (tuev60 : o_text ; fs60 : v_wann) : sous AN et 1er seuil ≠ 60 → « in weniger als N Tagen » ; seuil 60 et AUS → texte d'hier à l'octet (le banc ③ « seuils standard sous AN = cloches d'hier à l'octet » reste vrai). Banc a16-signal-regler-waechter ③ : + assertions du texte. Les textes des paliers 30 (« 1 Monat ») et 7 (« 1 Woche ») ne suivent PAS le réglage (non décidé) → question M10. |

## B2. Décision 63 (gardien du navigateur sur les mêmes seuils) — ESSAYÉE PUIS RETIRÉE, NON POSÉE
Essai complet (non commité ; diff gardé : scratchpad a16b/d63/essai.diff + fichiers) : fonction serveur neuve
`netz_signal_regler_waechter_tage()` (201980, authenticated : null clé AUS, sinon les deux listes de netz_signal_regler_tage),
`src/modules/fuhrpark/reglerSeuils.js` (validation 3 entiers 1–180 décroissants, lecture rpc seulement clé AN), paramètre
`seuils` dans tuevMeldungStufen / tuevGlockeStufen / fuehrerscheinStufe / fuehrerscheinMeldungen (null = 60/30/7 d'hier),
lecture dans FuhrparkWaechter et passage à FuehrerscheinWaechter. Résultat : 1087/1091 verts, mais **4 gardes de forme**
rougissent, et je ne les affaiblis pas : k3-fuhrpark-mittel-09 (« Zeilen unverändert » : FuhrparkWaechter.jsx = 107 lignes),
ba05-tagestakt et vorrat-ruhe ④ (tableau de dépendances littéral `}, [fp.fahrzeuge, fp.protokolle, fp.geladen, tag]);`),
fz02-fristen-glocken (montage littéral `return <FuehrerscheinWaechter fp={fp} />;`). Le câblage exige donc soit l'accord des
propriétaires de ces gardes (faire évoluer la forme), soit un câblage sans toucher FuhrparkWaechter.jsx (ex. lecture des seuils
par une source déjà dans ses dépendances). → **lot « T6a-bis » à ouvrir** (décision M10 attendue sur la voie). Rien posé.
Reste aussi hors décision : priorité réglée (le navigateur garde kritisch/hoch/normal par libellé) ; textes des paliers 30 / 7.

## B3. Décisions 1–2 (greffe T1 en 20261204200430) — NON FAITE (taille d'un lot ; contexte)
Constats précis pour le successeur (lus sur m10/zw-schritt-ende-1204 @2c68807f89 et la branche) :
- `netz_schritt_ende_an()` : corps IDENTIQUE à l'octet chez A5 (200400 de la branche) et dans l'ancien conteneur → 200430 NE la
  redéfinit pas, il réutilise celle d'A5.
- `netz_schritt_ende_ketten` : A5 = `(p_ketten jsonb)` (les « lauf » des Abläufe du Netz, forme dossier) ; ancien conteneur = `()`
  (state:ketten réduit aux chaînes du catalogue) → MÊME NOM, AUTRE FONCTION : à RENOMMER dans 200430 (ex.
  `netz_schritt_ende_ketten_stand()`) et dans les lignes T1 qui l'appellent.
- Fonctions neuves à reprendre (ancien 200400) : `_katalog` (21 conditions, banc d'égalité avec KATALOG de katalog.js),
  `_bedingung`, `_fertig`, `_fertig_da`, `_lesen`, `netz_schritt_erledigt`.
- Ancien 200410 : 31 lignes « -- lot T1 » sur ticken (corps 100050) et fakt_da (corps 200230). Décision 1 : le « melden » qui
  ferme l'étape est DÉJÀ chez A5 → NE PAS reprendre la puce ⓒ « melden reçu » de l'ancien 200410 ; reprendre : condition du
  CATALOGUE pour une étape herkunft motor sans réglage, Glocken des conditions dans la lecture unique, `ende:`/`bedingung:` dans
  fakt_da. Le dernier corps de ticken est 201950 (= A5 200400 + lignes T17) : soit 200430 redéfinit ticken (corps 200400 A5 + T1)
  et 201950 est RÉGÉNÉRÉ dessus (gen/t17motor.py, 2e argument), soit une migration après 201950 (numéro neuf, %15 ∉ {0,1,14}).
- Ancien 200420 (lage) : redéfinit `tagesbericht_netz_lage(p_bis)`, que A5 200400 redéfinit aussi → partir du corps A5.
- Décision 2 (plus de relais après la dernière étape, clé netz:schritt_ende_1204 AN) : une ligne dans le DERNIER corps de ticken
  (ou de netz_motor_aktion_anlegen selon l'endroit du relais) + jumeaux reglerSimulation*.js (marque schritt_ende_1204).
- Client : bouton « Erledigt » dans MeineAblaufSchritte.jsx (clé zwilling:schritt_ende_1204 / netz:schritt_ende_1204), PORTE
  VISUELLE exigée (captures Chromium 390/1280 clair/sombre, clé AN).

## B4. T16 (demande M10, 04.12 ~17:50Z) et décision 71
| SHA | objet |
|---|---|
| a0cd06fa8d | merge de m10/a-t16-verteilung-1204 @d3f78dd6e8 (version A4 ; l'ancienne zw-verteilung jamais prise). 5 conflits, tous d'union : ETAT-CIBLE.json/.md (+ netz:verteilung_1204), manifeste (+ 200500), NetzCockpit.jsx (import + montage VerteilungKarte après ceux de T7/T11/T12/T17), vertretung-pglite NACH (union triée : + 200500 ; 20261204300000 UNE fois, condition 7). Légers : 13 fichiers (cockpit-1202 ×4, verteilung aus/AN, T7/T11/T12/T17/T8 voisins, was-waere-komplett) 118/118 UTC et Berlin. |
| 325d31e43b | décision 71 : **20261204201980** netz_verteilung_paie_vorsicht (+ inverse) : `netz_verteilung_zustand` = corps de 200500 À L'OCTET + 1 ligne « -- décision M10 71 » : une des 3 étapes (fahrzeug_schaden#2, material_verlust#2, #5) qui serait « anwendbar » devient « gesperrt / lohn » (texte et refus 22023 d'Übernehmen existants). Banc neuf src/modules/tagesbericht/__tests__/a16b-verteilung-paie-vorsicht-1204-pglite.test.js (corps à l'octet + 1 ligne ; 3 gesperrt, 15 autres = sans la prudence ; Übernehmen 22023 sans écriture ; AUS 55000 ; inverse). Banc du lot T16 rejoué dans SON monde (sans 201980, comme les bancs T17 d'A16). Manifeste (koerper netz_verteilung_zustand) ; vertretung NACH + 201980. Pour lever la prudence quand M3 confirme les classes : jouer l'inverse de 201980. |

## B5. Intégration 5 (A1b WIP @cebac638c9 : 201910) — fusionnée ; 201950 régénéré
| SHA | objet |
|---|---|
| 95bded1c59 | merge de m10/a-integration-5-1204 @cebac638c9 (WIP A1b : 20261204201910 G2 « juger une fois par Ablauf »). Conflits : vertretung NACH (+ 201910) ; deckel ① (ketten posé = 201950 à l'octet ET 201950 sans lignes A1b/T17 = 201900). Banc A1b netz-eskalation-ablauf dans son monde (sans 201950). |
| 60d434c469 | 201950 RÉGÉNÉRÉ (t17motor.py, en-têtes dans scratchpad a16b/gen/) : ketten = corps 201910 à l'octet + ligne T17 ; inverse rend 201910 ; a16-verantwortung-motor lit 201910 ; bancs T17 : monde sans 201900/201910/201950. |
La porte visuelle V5 n'est PAS encore dans l'intégration 5 (à refusionner quand A1b la fusionne et livre la tête finale).

## B6. File d'attente annoncée par M10
- T3 (m10/a-t3-1204, 20261204200600 + inverse, clé netz:signal_einmal_1204, une ligne dans src/modules/notifications/repository.js) :
  à fusionner QUAND M10 transmet la tête finale d'A6 (décisions 73, 75, manifeste, voisins Berlin en cours). Pas encore fusionné.
- T14 : NE PAS fusionner m10/a-t14-1204 directement. Fusionner m10/a-t14-fusion-1204 (M40, décisions 90–91 : base A3 ; 200300/200310/200320
  gardées ; 200000 non modifiée) QUAND M40 la déclare livrée dans travail/M40/ETAT.md. Condition 4 de M3 : dernier corps de
  netz_zwilling_verlauf avec « -- lot T0 » ET « -- lot T14 » (banc grep après rejeu pglite de toute la chaîne). Pas encore livrée.

## B7. T3 et porte visuelle 6
| SHA | objet |
|---|---|
| 2fbcd99cbd | merge de T3 m10/a-t3-1204 @710b83d430 (tête finale A6) : conflits d'union ETAT-CIBLE.json/.md (+ netz:signal_einmal_1204) ; vertretung NACH + 200600. Légers signal-einmal ×2 + notifications/__tests__ verts UTC. |
| 10706ec03a | merge de m10/a-visuel-6-1204 @83a565627b (contient visuel-5 + « Durchrechnen » unique ; décisions 79, 80) — sans conflit. M10 prévenu (retrait de /home/user/wt/visuel-5 et visuel-6). |
Légers tagesbericht (190 fichiers, UTC, sur 10706ec03a) : 2774 verts, 5 rouges + 2 fichiers Chromium non chargés hors banc :
- schritt-steuerung-1204-aus (AN) et styles.test.js (14 classes tb-schritt* de SchrittSteuerung.jsx) : WIP T8 d'A9 (décision 81) → refusionner T8 à sa livraison ;
- app-kopplung ① et erfassungs-stand ⑤ : App.jsx / enteteModell.js IDENTIQUES à la base intégration 5 (git diff vide) → préexistants, hors intégration 6 ;
- zwilling-lernen-komplett ⑦ (< 50 ms) : mesure sous contention (lancée hors verrou) → à juger en banc.sh --seul ;
- netz-echt-text-1202-chromium / netz-echt-alles-text-1202-chromium : leur build Chromium ne charge pas `rejeuRechner.worker.js?worker&inline` lancé hors banc (le fichier existe) → à rejouer sous banc Chromium.
- fbca9553c0 : eslint 0 sur les 124 fichiers JS changés depuis la base intégration 5 (2 erreurs du lot T6a corrigées sans changer le comportement). `eslint .` sur tout le dépôt : 448 problèmes (411 erreurs) au banc — dépôt entier, hors périmètre (préexistant, non trié ; un 2e passage hors verrou a été tué par la mémoire).
- Build (banc, fb7d6c14ff) : **140 assets** (borne 140).
- Rouges dus à des lots WIP, transmis à M10 (non corrigés : fichiers des lots) :
  · T17 (A13) : t12-etat-cible « couvre exactement » — 201320 l.97 lit 2 clés dans une même expression ; l'inventaire n'en voit qu'une → zwilling:eskalation_verantwortung_1204 paraît en trop dans ETAT-CIBLE.json. Correctif proposé : deux lectures séparées.
  · T8 (A9) : NetzSteuerung → SchrittSteuerung → rejeuRechner (`?worker&inline`) en statique : les bancs Chromium M9 netz-echt-text-1202 / netz-echt-alles-text-1202 ne se construisent plus (rolldown).
- netz-echt-alles / -anwenden : leur base « sans 000520 » exclut maintenant 200500, 201970, 201980 (a6c5d5368a, fb7d6c14ff) ; echt2 Berlin 59/59 ; UTC : worker tué (mémoire, eslint concurrent) → rejeu echt3 en file.
- deckel ⑤ (mesure) en --seul : vert UTC et Berlin (a6c5d5368a) ; sous contention il rougissait (1171 ms > 1000) — norme décision 43.
- Prod train17 6e93260ea5 (présentation seule, décision 98) : à recevoir par l'intégration 5 finale, sinon à fusionner moi-même AVANT le passage complet.
- Décision 96 (M40-R2) : à la fusion de T6b (A14, tête finale à venir), RÉGÉNÉRER 201950 avec ausfuehren = corps de 20261204200800 (18 lignes « -- lot t6b ») au lieu de 20261202000400 (t17motor.py, 3e argument) ; inverse rend 200800 ; banc : grep des deux marques (t6b, T17) dans la définition lue en base après rejeu PGlite de toute la chaîne.
- Décision 95 : refusionner m10/a-t12-1204 quand M40-V16 donne sa tête (identifiants translittérés).

## B8. Intégration 5 @9b19dfedec et prod train17
| SHA | objet |
|---|---|
| 21d3a674f5 | merge intégration 5 @9b19dfedec (V5, bouton « Durchrechnen » unique d'A1b, hotfix prod 9011ce845a). Un conflit NetzCockpit.jsx l.567 : CODE IDENTIQUE des deux côtés, commentaire d'A1b gardé. Légers cockpit/knopf-grund/was-waere/T9/T10/lern 16 fichiers 210/210 UTC. |
| (suivant) | merge prod train17 6e93260ea5 (décision 98 ; absente de l'intégration 5 à 20:10Z) — sans conflit (34 fichiers, présentation : styles.js, ln, projekte…). |

## B9. ÉTAT EXACT à l'arrêt d'A16b (≈20:50Z) — tête 926485b8d1 (poussée)
Bancs A16b (journaux /tmp/claude-0/s/978880248723/scratchpad/a16b/logs/) :
- lourd UTC (60d434c469) : audit ⑨, netz-steuerung-1201, a16-geld-stufe-setzen, a16-signal-regler-waechter (décision 62), netz-signal-regler, t15-fuehrerschein-d2 : 622 verts ; netz-echt-alles cassé au montage → corrigé (a6c5d5368a, fb7d6c14ff) → echt2 Berlin 59/59, echt3 UTC 38/38. **lourd Berlin : EN FILE** (jamais parti).
- esk (60d434c469, 201950 régénéré + 201910) : 52/53 UTC et Berlin ; le seul rouge = deckel ⑤ mesure sous contention → --seul vert UTC et Berlin.
- t3 (10706ec03a) : netz-signal-einmal + vertretung-pglite (avec 200500, 200600, 201910, 201980) + t12-etat-cible : 39/40 UTC et Berlin ; le rouge = t12 « couvre exactement » (T17, transmis).
- manifeste : 0 écart à c14f129629 puis à 10706ec03a (3003 acceptés).
- build : 140 assets à fb7d6c14ff et à 926485b8d1.
- lernen-komplett ⑦ en --seul : 20/20 UTC et Berlin (926485b8d1).
- t16 (926485b8d1) : a16b-verteilung-paie-vorsicht (décision 71) + netz-verteilung + vertretung + t12 : 45/46 UTC ET Berlin ; seul rouge = t12 « couvre exactement » (T17, transmis).
- EN FILE, pas encore partis : audit (audit-schirm-rendu + styles après train17), lourd Berlin, chromium (les 2 bancs M9 : rouges de T8, voir B7).
- Instantanés d'A16 : retirés i6-l1, l2, l4b, l5, l5b (script a16b/menage.sh, tourne encore) ; restent i6-l4, i6-l6 (bancs d'A16 encore en file dedans ; le script les retirera à leur fin). Disque ≈ 15 Go libres.
RESTE À FAIRE (dans l'ordre) :
1. Lire t16 / audit / lourd Berlin à leur sortie ; corriger les vrais rouges.
2. T8 (A9) et T17 (A13) têtes finales → merge (décision 81 ; rouges transmis : schritt-steuerung-aus, styles tb-schritt*, Chromium M9 / t12 T17).
3. T6b (A14) tête finale → merge + RÉGÉNÉRER 201950 avec ausfuehren = 200800 (décision 96) + banc des deux marques.
4. T14 : m10/a-t14-fusion-1204 quand M40 la déclare livrée (condition 4 M3). T12 : refusionner après M40-V16 (décision 95).
5. Intégration 5 finale (A1b) → merge (train17 déjà fusionnée ici).
6. Décision 63 (lot T6a-bis, B2) et décisions 1–2 (greffe T1, B3) : non faites. Décision 60 (T15) : non faite (fiche T15).
7. Passage complet UTC + Berlin sur la tête finale, build 140, eslint (fichiers changés : 0), manifeste.

---
# A16c (M10-A16c) — reprise d'A16b, 04.12 dès ≈20:55Z — rapport tenu au fil de l'eau
Branche `m10/a-integration-6-1204`, reprise @926485b8d1, worktree /home/user/wt/integration-6. Commits auteur `M10-A16c <m10@bus>`.
Journaux A16c : /tmp/claude-0/s/978880248723/scratchpad/a16c/logs/ (runner a16c/r.sh = celui d'A16b, journaux à part ; légers
a16c/leicht.sh, en direct, par lots de 50). Instantané du passage léger : /home/user/wt/i6c-p1 (détaché, à retirer après).

## B10. Bancs en file à l'arrêt d'A16b — lus
- t16 (926485b8d1) : 45/46 UTC et Berlin ; seul rouge t12-etat-cible « couvre exactement » (T17, l.97 de 201320 : corrigé chez A13
  @2d8f4f00ef « deux lectures read_from séparées », à refusionner).
- audit UTC (926485b8d1, après train17) : **audit-schirm-rendu 100 % vert (⑨ compris : TrackerRegister vert sur train17, décision 98 —
  question M3 n° 26 réglée)** ; styles.test.js ① rouge = les 14 classes tb-schritt* de SchrittSteuerung.jsx (WIP T8, décision 81).
  707/708.
- build2 (926485b8d1) : 140 assets. lernen-komplett ⑦ --seul : 20/20 ×2. echt3 UTC 38/38.
- chromium (10706ec03a) : netz-echt-text-1202 / netz-echt-alles-text-1202 ne se construisent pas (import `?worker&inline` de T8 WIP)
  → corrigé chez A9 @3925dc7f30 (rejeuRechner chargé au clic), à refusionner.
- Ménage : i6-l4, i6-l6 encore présents (bancs d'A16 dedans) ; le script d'A16b les retire à leur fin.

## B11. Commits A16c
| SHA | objet |
|---|---|
| eff9abe0ff | refusion de T12 m10/a-t12-1204 @4e5bf215a0 (M40-V16, décision 95 : libellés à la source, plus d'id translittéré ; AUS intact) — sans conflit. Légers T12 (kette-fusion + schrift) 15/15 UTC et Berlin ; décision 39 (a16-kette-fusion-t2) 3/3 ×2 ; Chromium kette-fusion 2/2 UTC et Berlin. |
| 6d247c1671 | fiche T6a (docs/schalter/zwilling-signal-regler-1204.md) : décisions 63/99 (clé zwilling:signal_regler_1204 NON allumée avant T6a-bis) et 62. Décision 63 NON posée. |
| 974bb13f1b | fusion de l'intégration 5 @e3fc606171 (sa fusion de train17, déjà ici) : arbre inchangé, filiation seulement. |
Générateur 201950 vérifié : reproduit le fichier posé à l'octet (scratchpad a16c/gen/out0.sql) ; essai à blanc sur le 200800 de T6b
@e435bae3a0 : ausfuehren = 200800 + 1 ligne T17 (18 « -- lot t6b » + T17) — en-têtes prêts (a16c/gen/kopf*.sql).
| 0a3ab6e2d4 | refusion de T16 @e1e8c9b2ca (M40-V16, porte visuelle + libellés ; message M10 21:10Z) — sans conflit. Légers verteilung aus/carte + schrift 16/16 UTC et Berlin ; Chromium/visuel en file (t16chr). |
| 5feb4b0dc3 | fusion de la prod **24e94a47d2** (V-C2-5 M9 après train17 : styles/wochenplan.js + banc Chromium ; aucune migration, aucune clé) — sans conflit. |
| ffdf8525a7 | fusion de l'intégration 5 @5482cddbb3 (sa fusion de 24e94a47d2) : arbre inchangé, filiation. |
Message M10 (21:10Z) : T17 @2d8f4f00ef a la l.97 corrigée ; A13 envoie sa tête finale après sa porte visuelle. T14F : WIP sur origin
(@6dc58f29f1), pas encore déclarée livrée dans M40/ETAT.md.

## B12. Rouge réel : audit-knopf-ohne-grund (S38) — question M10 (21:15Z)
Passage léger p1 (instantané 974bb13f1b) : `src/__tests__/audit-knopf-ohne-grund.test.js` attend 0 bouton `disabled` sans
`title`/`aria-label` (hors états passagers fermés) ; reçu 8 : EskalationKetteTeil.jsx l.215, l.239 (G2/V5 — identique dans
l'intégration 5 @5482cddbb3, donc rouge là aussi) ; EskalationVerantwortungKarte.jsx l.189, l.213 (T17) ; FunktionReglerKarte.jsx
l.175, l.203 (T7) ; VerteilungKarte.jsx l.145, l.179 (T16). Aucun lot ne lançait ce banc. AUSNAHMEN reste vide (pas d'affaiblissement).
Proposé à M10 : `title` de motif posé seulement quand le bouton refuse, texte repris de la carte ; (a) par chaque propriétaire ou
(b) par moi sous clé AN, empreintes AN listées. Réponse attendue.
**Décision M10 101 (21:25Z)** : G2 → A1b (int5 finale), T17 → A13 (tête finale), T7 et T16 → A16c dans l'intégration 6.
- FunktionReglerKarte.jsx (T7) : « Durchspielen » `title={liest ? tt("Wird gelesen …") : undefined}` (phrase l.153 de la carte) ;
  « Übernehmen » `title={!grundOk ? tt("Bitte einen Grund angeben (3–300 Zeichen).") : undefined}` (phrase l.199 de la carte).
- VerteilungKarte.jsx (T16) : l'aide `kopfKnopf` reçoit un 7e paramètre `motiv` → `title={motiv}` (absent = pas d'attribut) ;
  « Durchspielen » `!wahl.length ? tt(T.nichts) : undefined` (« Nichts ausgewählt. », VERTEILUNG_TEXT, déjà la phrase du jumeau
  quand rien n'est choisi) ; « Übernehmen » `!sim.anzahl ? tt(T.erst) : undefined` (« Erst durchspielen, dann übernehmen. », déjà
  la Meldung de la carte l.98 dans ce cas). AUS : cartes non montées, rien ne change.
- Complément M10 (NetzRegelTest.jsx « l.306 ») : dans l'intégration 6, les deux « Übernehmen » (l.313, l.379) portent DÉJÀ leur
  title de motif (« Erst simulieren — … » / « Bitte einen Grund … »), comme la prod 24e94a47d2 l.277 → rien à changer, rien pour M3.
- audit-knopf-ohne-grund sur la branche après correctif : restent EskalationKetteTeil l.215/239 (A1b : fait @4e671b665c, à
  refusionner) et EskalationVerantwortungKarte l.189/213 (A13, tête finale attendue).
| 21c94d9e6c | décision 101 : S38 sur T7 (FunktionReglerKarte) et T16 (VerteilungKarte), voir B12. |
| 43f81e50e7 | fusion de la tête FINALE de T17 @0a38d4d27a (A13) — sans conflit. 201320 : seule `netz_verantwortung_schalter` change (deux lectures) ; 201950 régénéré à blanc = fichier à l'octet (aucune régénération nécessaire). |
| defc9fe5ae | fusion de l'intégration 5 @4e671b665c (A1b, S38 sur EskalationKetteTeil) — sans conflit. |
Sur defc9fe5ae : **audit-knopf-ohne-grund VERT** UTC et Berlin ; avec les AUS/carte de T7, T16, T17 : 7 fichiers 39/39 ×2.
Passage Tagesbericht+zwilling légers (198 fichiers, UTC, sur 21c94d9e6c) : 3039/3045 ; rouges = T8 WIP (schritt-steuerung-1204-aus AN,
styles.test ① tb-schritt*) et 3 mesures de temps sous charge (funktion-regler ≤ 250 ms — vert seul juste avant —, was-waere-komplett-tempo,
styles TB-3 MonatsMatrix 25 s) → rejeu --seul au passage final. Empreintes AN légères de T7/T16 inchangées (title absent hors refus).
Lourds en file sur l'instantané /home/user/wt/i6c-s1 (= defc9fe5ae) : t17pg (netz-verantwortung, verantwortung-gleich,
a16-verantwortung-motor, t12-etat-cible) et chr101 (Chromium T17, T7, T16 browser + visuel).

## B13. T14 fusionné, décision 101 étendue à T14 (accord M10 22:10Z)
| SHA | objet |
|---|---|
| 729fcb3b9e | fusion de T14 m10/a-t14-fusion-1204 @9505d2bcdb (M40-T14F, livrée 21:37Z dans M40/ETAT.md) : 200300 / 200310 / 200320 + inverses (200310 gardée, décision 90 / D12). 9 conflits hors migrations, tous d'union : ETAT-CIBLE.json (+ paie_schritt, kunde_stufe3, stufe3_vorschlag ; `netz:geld_stufe1_1204` déjà là, texte identique, gardée UNE fois ; 313 entrées, doublons = les 3 préexistants scharf/lohnsaetze/dokumente) ; manifeste (+ 200300/310/320) ; NetzCockpit.jsx (import + montage Stufe3VorschlagKarte après T16) ; echt-alles / echt-anwenden (+ 3 migrations T14 dans `ohne`) ; vertretung NACH (union triée 170, 300000 une fois) ; geld-stufe1 (filtre « -- lot T14 » puis « -- lot G2 » pour verlauf) ; motor-2 / motor-3 (dernier corps par numéro décroissant 201970 → 201950 → 200400 → 200310/200300 → 200000 → 100050). Aucune assertion touchée. **Vérifié : aucune migration postérieure à 2003xx ne redéfinit une de leurs fonctions** (netz_motor_schutz : dernier corps avant = 000520 ; netz_motor_stufe et netz_geld_stufe1_verlauf : 200000). Condition 4 de M3 : `netz_zwilling_verlauf` (dernier corps 200010) porte « -- lot T0 » et appelle `netz_geld_stufe1_verlauf`, qui porte « -- lot T14 » (200310) — banc netz-t14-fusion-greffen ① ; forme « fonction auxiliaire » à confirmer par M3 (question 3 de T14F). |
| d79c49f6e2 | S38 (décision 101, accord M10) : Stufe3VorschlagKarte « Ja, zurücksetzen » `title={!grundOk ? tt(T.grund_fehlt) : undefined}` (forme et phrase du bouton voisin de la même carte). |
Légers sur d79c49f6e2 : T14 aus/carte + tous les *-aus.test.jsx du Tagesbericht + netz-cockpit* + audit S38 + schrift : 27 fichiers, UTC et Berlin
verts sauf schritt-steuerung-1204-aus AN (T8 WIP). audit-knopf-ohne-grund VERT UTC et Berlin.
**Empreintes AN après décision 101 (liste exigée par M10)** : aucune empreinte ne fixe l'état « bouton refusé » de ces cartes ; les
empreintes existantes restent à l'octet (bancs verts sans retouche) : T7 `zwilling-funktion-regler-1204-aus` (5 formes AUS + cockpit_t9
4f102d6c78b7561fe2dff0e0ad56cbe5 + cockpit_alles 08a660b2…) ; T16 `zwilling-verteilung-1204-aus` (md5 de la base) ; T14
`netz-stufe3-vorschlag-1204-aus` (8 rendus md5 + « carte retirée = base à l'octet ») ; T17 `zwilling-verantwortung-1204-aus`. Les bancs
Chromium/visuel (T7, T16, T17, T14) ne portent pas de md5 ; rejoués sous banc (chr101, t14).
Lourds en file : t14 (12 fichiers, instantané /home/user/wt/i6c-s2 = d79c49f6e2, UTC et Berlin).

## B14. Passage léger p1 (instantané 974bb13f1b, 655 fichiers sans PGlite ni Chromium déclarés, en direct, lots de 50)
UTC : 6627 verts / 9 rouges ; Berlin : 6633 verts / 3 rouges (28 lots, tous avec résultat). Rouges :
- audit-knopf-ohne-grund (UTC + Berlin) → décision 101, **vert depuis d79c49f6e2** ;
- schritt-steuerung-1204-aus AN et styles.test ① tb-schritt* (UTC + Berlin) → T8 WIP (décision 81), à la tête finale d'A9 ;
- UTC seulement, charge (load 15–23, 1 Go libre) : design.kontrast-kopfzeile et design.scroll-ueberall (« Target crashed », Chromium
  caché dans un banc « léger »), zwilling-was-waere-komplett-1204-tempo (mesure) — verts en Berlin ; rejeu --seul au passage final.
Contrôles de forme sur d79c49f6e2 : eslint 0 sur les 120 fichiers JS changés depuis l'intégration 5 ; 0 lookbehind ajouté dans src (hors
bancs) depuis la prod ; App.jsx / styles.js / roles.js / AuthGate.jsx et l'Istzeit inchangés depuis la prod 24e94a47d2 ; MAX_ASSETS = 140.

## B15. T1-greffe fusionnée (décision 100)
| SHA | objet |
|---|---|
| ac3b2d06cb | fusion de T1-greffe m10/a-t1-greffe-1204 @57a18d38b0 (M40-T1G, livrée 22:27Z ; base int6 974bb13f1b) : **20261204201990** netz_schritt_ende_greffe + inverse. Derniers corps vérifiés : ticken ← 201950, fakt_da ← 200230, aktion_anlegen ← 100000 (+ fonctions neuves _bedingung, _fertig, _fertig_da, _katalog, _ketten_stand, _lesen, _meine, netz_schritt_erledigt). Écarts D21 E1–E3 acceptés (E1 lage non redéfinie ; E2 décision 2 dans aktion_anlegen ; E3 _meine). 2 conflits d'union : netz-motor-3 (201990 en tête), vertretung NACH (+ 201990). Le banc a16-verantwortung-motor tourne désormais sans 201990 (choix de T1G : 201950 tel que livré ; 201990 jugé par ses bancs). |
Note décision 96 : la régénération de 201950 (ausfuehren sur 200800) ne touche pas ticken → le corps de ticken de 201990 (= ticken 201950 +
lignes) reste valable.
Légers sur ac3b2d06cb (T1G aus + schalter, tous les *-aus du Tagesbericht, schritt-ende/gleichlauf client, S38, schrift) : 24 fichiers,
113/114 UTC et Berlin ; seul rouge schritt-steuerung-1204-aus AN (T8 WIP). Lourds t1g (13 fichiers) en file sur /home/user/wt/i6c-s3.

## B16. R1 de la relecture M40-R2 §15 (T17 @0a38d4d27a : code GO avec remarques, porte NON chez R2)
| SHA | objet |
|---|---|
| 6ae682c523 | supabase/rollback/20261204201320_netz_verantwortung_inverse.sql : ① réécrit `netz_eskalation_ketten` au corps de 100050 (à l'octet, même texte, passé par `execute $ddl$`) SEULEMENT si le corps en place appelle encore `netz_verantwortung_marken(` (= corps de 201320) ; sinon gardé. Avant : réécriture sans condition → au retrait de T17 seul (201950⁻¹ puis 201320⁻¹), ketten repassait de 201910 (md5 0edbd3ae5b…, 59 lignes) à 100050 (fd21aaf976…, 30 lignes) : plafond 201900 et jugement par Ablauf 201910 perdus. Banc a16-verantwortung-motor ③ + 1 assertion (ketten = 201910 à l'octet après les deux inverses). netz-verantwortung-1204 (monde de T17 seul) inchangé : là, le corps en place est celui de 201320 → réécrit à 100050 comme hier. Migrations inchangées. |
Les bancs t17pg et chr101 (instantané /home/user/wt/i6c-s1, pas encore partis) ont été avancés sur 6ae682c523.
Note : « porte NON » de R2 sur T17 (police Times, simulation sans différence) — relevé par R2 sur la tête finale d'A13 ; à trancher par M10.

## B17. T6b (tête finale @4e1973552f) et décision M10 96
| SHA | objet |
|---|---|
| 5a372f6d49 | fusion de T6b m10/a-t6b-1204 @4e1973552f (A14, message M10) : 20261204200800 + inverse (clé netz:signal_kanal_1204 AUS ; seule fonction existante redéfinie : netz_motor_ausfuehren, dernier corps avant = 000400 ; après : 201950 seule). 6 conflits d'union : ETAT-CIBLE.md, manifeste (+ 200800), NetzCockpit.jsx (import + montage SignalKanalKarte après T14), motor-2 / motor-3 (200800 entre 201950 et 200400), vertretung NACH (+ 200800 ; 300000 une seule fois, condition 7 — le rouge hérité d'A14 est donc couvert). |
| 8bfd9d37a7 | **décision 96** : 201950 régénérée (t17motor.py ; en-têtes /tmp/claude-0/s/978880248723/scratchpad/a16c/gen/kopf*.sql) : ausfuehren = corps de 200800 à l'octet + 1 ligne T17 (18 « -- lot t6b » + 1 « -- lot T17 ») ; ticken (200400 + 2 lignes T17) et ketten (201910 + 1 ligne) inchangés → le ticken de 201990 reste valable. Inverse : ausfuehren → corps de 200800 ; ketten → 201910 ; ticken → 200400. Bancs : a16-verantwortung-motor (corps d'avant d'ausfuehren = 200800 s'il est là) ; **neuf** `src/lib/zwilling/__tests__/a16c-ausfuehren-marken-1204-pglite.test.js` : chaîne ENTIÈRE dans l'ordre de pose, `pg_get_functiondef` = 18 t6b + 1 T17, sans la ligne T17 = 200800 à l'octet ; 201990⁻¹ puis 201950⁻¹ → 200800 à l'octet. |
Légers T6b (aus, karte, pur, + S38, schrift, AUS T7/T14) : 7 fichiers 41/41 UTC et Berlin. Lourds en file (instantané i6c-s3 = 8bfd9d37a7) :
t6b (a16c-ausfuehren-marken, signal-kanal pglite + Chromium, perf, gleichlauf ×2, simulationsbericht-echt, deckel) ; t1g, t17pg, chr101 avancés sur 8bfd9d37a7.
Pour M3 (A14) : le cron netz-signal-digest (minutes 7, 22, 37, 52) se pose APRÈS l'allumage de la clé ; il n'est pas dans la migration.
- Lourds t14 (instantané d79c49f6e2, 12 fichiers : paie-schritt, stufe3-vorschlag pglite + Chromium, t14-fusion-greffen (condition 4),
  geld-stufe1, motor-2, motor-3, steuerung-1201, echt-alles, echt-anwenden, vertretung, t12-etat-cible) : **Berlin 12/12 (164 + 1 it.fails
  attendu)** ; UTC 11/12 — seul rouge geld-stufe1 ⑨ mesure (AN 1501 ms < 1000 attendu, deux bancs en parallèle) → rejeu --seul (gs1seul).
  t12-etat-cible VERT UTC et Berlin (la clé G2 est dans l'intégration : rouge hérité de T17 levé).
- geld-stufe1 ⑨ rejoué --seul (UTC, 8bfd9d37a7) : **17/17 VERT** → rouge de charge, levé.
- t17pg (8bfd9d37a7 : netz-verantwortung, verantwortung-gleich, a16-verantwortung-motor avec R1 et décision 96, t12-etat-cible) :
  **31/31 UTC et 31/31 Berlin**.
- chr101 (8bfd9d37a7 : Chromium T17, T7, T16 browser + visuel) : 6/7 UTC et Berlin ; le rouge = T16 browser « Übernehmen < 1 s »
  (1022–1032 ms au 390 px sous charge) → rejeu --seul : **1/1 UTC et 1/1 Berlin VERTS** (rouge de charge, levé).

## B18. T8 (tête finale @5f3ae891fe) et décision M10 107
| SHA | objet |
|---|---|
| 1cea164c8e | fusion de T8 m10/a-t8-1204 @5f3ae891fe (A9 : porte visuelle, contre-épreuve AN décision 81, Worker par import.meta.glob eager) — sans conflit ; 201000 inchangée depuis la tête déjà fusionnée ; aucune fonction existante redéfinie par 201000. schritt-steuerung-1204-aus VERT UTC et Berlin. |
| 4b225a8b98 | **décision 107** : styles.test ① rouge AUSSI sur la tête de T8 seule (14 classes tb-schritt* déclarées dans le CSS local du composant, la garde ne lit que la feuille du module). Voie (b) : classes renommées `sst-schritt*` (SchrittSteuerung.jsx, CSS local gardé, né avec la carte → seulement sous la clé AN) ; tagesbericht.js et la garde intactes. **Empreinte AN mise à jour (une seule)** : contre-épreuve de la décision 81, `schritt-steuerung-1204-aus.test.jsx` `KARTE_RE` : `<section class="sst-schritt" data-anker="tagesbericht.netz.steuerung.schritt" data-schritt-steuerung=""><style>…Schritt steuern</button></div></section>` (hier `class="tb-schritt"`) ; les md5 d'AUS (base ecb654f141) inchangés. Banc Chromium T8 : sélecteur `.sst-schritt-auf`. Fiche docs/schalter/zwilling-schritt-steuerung-1204.md. styles.test + schritt-steuerung aus/carte + klassen-existieren + schrift + S38 : **165/165 UTC et Berlin**. |
Lourds en file sur /home/user/wt/i6c-s2 (= 4b225a8b98) : t8 (2 Chromium M9 netz-echt-text / netz-echt-alles-text, netz-schritt-steuerung
pglite, schritt-steuerung Chromium, a16-geld-stufe-setzen) ; man (db-manifest vergleich Berlin puis UTC, puis vite build).

## B19. R2 de la relecture M40-R2 §16 et lourds T1-greffe
| SHA | objet |
|---|---|
| 65a20b9e20 | inverse de 201950 : REFUSE 55000 tant que `netz_motor_ticken` porte une ligne « -- lot T1-greffe » (201990 posée sur son corps) ; même mécanisme que R1 ; inverse régénéré par le générateur (en-tête a16c/gen/kopf-inv.sql), migration 201950 identique à l'octet. Banc a16c-ausfuehren-marken ③ (chaîne entière : 55000 et rien ne change ; après 201990⁻¹ → passe, ticken = 200400 à l'octet) ; « sans 201990 » = a16-verantwortung-motor ③. |
- R2 (relecture §19) confirme la décision 96 sur 1cea164c8e. Porte visuelle T6b NON chez R2 (ids de signaux bruts, chevron retiré) :
  confié par M10 à M40 sur m10/a-t6b-1204 → **à refusionner** quand la tête arrive.
- Lourds t1g (8bfd9d37a7 : 13 fichiers — schritt-ende-greffe pglite / aus-pglite / Chromium, schritt-ende, gleich ×2, motor-3, vertretung,
  echt ×2, geld-stufe1, paie-schritt, stufe3, t14-greffen, eskalation-ablauf, netz-verantwortung, a16-verantwortung-motor, t12) :
  **133/133 UTC et 133/133 Berlin**.
- Relecture R2 §20 (T8 @5f3ae891fe) : code GO, visuel GO avec remarques ; décision 107 et R2 vérifiées sur l'int6. Remarques à trancher
  par M10 (rien fait) : (1) T8 × greffe a′ de T14 : un Zurücksetzen de T8 pose `geaendert_von` → sous netz:paie_schritt_1204 AN, un Ablauf
  « paie » d'origine passe « paie en entier » (sens sûr, mais pas l'état d'avant exact) ; (2) kunde reste ≤ 1 par la route T8 (plus strict
  que la décision 87 ; à aligner à l'allumage de netz:kunde_stufe3_1204).

## B20. Inverses et retrait sélectif (audit complet des paires)
| SHA | objet |
|---|---|
| 026869b5eb | inverse de 200800 (T6b) : REFUSE 55000 tant que `netz_motor_ausfuehren` porte « -- lot T17 » (201950 posée après sur son corps). Trouvé par le banc T6b dans la chaîne complète (t6b UTC 8bfd9d37a7 : netz-signal-kanal ① rouge — corps posé = 200800 + ligne T17, décision 96). Banc netz-signal-kanal : monde du lot (sans 201950), assertions inchangées ; a16c-ausfuehren-marken ④ (chaîne entière). |
Audit (script : toutes les migrations 20261204100000+ dont l'inverse rétablit un corps qu'une migration POSTÉRIEURE redéfinit) :
- Intégration 6, gardés : 201320⁻¹ (ketten, R1), 201950⁻¹ (ticken / T1-greffe, R2), 200800⁻¹ (ausfuehren / T17).
- Intégration 5 (A1b), non gardés, sûrs seulement en ordre inverse strict (int6 entière d'abord) : 200400⁻¹ ticken (← 201950, 201990),
  200230⁻¹ fakt_da (← 201990), 100000⁻¹ aktion_anlegen (← 201990), 200000⁻¹ netz_motor_stufe (← 200310 T14) ; et à l'intérieur de l'int5 :
  100000⁻¹/100050⁻¹ verlauf, 100010–100030⁻¹ netz_reglage_schutz, 100050⁻¹ ticken, 201900⁻¹/201910⁻¹ ketten (← 201950). Transmis à M10.
- t6b UTC (8bfd9d37a7) : 6/8 fichiers ; l'autre rouge = deckel ⑤ (mesure) → rejeu --seul au passage final.

## B21. Décision M10 108 (inverses de l'intégration 5 gardés dans l'int6) ; manifeste, build, T8 lourds
| SHA | objet |
|---|---|
| 9bf47d3f5c | garde en tête de 4 inverses de l'int5 : 200400⁻¹ (ticken), 200230⁻¹ (fakt_da), 100000⁻¹ (aktion_anlegen), 200000⁻¹ (netz_motor_stufe) : 55000 tant que le corps porte « -- lot T17 », « -- lot T1-greffe » ou « -- lot T14 » (aucune de ces marques n'existe dans l'int5) ; sans marque = hier. Banc neuf `src/lib/zwilling/__tests__/a16c-inverse-gardes-1204-pglite.test.js` (chaîne entière ; ① 55000, corps inchangé ; ② après les inverses de l'int6 en ordre inverse strict → passe, plus aucune marque ; ③ re-aller = corps d'aujourd'hui). Bancs de l'int5 qui jouent ces inverses, remis dans leur monde : geld-stufe1 (sans 200310/200320), t2-starter et signal-schwelle (sans 201990) ; zwilling-signal-schwelle-gleich ne lit que le texte (inchangé). |
- Manifeste (`node scripts/db-manifest.mjs vergleich`, 4b225a8b98, sous banc) : **0 écart en Berlin et en UTC (3168 acceptés)** — T8 compris.
- Build (4b225a8b98, sous banc) : **140 assets**.
- t8 (4b225a8b98) : netz-echt-alles-text-1202-chromium + netz-echt-text-1202-chromium (bancs M9) + netz-schritt-steuerung pglite + Chromium
  T8 + a16-geld-stufe-setzen : **28/28 UTC et 28/28 Berlin** (les 2 bancs M9 se construisent de nouveau).
- t6b (8bfd9d37a7) Berlin : même bilan qu'UTC (6/8 : netz-signal-kanal ① → corrigé 026869b5eb ; deckel ⑤ mesure → --seul).

## B22. Intégration 5 FINALE et 201950 régénérée sur le 201910 final
| SHA | objet |
|---|---|
| 016b6b1394 | fusion de l'intégration 5 FINALE @f30288e3ac (A1b : décision 82, 201910 raccourci G2 — pire cas 518 ms Berlin / 527 ms UTC chez A1b ; décision 101 pour G2 ; prod 24e94a47d2 contenue) — sans conflit (201910 + son banc). |
| cc9e40db34 | 201950 RÉGÉNÉRÉE : ketten = corps FINAL de 201910 à l'octet + ligne T17 (essai à blanc fait sur le WIP feed347db4 : identique) ; ticken (200400 + T17) et ausfuehren (200800 + T17) inchangés ; inverse : ketten → nouveau 201910, gardes R2 gardées. |
Passage lourd p2 (sur 026869b5eb, ancien 201910) arrêté (mes processus seulement) et relancé : **p3s** sur /home/user/wt/i6c-s2 = cc9e40db34
(216 fichiers, UTC et Berlin, tranches de 15 sous banc.sh). Mesures --seul (« mess », UTC puis Berlin) : netz-eskalation-ablauf (G2 ≤ 700 ms),
deckel ⑤, lernen-komplett ⑦, rejeu-global ③ (CPU ×4), was-waere-komplett-tempo, netz-steuerung-tempo. Passage léger p2l (client, non
touché par l'int5 finale ni par la décision 108) continue sur i6c-s1 = 026869b5eb.
| 114cdf1a8c | banc netz-signal-kanal : le monde du lot t6b exclut aussi 201990 (elle exige 201950 — rouge de montage vu sur d108 @9bf47d3f5c). p3s (i6c-s2) avancé sur 114cdf1a8c avant la tranche 10 qui le contient. |
| 1e34fce353 | refusion de T6b @5c42bad210 (M40-V6B, porte visuelle R2 §19 : libellés des signaux à la source, chevron LinienIcon ; présentation seule) — sans conflit. Légers T6b (aus, karte, pur) + S38 + schrift + styles : 166/166 UTC et Berlin. **= TÊTE FINALE de l'intégration 6.** |
- Passage léger p2l (026869b5eb, arrêté pour repartir sur la tête finale) : UTC 13 tranches **6573 verts, 0 rouge** ; Berlin (partiel) 6076
  verts, 1 rouge de mesure (was-waere-komplett-tempo). Passage léger final **p3l** relancé sur /home/user/wt/i6c-s1 = 1e34fce353.
- p3s (tranches 00–01, cc9e40db34/114cdf1a8c) : rouges tous de charge (t45-adac-frist 1852 ms, t45-tuev-60 1176 ms, bestand-niedrig,
  miete-ende < 1000 ms ; kontrast-kopfzeile délai 120 s ; a1-stamm-konten-404 « Target crashed ») → rejeu --seul à la fin.
- eslint (1e34fce353) : **0** sur les 146 fichiers JS changés depuis l'intégration 5 finale f30288e3ac.
| 230e947068 | refusion de la tête finale de T6b @1002e19c24 (M40-V6B, D33 : EREIGNIS_TEXT exporté à l'octet, 2e source des libellés ; fiche) — sans conflit. **= TÊTE FINALE de l'intégration 6** (remplace 1e34fce353). Diff depuis 1e34fce353 : SignalKanalKarte.jsx, 1 ligne `export` dans netzVorschlaege.js, bancs T6b. Tous les bancs légers qui importent ces fichiers (28) : **319/319 UTC et Berlin**. |
- d108 (9bf47d3f5c) : a16c-inverse-gardes, a16c-ausfuehren-marken, geld-stufe1, t2-starter, signal-schwelle, schwelle-gleich, schritt-ende :
  **84/84 UTC et Berlin** ; 8e fichier (signal-kanal) = montage, corrigé 114cdf1a8c.
- Mesures « mess » (114cdf1a8c, --seul) : NON SIGNIFICATIVES — mon passage léger p3l tournait hors verrou en même temps (charge 15–17).
  G2 (netz-eskalation-ablauf) VERT malgré tout en UTC et Berlin. À rejouer --seul après p3l.
- Décision M10 111 : T15-bis, T6a-bis (et T3-bis) NE vont PAS dans l'intégration 6 (intégration 7, posée après).
- **Passage léger final p3l (1e34fce353 ; client identique à 230e947068 hors T6b, rejoué à part) : 643 fichiers, 26 tranches, UTC 6575 verts /
  0 rouge / 24 sautés ; Berlin 6575 verts / 0 rouge / 24 sautés.**
- Mesures --seul relancées sur 230e947068 (« mess2 », aucun banc A16c hors verrou en même temps).
- **Tête finale 230e947068, sous banc** : mesures --seul (netz-eskalation-ablauf G2 ≤ 700 ms, deckel ⑤, lernen-komplett ⑦ < 50 ms,
  rejeu-global ③ CPU ×4 — plus longue tâche 0 ms —, was-waere-komplett-tempo ≤ 250 ms, netz-steuerung-tempo CPU ×4) : **58/58 UTC et
  58/58 Berlin** (le premier passage « mess » était faussé par ma propre charge, cf. plus haut) ; manifeste **0 écart Berlin et UTC
  (3168 acceptés)** ; build **140 assets** ; T6b Chromium + signal-kanal PGlite : **20/20 UTC et Berlin**.

## B23. Après la tête 230e947068 : ordre de pose, p3s lus, prod b00df8f9fd (05.12)
| SHA | objet |
|---|---|
| 20c26c1dda | banc neuf a16c-ordre-de-pose-1204-pglite : l'ordre de pose RÉEL (int5 entière, puis les 16 migrations de l'int6 dans l'ordre numérique, dont 200300…201320 posées APRÈS 201900/201910) = l'ordre numérique (fonctions publiques, corps à l'octet, security definer, search_path, droits, ketten = 201910 + ligne T17) — 3/3 UTC et Berlin. |
| 6c… (commit « inventaire T13 ») | zwilling-katalog-1204 ① : l'inventaire T13 (migrations ≥ 28.11 qui écrivent un Ablauf) voit 200500 (T7) et 201000 (T8), arrivés après T13 : fonctions de l'app sous clé AUS qui écrivent par la porte → inscrites « app » dans INVENTAR (scripts/lib/netz-katalog-rejeu.mjs), comme le banc le prévoit ; aucune assertion touchée ; instantané ④ inchangé (vert). |
| 6f5d00a27d | fusion de la PROD b00df8f9fd (M3, 05.12 00:24Z : lnb-projekte, 20261204400000_lnb_ansicht_projekte + roles.js — contenu prod, non modifié ici) ; un conflit : vertretung-pglite, liste en union triée, 400000 une seule fois. Aucune autre liste de banc n'énumère les migrations du 04.12 (vérifié : seul of2-ln-mail cite 300000, sans liste). 400000 = données seules (role_permissions, rechte_katalog), aucune fonction de l'int6 touchée. |
| b44c7c9b0a | monde de banc team-t2k (src/__tests__/team-t2k/_welt.js) : quand l'Ablauf est exclu, 20261204200120 (int5, T5a — redéfinit tagesbericht_netz_ereignisse_fuhrpark, garde 42883 sans le Netz) est laissée dehors avec les migrations « _netz_ » (hier : jouée → 25 bancs tagesbericht/*-pglite rouges AU MONTAGE, PRÉEXISTANT sur l'int5 finale f30288e3ac, ablauf-pglite rouge pareil). Infrastructure de banc seule ; aucune assertion touchée. Signalé à M10 (doublon possible chez M40-P5). |
- Décision 111 (M10) : l'intégration 7 de M40 (@5b9e71d74f, partie de l'int6 @230e947068) n'est PAS fusionnée ici ; posée après.
- **Rouge PRÉEXISTANT de T1-greffe, dépendant de la date — question M10** : netz-schritt-ende-greffe-1204-aus ① compare le md5 de
  l'empreinte AUS au fixture bb72d449 (pris le 04.12). L'empreinte contient `lage.r.heute` (date du jour ; ohneZeit retire les horodatages
  ISO, pas les dates seules). Empreinte vidée en clair (fichier temporaire non suivi, retiré) sur **4df420a5d3** (base T1-greffe, sans
  201990), **57a18d38b0** (tête T1-greffe) et **20c26c1dda** (int6) : **identiques à l'octet** (md5 5ad321f2…, le 05.12). Le comportement
  AUS n'a pas changé ; le banc rougit chaque jour depuis le 05.12. Ni assertion ni fixture touchés ; correction proposée (lot T1-greffe) :
  neutraliser « heute » dans ausAbdruck et reprendre le fixture sur 974bb13f1b.
- p3s (114cdf1a8c) lus : rouges = (a) lenteur sous charge → rejeu --seul ; (b) team-t2k → b44c7c9b0a ; (c) greffe-aus ① → ci-dessus ;
  (d) zwilling-katalog ① → inventaire. Passage lourd **p4s** relancé sur la nouvelle tête b44c7c9b0a (220 fichiers = p3s + ordre de pose +
  4 bancs lourds de la prod), UTC sur /home/user/wt/i6c-s2 et Berlin sur /home/user/wt/i6c-s3 ; léger **p4l** (647 fichiers) ensuite.
| ab8b66d539 | **Décision M10 116** : banc netz-schritt-ende-greffe-1204-aus, horloge FIGÉE au jour du fixture (`vi.useFakeTimers({toFake:["Date"], now: 2026-12-04T12:00Z, shouldAdvanceTime:true})`). Essai préalable : le now() de PGlite suit la Date simulée, sa wasm lisant Date.now(). La date ne passe pas par le paramètre de lage : tagesbericht_netz_lage(p_bis) lit tagesbericht_heute() = now() de Berlin, et p_bis ne borne que les cloches. Fixture bb72d449 et assertion stricte inchangés, plus une garde : tagesbericht_heute() = 2026-12-04 dans le monde du banc. Contrôle hors banc : l'empreinte du 05.12, avec heute remis au 04.12, a pour md5 **bb72d449** exactement ; heute est donc le seul écart. |
- Décisions M10 (05.12) : (3) INVENTAR « app » accepté ; (4) team-t2k accepté, même correction transmise à M40-P5 pour l'int5 (contenu identique).
| b4e6ca90da | fusion de la PROD 36f731e830 (train18, M3 05.12 01:15:35Z : client seulement — DokumentAnsicht, LnVersand, projektFormat, LinienIcon + 5 icônes, styles .dka-akt ; aucune migration) — sans conflit. **= TÊTE FINALE de l'intégration 6** (en attente de l'int5 de M40-P5, décision 117). |
- **Passage lourd p4s** (b44c7c9b0a = la tête finale moins train18 et décision 116 ; 220 fichiers, 15 tranches sous banc.sh) : UTC 2092 verts /
  15 rouges / 8 sautés ; Berlin 2097 / 11 / 8. **Rouges tous de lenteur ou de délai sous charge** (deux passages en parallèle) : t45
  bestand-niedrig, fuehrerschein-60, tuev-60 (> 1 s) ; geld-stufe1 ⑨ ; t2-starter ⑧ ; deckel ⑤ ; lernen-komplett ⑦ ; rejeu-reglage-1203 R2
  (1829 > 1428 ms) ; verteilung-browser (Übernehmen 1011 ms ≥ 1 s) ; délais Chromium de 90 s (rejeu-global ①, signal-schwelle, jumeau-e2e,
  visuel-5 G2) ; délais de 20 ou 120 s (echt-alles-woerter ③, schutz-erweitert A/C, kontrast-kopfzeile). S'y ajoute greffe-aus ① : le
  correctif (décision 116) n'était pas dans l'instantané. Les 16 fichiers sont rejoués une fois --seul sur la tête finale (« seul4 »).
  zwilling-katalog (inventaire), les 25 bancs du monde team-t2k, vertretung, lnb-ansicht-projekte, rollen-16 et ordre de pose : **verts**.
- **Passage léger p4l (b4e6ca90da, TÊTE FINALE ; 649 fichiers, direct, lots de 50) : UTC 6662 verts / 0 rouge / 24 sautés (636 fichiers
  verts + 13 sautés) ; Berlin 6662 / 0 / 24.**
- Complément lourd « p4z » sur la tête finale : greffe-aus (décision 116) + les 5 bancs lourds de la prod (ln-format, dokument-ansicht-ln,
  projekt-detail-lnversand, projekt-format-graisses, of2-ln-mail-einstellungen-42501).
- **eslint (tête finale)** : **0** sur les 149 fichiers JS changés par l'int6 (changés depuis l'int5 finale f30288e3ac et différents de la
  prod 36f731e830). Deux erreurs PRÉEXISTANTES dans des fichiers de la prod, identiques à 36f731e830 : ln-format-browser.test.js l.272
  (no-misleading-character-class) et sim5-teamleiter-nur-lesen.test.js l.51 (import inutilisé). Aucun lookbehind ajouté par l'int6
  (diff depuis f30288e3ac : 0). MAX_ASSETS = 140 (public/sw.js inchangé).
- **p4z (tête finale b4e6ca90da)** : greffe-aus (décision 116, horloge figée) et les 5 bancs lourds de la prod : **68/68 UTC et Berlin**.
- **seul4 (tête finale, --seul, les 16 fichiers rouges de lenteur de p4s)** : Berlin **138/138** ; UTC 137/138. Le seul rouge, verteilung-browser
  (390 px clair, Übernehmen 1029 ms ≥ 1 s), venait en fin de file de 16. Rejoué SEUL et isolé (t16kopf) : **vert UTC et Berlin**. Base T16
  e1e8c9b2ca isolée : verte aussi. Rouge de charge, pas de régression ; borne non touchée.
- **Manifeste (tête finale) : 0 écart Berlin et UTC (3168 acceptés) ; vite build 140 assets.**
| 775c8fa033 | fusion de l'intégration 5 @86bb83e13b (M40-P5 : f30288e3ac + prod b00df8f9fd + décision 117 + prod 36f731e830) : un conflit dans vertretung, où la liste de l'int6 porte déjà l'union ; **arbre identique à b4e6ca90da** (diff vide). Les bancs de b4e6ca90da valent donc pour 775c8fa033. **= TÊTE FINALE.** |
- Instantanés A16c i6c-s1, i6c-s2, i6c-s3 retirés (les miens ; propres, aucun processus dessus). Fichiers temporaires zz-a16c-* retirés,
  jamais commités.

## Prêt pour la pose (A16c, 05.12)
**Tête : `m10/a-integration-6-1204` @775c8fa033** (poussée). Rien n'est posé par A16c : c'est M10 qui demande la pose à M3.

**Base prod : 36f731e830** (M3, train18, 05.12 01:15:35Z), qui contient b00df8f9fd (lnb-projekte : 20261204400000 déjà posée) et
24e94a47d2. Fusionnée ici (b4e6ca90da), avec l'int5 @86bb83e13b qui la porte aussi (775c8fa033). **L'intégration 5 (f30288e3ac, livrée en @86bb83e13b avec la même prod) est posée D'ABORD** (201900, 201910, etc.), puis l'int6. L'intégration 7 de M40
(@5b9e71d74f) n'est pas dans l'int6 (décision 111) : elle est posée après.

### Migrations de l'int6 : ordre de pose (16, toutes neuves, aucune migration de l'int5 modifiée)
1. 20261204200300_netz_paie_schritt
2. 20261204200310_netz_kunde_stufe3
3. 20261204200320_netz_stufe3_vorschlag
4. 20261204200500_netz_verteilung
5. 20261204200600_netz_signal_einmal
6. 20261204200700_netz_signal_regler
7. 20261204200800_netz_signal_kanal
8. 20261204200900_netz_funktion_last
9. 20261204201000_netz_schritt_steuerung
10. 20261204201300_netz_d2_fuehrerschein
11. 20261204201320_netz_verantwortung
12. 20261204201950_netz_verantwortung_motor
13. 20261204201960_fuhrpark_signal_regler_waechter
14. 20261204201970_netz_geld_stufe_setzen
15. 20261204201980_netz_verteilung_paie_vorsicht
16. 20261204201990_netz_schritt_ende_greffe (sa garde exige 201950 et les lignes « -- lot T17 »)

Les numéros 1 à 11 sont plus petits que 201900 et 201910 (int5) : ils sont pourtant posés APRÈS eux. Le banc
a16c-ordre-de-pose-1204-pglite prouve que cet ordre réel (int5 entière, puis les 16) donne exactement l'état de l'ordre numérique :
mêmes fonctions publiques, corps à l'octet, security definer, search_path, droits. **État transitoire dans la même pose** : entre 201320
et 201950, netz_eskalation_ketten porte le corps de 100050 + la ligne T17. 201950 rend ensuite le corps FINAL de 201910 + la ligne T17.
Poser les 16 d'un seul tenant, sans allumer de clé entre les deux.

**Inverses** (supabase/rollback/<n>_inverse.sql), dans l'**ordre inverse strict** : 201990, 201980, 201970, 201960, 201950, 201320,
201300, 201000, 200900, 200800, 200700, 200600, 200500, 200320, 200310, 200300. Des gardes 55000 refusent tout retrait hors ordre
(R1 201320, R2 201950, 200800, 200310 sous clé). Chaque garde a son banc : a16c-ausfuehren-marken, a16-verantwortung-motor,
a16c-inverse-gardes.
**Décision 108** : quatre inverses de l'INT5 (100000 — déjà posée en prod —, 200000, 200230, 200400) sont remplacés DANS l'int6 par une
version gardée. Ils refusent 55000 tant que le corps en place porte « -- lot T17 », « -- lot T1-greffe » ou « -- lot T14 », et ils passent
une fois les inverses de l'int6 joués. **Entre la pose de l'int5 et celle de l'int6, les inverses en vigueur sont ceux de l'int5 (sûrs :
aucune marque de l'int6 n'existe encore) ; à la pose de l'int6, ils sont remplacés par les versions gardées.**

### Après les migrations, avant toute clé
- **Edge `netz-vorschlaege` à REDÉPLOYER** (T15 S103 : supabase/functions/netz-vorschlaege/index.ts), après les migrations et avant
  `fuhrpark:fuehrerschein_d2_1204`.
- **pg_cron `netz-signal-digest`** (minutes 7, 22, 37, 52 → `select public.netz_signal_kanal_ticken()`) : posé par M3 APRÈS la clé
  `netz:signal_kanal_1204`, il ne fait pas partie de la migration (fiche netz-signal-kanal-1204).

### Clés (toutes absentes = AUS à la pose ; AUS = hier à l'octet) et ordre d'allumage
Chaque clé serveur est allumée avant sa clé client. Fiches : docs/schalter/*.md.
1. T0 `netz:geld_stufe1_1204` (int5) avant `netz:paie_schritt_1204` (sans T0, aucun effet) ; puis `netz:stufe3_vorschlag_1204`.
2. `netz:verteilung_1204` puis `zwilling:verteilung_1204` (T16 + 201980).
3. `netz:signal_einmal_1204` (T3) ; `netz:signal_kanal_1204` (T6b), puis le cron netz-signal-digest.
4. `zwilling:funktion_regler_1204` (T7, 200900) ; `zwilling:schritt_steuerung_1204` (T8, 201000).
5. `fuhrpark:fuehrerschein_d2_1204` (T15 / 201300) : après le redéploiement de l'edge.
6. `zwilling:eskalation_verantwortung_1204` (T17, 201320 + 201950).
7. `netz:schritt_ende_1204` (A5 + greffe ensemble ; exige `netz:motor_1201` AN), puis `zwilling:schritt_ende_1204` (201990).
**Ne s'allument PAS encore** :
- `zwilling:signal_regler_1204` (T6a, 200700 + 201960) : pas avant le lot T6a-bis (décisions 63 et 99 ; T6a-bis va dans l'int7,
  décision 111). Écrit dans docs/schalter/zwilling-signal-regler-1204.md.
- `netz:kunde_stufe3_1204` (200310) : pas avant la décision de la propriétaire et les 40 gestes A13.

### Points de relecture pour M3
- Condition 4 (T14) : le dernier corps du jumeau (netz_zwilling_verlauf) porte « -- lot T0 » et appelle la fonction auxiliaire
  netz_geld_stufe1_verlauf, qui porte « -- lot T0 » ET « -- lot T14 ». La condition est tenue par cette fonction auxiliaire (banc
  netz-t14-fusion-greffen ①). Question à M3 : cette forme vous convient-elle ?
- Aucun calcul de paie changé ; les marches Lohn restent ≤ 1 (bancs paie-schritt, verteilung 22023, t14 ④).

### Bancs (tête finale ; arbre de 775c8fa033 = b4e6ca90da)
- Passage léger p4l : **649 fichiers, UTC 6662 verts / 0 rouge / 24 sautés ; Berlin idem.**
- Passage lourd p4s (220 fichiers, b44c7c9b0a) et complément p4z sur la tête finale (68/68 ×2). Les rouges de p4s viennent tous de la
  lenteur ou des délais sous charge (deux passages en parallèle) ; rejoués --seul sur la tête finale : **Berlin 138/138 ; UTC 137/138, le
  dernier (verteilung Übernehmen 1029 ms) vert rejoué isolé UTC et Berlin.** Aucune borne relevée, aucune assertion retirée ni affaiblie.
- Mesures --seul de 230e947068 (58/58 ×2), avec G2 ≤ 700 ms : netz-eskalation-ablauf de nouveau vert dans p4s.
- Manifeste 0 écart (3168 acceptés) ×2 ; build 140 assets ; eslint 0 sur les 149 fichiers JS de l'int6 ; aucun lookbehind ajouté.
- Bancs propres à la pose : a16c-ordre-de-pose (ordre réel = numérique), a16c-inverse-gardes (décision 108), a16c-ausfuehren-marken
  (décision 96, R2), a16-verantwortung-motor (R1) : verts ×2.
### Rouges et écarts préexistants, nommés (aucun n'est introduit par l'int6)
- eslint, 2 erreurs dans des fichiers de la prod identiques à 36f731e830 : ln-format-browser.test.js l.272, sim5-teamleiter-nur-lesen.test.js l.51.
- Monde team-t2k : 25 bancs tagesbericht/*-pglite rouges au montage sur l'int5 f30288e3ac. Corrigé (b44c7c9b0a, décision 117, repris à
  l'identique dans l'int5).
- greffe-aus ① dépendait du jour (lage.heute) : corrigé par la décision 116.
- Bancs de mesure sensibles à la charge (t45 volume, geld-stufe1 ⑨, t2-starter ⑧, deckel ⑤, lernen ⑦, rejeu-reglage R2, verteilung,
  Chromium 90 s, kontrast-kopfzeile, echt-alles-woerter, schutz-erweitert) : rouges sous charge seulement, verts seuls.
- eslint du dépôt entier : 448 problèmes préexistants, hors périmètre (B9).


## Décision 120 (M40-G6)

**Branche `m10/a-integration-6-1204` @d78e40c894** (poussée sans force depuis 775c8fa033, base inchangée au ls-remote), 2 commits
`M40-G6 <m40@bus>`, sans attribution ; rien posé, ni PR, ni main. Fenêtre M40-RCB devenue M40-G6 : n'a écrit ni l'int6 ni sa relecture.
Deux commits et non un : M40 l'a demandé (D57), pour séparer les gardes des bancs de lot.

### 1. Gardes — 537bb1d787
En tête de chaque inverse, avant tout DDL et avant la garde de clé, même forme que la décision 108 (bloc `do $g120$`, 55000,
message « … lignes de l'intégration 6 (jouer d'abord ses inverses) ») ; sans marque : comme hier.
| inverse (int5) | fonction lue | marques (celles de R17, A/relecture-int6.md R1) | qui les pose dans l'int6 |
|---|---|---|---|
| 20261204100050⁻¹ | netz_motor_ticken | « -- lot T17 », « -- lot T1-greffe » | 201950, 201990 |
| 20261204201900⁻¹ | netz_eskalation_ketten | « -- lot T17 » | 201320, 201950 |
| 20261204201910⁻¹ | netz_eskalation_ketten | « -- lot T17 » | 201320, 201950 |
Complétude vérifiée : dans l'int6, ticken n'est reposé que par 201950 et 201990, ketten que par 201320 et 201950 (« -- lot T14 » ne touche
aucune de ces deux fonctions). Scripts de rollback seulement, jamais joués à la pose.

### 2. Banc frère `src/lib/zwilling/__tests__/g6-inverse-gardes-1204-pglite.test.js` (PGlite, chaîne entière, clés absentes)
- ① chaque inverse joué hors ordre → 55000 (« intégration 6 »), corps inchangé ;
- ② les **34 inverses** (int6 puis int5, ordre inverse strict de la pose, POSE-DEUX-COMPTES §5) passent ; les 3 fonctions ne portent plus
  de marque ; **toutes les fonctions publiques** (nom, arguments, résultat, corps, config, definer, volatilité) = celles du **monde SANS**
  (`weltAufbauen({ ohne: les 34 })`), à l'octet ;
- ③ re-aller (les 34 migrations dans l'ordre de pose) → chaque fonction publique = celle d'avant, à l'octet.
| | UTC | Europe/Berlin |
|---|---|---|
| base 775c8fa033 (sans garde) | **3 rouges ①** (« promise resolved instead of rejecting » : les 3 inverses passent), ② vert | idem |
| tête d78e40c894 | **4/4** | **4/4** |

### 3. Bancs de lot — d78e40c894
Deux bancs jouaient ces inverses dans un monde qui contient l'int6 ; avec la garde seule, ils rougissent (R17 l'annonçait) :
- **netz-eskalation** (100050⁻¹) : le monde du lot, `ohne: [201950, 201990]`. C'est le précédent A16c de la décision 108 : une ligne,
  assertions inchangées.
- **netz-eskalation-deckel** (201900⁻¹) : le monde du lot faisait rougir l'assertion ① (`T17M`, tiré du fichier 201950). **Choix B (M40, D57)** :
  le monde complet est inchangé, et la base joue **201990⁻¹ puis 201950⁻¹ avant 201900⁻¹** (base, mesures, ⑥, prérequis), dans la même
  transaction annulée. Raison : la règle absolue interdit de changer la valeur attendue d'une assertion (le choix A le faisait) ; B ne fait
  que défaire les lots dans l'ordre de pose, ce que la garde 120 impose (sens de la décision 108). Assertions et bornes inchangées.
  En-tête du banc : « décision 120 : inverses joués dans l'ordre de pose, la garde refuse le hors-ordre ». M10 peut revenir sur ce choix.

Temps de deckel ⑤ (ms, meilleur de 3 / de 2 ; bornes inchangées : passage_an_plafond_* < 1000, lecture_plafond_* < lecture_sans_plafond_13) :
| mesure | avant UTC | après UTC | avant Berlin | après Berlin |
|---|---|---|---|---|
| lecture_plafond_13 | 47,5 | 47,5 | 38,8 | 38,5 |
| lecture_plafond_pire | 62,9 | 64,4 | 52,8 | 52,1 |
| lecture_sans_plafond_13 (base) | 315,9 | 398,6 | 324,8 | 311,1 |
| passage_aus | 538,9 | 570,2 | 458,4 | 565,3 |
| passage_an_plafond_13 | 385,5 | 384,5 | 393,6 | 468,7 |
| passage_an_plafond_pire | 529,4 | 513,7 | 543,0 | 611,8 |
| passage_an_sans_plafond_13 (base) | 733,8 | 801,3 | 800,0 | 901,7 |
Aucune borne dépassée, aucune relevée. Les mesures plafonnées ne dépendent pas de la base ; les écarts restent dans le bruit d'une machine
partagée (passage_aus, sans base, varie aussi de 459 à 570).

Les 14 fichiers de lot qui jouent ces inverses (+ le banc frère), `--maxWorkers=1`, flock :
| fichier | base UTC | base Berlin | garde seule UTC | après UTC | après Berlin |
|---|---|---|---|---|---|
| netz-eskalation-1204-pglite | 14/14 | 14/14 | **11/14** | 14/14 | 14/14 |
| netz-eskalation-deckel-1204-pglite | 12/12 | 12/12 | **6/12** | 12/12 | 12/12 |
| netz-eskalation-ablauf-1204-pglite | 18/18 | 18/18 | 18/18 | 18/18 | 18/18 |
| netz-verantwortung-1204-pglite | 12/12 | 12/12 | 12/12 | 12/12 | 12/12 |
| vertretung-pglite | 24/24 | 24/24 | 24/24 | 24/24 | 24/24 |
| zwilling-verantwortung-1204-gleich-pglite | 9/9 | 9/9 | 9/9 | 9/9 | 9/9 |
| zwilling-eskalation-1204-gleich-pglite | 10/10 | 10/10 | 10/10 | 10/10 | 10/10 |
| zwilling-signal-schwelle-1204-gleich-pglite | 10/10 | 10/10 | 10/10 | 10/10 | 10/10 |
| netz-motor-2-1201-pglite | 11/11 | 11/11 | 11/11 | 11/11 | 11/11 |
| netz-motor-3-1201-pglite | 9/9 | 9/9 | 9/9 | 9/9 | 9/9 |
| netz-zwilling-verlauf-g2-t0-1204-pglite | 8/8 | 8/8 | 8/8 | 8/8 | 8/8 |
| a16-verantwortung-motor-1204-pglite | 4/4 | 4/4 | 4/4 | 4/4 | 4/4 |
| a16c-inverse-gardes-1204-pglite | 4/4 | 4/4 | 4/4 | 4/4 | 4/4 |
| a16c-ausfuehren-marken-1204-pglite | 4/4 | 4/4 | 4/4 | 4/4 | 4/4 |
| g6-inverse-gardes-1204-pglite (neuf) | 3 rouges ① | 3 rouges ① | — | 4/4 | 4/4 |
(« garde seule » = gardes posées, bancs de lot pas encore adaptés. Le même passage en Berlin a donné les mêmes 9 rouges dans les mêmes
2 fichiers, mais il a tourné en partie pendant ma modification des bancs : je ne compte que l'UTC dans cette colonne.)

Contrôles : eslint 0 sur les 3 fichiers de banc touchés (une erreur `preserve-caught-error` corrigée avant le commit, banc rejoué
4/4 UTC et Berlin sur d78e40c894) ; aucune assertion retirée ni changée, aucune borne relevée, aucun `it.fails` ; migrations inchangées
(seuls des inverses), donc manifeste et build non concernés ; 0 secret, nom de personne ou donnée de paie.
Pour M3 : SHA de l'int6 = **d78e40c894** (la demande du §5 est à mettre à jour par M10) ; la relecture du delta 775c8fa033 → d78e40c894 ira à M40-R17.

## Fusion prod 08fbe1140e puis 92fc1205c6 (M40-P8)

**Branche `m10/a-integration-6-1204` @155f393566** (poussée sans force depuis d78e40c894, GO de R17 sur d78e40c894 reçu par M40),
**base prod 92fc1205c6** (m9/primaire-1205, qui contient 08fbe1140e = int5 86bb83e13b posée + régénération lauf4 de M3). 3 commits
`M40-P8 <m40@bus>`, sans attribution ; rien posé, ni PR, ni main.
| commit | quoi | conflits / choix |
|---|---|---|
| 829da700ac | merge 08fbe1140e | aucun conflit ; l'int5 86bb83e13b était déjà contenue ; 6 registres lauf4 de M3, que l'int6 ne touchait pas depuis 86bb83e13b → version de la prod (fusion automatique) |
| eae2147ed2 | merge 92fc1205c6 (D63) | aucun conflit ; 3 fichiers (src/styles/refonte/primaerKnopf.js, index.js, banc primaire-kontrast-browser) que l'int6 ne touche pas |
| 155f393566 | registres lauf4 régénérés (D61, voie D28) | voir ci-dessous |

### Registres lauf4 (D61) — 155f393566
Après la fusion, liens ⑦ et leser-anker-poser ⑬ étaient rouges (sur la prod nue 08fbe1140e, les mêmes bancs : 42/42 en Berlin). Cause :
le code de l'int6 (T7–T17) n'est pas dans les registres de la prod. Régénérés par leurs générateurs, sans retouche, TZ=Europe/Berlin :
`node scripts/v10/lauf4/liens.mjs` ; `node scripts/v10/lauf4/liens.mjs --plan` ; `node scripts/v10/lauf4/leser-anker-poser.mjs`.
Écart : tableau `liens` **identique** (6 784, aucun lien ajouté, retiré ni réécrit) ; `quellen.rpcTabellen` gagne les RPC de l'int6
(netz_funktion_last_*, netz_schritt_steuerung_*, netz_signal_kanal_*, netz_signal_regler_*, netz_stufe3_vorschlag*, netz_verantwortung_*,
netz_verteilung_*, netz_schritt_ende_*, netz_paie_schritt_klassen ; netz_leitung_entscheiden et netz_zwilling_verlauf lisent/écrivent
les tables neuves) ; serveur.fonctions 2305 → 2402, triggers 569 → 570 ; summe.lecteurs 291 672 → 301 861, sites 2 536 → 2 564,
ecrituresHorsPortes 418 → 446 ; ANKER-APP-A-POSER : data-anker littéraux 5 641 → 5 645 ; LIENS-PLAN : horodatage seul.
Générateurs relancés après la fusion de 92fc1205c6 : même sortie.

### Bancs (UTC ET Europe/Berlin, `--maxWorkers=1`, lourds sous flock)
| banc | UTC | Berlin |
|---|---|---|
| 14 fichiers de lot + g6-inverse-gardes (sur 829da700ac) | 153/153 | 153/153 |
| deckel ⑤ passage_an_plafond_pire (borne 1000, inchangée) | 787,9 ms | 557,1 ms |
| lauf4 entier (251 fichiers) | 2 221 + 2 rouges avant régénération | 2 402/2 402, 0 rouge (sur les registres régénérés) |
| liens + leser-anker-poser + kontrollen, registres régénérés | 42/42 | 42/42 |
| t12-etat-cible | 6/6 | 6/6 |
| db-manifest vergleich | 0 écart (3 168 acceptés) | 0 écart |
| tête 155f393566 : tous les audit-* + design.* (173 fichiers) | 1 282/1 282 | 1 282/1 282 |
| tête 155f393566 : primaire-kontrast-browser + liens + anker-poser + kontrollen + t12 | 60/60 | 60/60 |
| build (`vite build`) | 140 assets | — |
(Les 2 suites lauf4 banc-last et banc-spielen exigent Berlin et se refusent en UTC, comme prévu. Deckel ⑤ : R17 mesurait 738 ms UTC /
694 ms Berlin ; les écarts viennent de la machine partagée avec les bancs de C.)

### Clés à allumer après la pose (D64 ; la livraison reste AUS à l'octet, je n'allume rien)
Liste complète des clés de l'int6 (15) : relevée sur les entrées neuves d'ETAT-CIBLE, les fiches docs/schalter neuves et les lectures
`read_from` du code client neuf.
| clé | côté | lot / migration | dépend de |
|---|---|---|---|
| `netz:paie_schritt_1204` | serveur + client | T14 / 200300 (+201970) | `netz:geld_stufe1_1204` (int5) AN avant, sinon sans effet |
| `netz:stufe3_vorschlag_1204` | serveur + client | T14 / 200320 | `netz:paie_schritt_1204` |
| `netz:kunde_stufe3_1204` | serveur | T14 / 200310 | **NON ALLUMABLE** : décision de la propriétaire et les 40 gestes A13 manquent |
| `netz:verteilung_1204` | serveur | T16 / 200500 (+201980) | — |
| `zwilling:verteilung_1204` | client | T16 | `netz:verteilung_1204`, `tagesbericht:netz` |
| `netz:signal_einmal_1204` | serveur + client | T3 / 200600 | — |
| `netz:signal_kanal_1204` | serveur + client | T6b / 200800 | puis M3 pose le cron `netz-signal-digest` (minutes 7, 22, 37, 52) |
| `zwilling:signal_regler_1204` | serveur + client | T6a / 200700 (+201960) | **NON ALLUMABLE** : le lot T6a-bis manque (int7, décisions 63, 99, 111) |
| `zwilling:funktion_regler_1204` | serveur + client | T7 / 200900 | — |
| `zwilling:schritt_steuerung_1204` | serveur + client | T8 / 201000 | — |
| `fuhrpark:fuehrerschein_d2_1204` | serveur + client | T15 / 201300 | redéploiement de l'edge `netz-vorschlaege` d'abord |
| `zwilling:eskalation_verantwortung_1204` | serveur + client | T17 / 201320 + 201950 | `zwilling:eskalation_1204` (int5) |
| `zwilling:schritt_ende_1204` | client | T1-greffe / 201990 | `netz:schritt_ende_1204` (int5, allume A5 + la greffe ; exige `netz:motor_1201`) |
| `zwilling:kette_fusion_1204` | client seul | T12 | — |
| `zwilling:rejeu_global_1204` | client seul | G1-bis | `zwilling:rejeu_reglage_1203` et `tagesbericht:netz` (Leitung seule) |
Ordre (serveur avant client ; chaque clé avec cmp paie avant/après, par M3) : avant toute clé, migrations d'un seul tenant puis edge
`netz-vorschlaege` redéployée ; 1. `netz:geld_stufe1_1204` (int5) → `netz:paie_schritt_1204` → `netz:stufe3_vorschlag_1204` ;
2. `netz:verteilung_1204` → `zwilling:verteilung_1204` ; 3. `netz:signal_einmal_1204` ; `netz:signal_kanal_1204` puis le cron ;
4. `zwilling:funktion_regler_1204` ; `zwilling:schritt_steuerung_1204` ; 5. `fuhrpark:fuehrerschein_d2_1204` ;
6. `zwilling:eskalation_verantwortung_1204` ; 7. `netz:schritt_ende_1204` (int5) → `zwilling:schritt_ende_1204` ;
8. `zwilling:kette_fusion_1204`, `zwilling:rejeu_global_1204` (clients seuls, quand leurs prérequis sont AN).
Non allumables : `netz:kunde_stufe3_1204` (propriétaire + 40 gestes A13) ; `zwilling:signal_regler_1204` (T6a-bis, int7).
Ordre et conditions repris de « Prêt pour la pose » (A16c) et des fiches ; la liste est complétée par le relevé ci-dessus
(`zwilling:kette_fusion_1204` et `zwilling:rejeu_global_1204` n'y figuraient pas).

## Fusions de prod 2 (afd5b1e51c, lots 29 et 32, train19, train20, 29-bis), décision 132, D77, D78 (M40-P8) — tête **51df857101**

Prod du journal à la tête (VERROU-POSE LIBRE 12:25:14Z) : front **2a6dfe85c4** (train21) ; base + 20261205100700 (lot 29) +
100800 (lot 32) + 100000 (train19) + 100100…100500 et 100900…100920 (train20, lot 2 de M12) + 101100 (29-bis). Base de l'int6 : 506f54d137. Merge, jamais rebase ; un commit par étape.

### Commits, dans l'ordre
| commit | quoi |
|---|---|
| 58e5039756 | merge de la prod afd5b1e51c (M9 adac-speichern) — déjà poussé |
| 506f54d137 | lauf4 régénéré par les générateurs (D61) — déjà poussé. **Correction** : son message annonce « 125 valeurs » ; le décompte ne couvrait que les liens, les portes et tables de fuhrpark ont aussi bougé. Le registre reste celui des générateurs, sans retouche. |
| 089569cbf1 | **décision 132** : T15 ⑥ « tSpeichern pose les champs ADAC » — `toBe(false)` → `toBe(true)`, titre et commentaire citant afd5b1e51c. Seul ce cas change (à relire : c'est une assertion). L'en-tête du fichier (⑥ « n'envoie aucun champ ADAC ») n'a pas été touché (consigne : aucun autre changement) ; il décrit l'état d'hier. |
| ffe37bc2bd | merge du lot 29 (m10/netz-zurueck-garde-1205 @4291a90c71) |
| 21c92b8691 | merge du lot 32 (m10/netz-anwenden-zu-1205 @0c3bbd76e0) |
| 0d62fe7365 | merge de la prod 9e6fed5808 (train19) |
| 20f4e999ba | lauf4 régénéré (D61) : `TZ=Europe/Berlin node scripts/v10/lauf4/liens.mjs` ; `liens.mjs --plan` ; `leser-anker-poser.mjs` ; `kontrollen.mjs` — seuls LIENS-LAUF-4.json et LIENS-PLAN.json changent |
| c295f1b69e | **D77 (voie c)** : garde md5 de 20261204200140⁻¹ (b) et ordre de pose réel dans g6 ② + ④ neuf (a) |
| 790d2fd2cd | **D77 (a) étendue** (M3 10:24Z) : a1-t45-inverse-garde ③ et t45-bestand-niedrig-server ⑨ jouent 20261205100000⁻¹ juste avant 200140⁻¹ |
| 975195423d | merge de la prod c64e02ad4e (train20) |
| 7e0ea1f594 | lauf4 régénéré (D61, mêmes commandes) |
| 28dd85ce08 | merge du 29-bis (m10/netz-zurueck-garde-bis-1205 @cbff73f919, posé 6edf9df64a) |
| 6234d08a81 | **D78** : migration 20261205101300_fuhrpark_signal_regler_nach_lot2, son inverse, garde de 201960⁻¹ |
| d5ac5e2efe | **D78** : bancs (a16 ⑤, a16c, g6, vertretung, lot2-d7-d8-d10 de M12) |
| 9756f054fe | merge de la prod 2a6dfe85c4 (train21, front seul : un commentaire de M13 dans vertretung) |
| 51df857101 | lauf4 régénéré (D61, mêmes commandes) — **tête poussée** (`m10/a-integration-6-1204`, 506f54d137 → 51df857101, avance rapide) |

### Conflits (tous ajout / ajout, union D59 : la prod d'abord, puis l'int6 ; aucune ligne réécrite sauf la note c ; JSON valide ; aucun doublon)
- lot 29 : ETAT-CIBLE.json (1 + 11 entrées), ETAT-CIBLE.md (1 + 7 lignes), manifest-abweichungen.json `ausstehend` (100700 + 16 clés),
  netz-echt-alles-1202 (liste `ohne` + 100700 à sa place triée, commentaire du lot), vertretung-pglite (liste + 100700, idem).
- lot 32 : ETAT-CIBLE.json / .md — **une seule ligne** pour `zwilling:schritt_steuerung_1204` (DECISIONS-M40 l.197, note c de M3) :
  celle de T8 (20261204201000) gardée, plus une phrase sur le lot 32 (bemerkung du .json, fin de la ligne du .md) ; l'entrée du lot 32
  n'est pas reprise (sinon t12 rougit : doublon). vertretung-pglite : + 100800 trié.
- train19 : vertretung-pglite (+ 100000 trié) ; LIENS-LAUF-4.json / LIENS-PLAN.json pris côté prod dans le merge, puis régénérés (20f4e999ba).
- train20 : ETAT-CIBLE.json / .md (+ fuhrpark:glocke_lot2_1205, texte de la prod tel quel, après la ligne du lot 29 ; l'entrée du lot 32
  que porte le train20 n'est pas reprise, note c) ; vertretung-pglite (+ 8 migrations triées) ; LIENS-*.json côté prod, puis régénérés.
- 29-bis : ETAT-CIBLE.md (la ligne netz:zurueck_garde_1205 prend la version de la prod — l'int6 ne l'avait pas changée ; ligne du lot 32
  non reprise) ; manifest-abweichungen (ausstehend 100700 = version de la prod, + 101100) ; netz-echt-alles et vertretung (+ 101100 trié).

### Preuve 137
**(A) la tête contient la prod du journal** : 2a6dfe85c4 (train21, qui contient c64e02ad4e) et 6edf9df64a (29-bis) sont ancêtres (lots 29 et 32 aussi) ; `comm` des
migrations : 0 migration de prod absente de l'int6 ; 17 migrations de l'int6 absentes de la prod (les 16 de la pose + 101300, D78). Bancs refaits APRÈS la dernière fusion (tableau ci-dessous).

**(B) delta de prod × int6 — recouvrement NON VIDE : relecture indépendante obligatoire**
| delta de prod | touche | croisement avec l'int6 |
|---|---|---|
| afd5b1e51c (M9 adac-speichern) | src/modules/fuhrpark/repository.js (`adacSpalten`, tSpeichern écrit `fahrzeuge.adac / adac_nummer / adac_bis`), FuhrparkBereich.jsx, styles fuhrpark, 2 bancs m9 | **RECOUVREMENT** : le lot T15 de l'int6 (banc t15-adac-bis-spiegel, sonde docs/schalter/sonde-adac-bis-spiegel-1204.sql) et 20261204200120 (lot T4+T5, déjà en prod) supposent que la colonne `fahrzeuge.adac_bis` n'est écrite que par le miroir serveur (kvs_fuhrpark_fahrzeuge). Le navigateur l'écrit désormais aussi (deux écrivains : `adac === true` strict et date tronquée côté client, contre la normalisation du miroir — cf. ④ du banc T15). Décision 132 : ⑥ affirme le nouvel état ; ③ ④ ⑤ restent verts, mais la sonde et ④ ne voient pas le double écrivain. |
| lot 29 (20261205100700) | `netz_steuerung_zurueck` (redéfinie : corps de 000520 + bloc lot 29), `netz_zurueck_garde_an()` (neuve), clé `netz:zurueck_garde_1205` ; ETAT-CIBLE, manifeste, vertretung, netz-echt-alles | aucune migration de l'int6 ne redéfinit ni n'appelle `netz_steuerung_zurueck` (mentions en commentaire et dans un message d'erreur seulement) ; fichiers communs = registres et listes de bancs (union) — pas de recouvrement de code |
| lot 32 (20261205100800) | `netz_steuerung_anwenden` (redéfinie), lit la clé **de T8** `zwilling:schritt_steuerung_1204` et la fonction **de T8** `netz_schritt_steuerung_ende_katalog` | **RECOUVREMENT** : la clé et la fonction catalogue naissent dans l'int6 (T8, 201000). Dans l'int6, allumer la clé allume aussi la fermeture du lot 32. Banc netz-anwenden-zu-1205 vert dans l'int6 (UTC et Berlin). |
| train20 c64e02ad4e (100100…100500, 100900…100920) | fuhrpark_adac_ticken, material_miete_ende_ticken, **_fz_fs_soll, _fz_fs60_soll** (100200, D3), material_bestand_ticken (100300, 100400, 100500), fuhrpark_fs60/tuev60_ticken (100900, 100920), **_fz_tuev_soll, _fz_tuev60_soll** (100910, D8) ; clé fuhrpark:glocke_lot2_1205 | **RECOUVREMENT** : 201960 (T6a) redéfinit les mêmes 4 _fz_* depuis les mêmes bases → **D78** ; material_bestand_ticken → garde D77 de 200140⁻¹ (elle refuse aussi tant que 100500 → 100300 ne sont pas inversées) |
| 29-bis 6edf9df64a (20261205101100) | netz_steuerung_zurueck (nouveau corps e005ec49…), inverse de 000520 | aucun objet commun : aucune migration de l'int6 ne redéfinit ni n'appelle netz_steuerung_zurueck |
| train19 9e6fed5808 (20261205100000) | `material_bestand_ticken` (redéfinie, née en 200140 de l'int5), clés `glocke:keine_auferstehung_1064`, `material:bestand_niedrig_server_1204` ; material/todo repository, serverErinnerung, bancs m12/m13 | aucune migration de l'int6 ne touche material/todo ; **mais** la chaîne d'inverses de l'int5 (g6 ②) effaçait le corps de 100000 → **D77** (ci-dessous) |

**(C) md5 des corps de base** (md5(prosrc) dans le monde prod du journal : migrations de 2a6dfe85c4 + 101100 ; et
après l'int6). Fonctions redéfinies par les 17 migrations de l'int6. Script : PGlite, `DECOR` + `spielen` de `_pglite-dekor.js`, une
fois sans les 17 migrations, une fois avec. C'est ce calcul qui a montré le recouvrement D78 : les bases attendues de 201960
(f2d28c96…, 0725754a…, c079743c…, b32491de…) ne sont plus celles de la prod (corps de M12 : 1568457f…, 8a37bec8…, 763d7d9b…, 3d330714…).
| fonction (signature) | redéfinie par | md5 corps de base attendu (prod 2a6dfe85c4 + migrations du journal) | md5 corps après l'int6 |
|---|---|---|---|
| `netz_motor_schutz(text,integer,text)` | 20261204200300 | `af400dcf292b292f6422fb9b890239ab` | `06f428a26ac959fa6271d967346ac7b2` |
| `netz_motor_stufe(text,text,integer,text,boolean)` | 20261204200310 | `7c09534ed03fe6d290bce0d868b86b2b` | `1c8ab176ba5eff17db7eafe08e8d8eb3` |
| `netz_geld_stufe1_verlauf(text)` | 20261204200310 | `e5540b7fd0969ef4ab6cfee60df51442` | `c41e674572475bff346fd13e2565cf4e` |
| `netz_motor_ausfuehren(uuid,text)` | 20261204200800, 20261204201950 | `7b7852ee24002faae1833c3a179f1126` | `b8cbf28cd18715de5d4062f760acc61a` |
| `netz_eskalation_ketten()` | 20261204201320, 20261204201950 | `e2c65330be9f305214d8e1d575f9143c` | `c0b9d7b1ead5c82f29ca0b86d19e0b94` |
| `netz_motor_ticken()` | 20261204201950, 20261204201990 | `9052297d7142bd554d4a645170427897` | `e40c5c105ef6fa62b9e7b49a985de773` |
| `_fz_tuev_soll(jsonb,timestamp with time zone,boolean)` | 20261204201960, 20261205101300 | `1568457f22668be738d441f117be44dd` | `4ed5b3e75e1e6b70d9aee71633a62f80` |
| `_fz_tuev60_soll(jsonb,timestamp with time zone)` | 20261204201960, 20261205101300 | `8a37bec80ed978b0b0372cd9dabfae39` | `9fad6b6850676f580164c65448919523` |
| `_fz_fs_soll(jsonb,jsonb,timestamp with time zone)` | 20261204201960, 20261205101300 | `763d7d9b80867c79edf2e04cbe681e0c` | `99cfd02e942514fdc228cd39d00430b2` |
| `_fz_fs60_soll(jsonb,jsonb,timestamp with time zone)` | 20261204201960, 20261205101300 | `3d3307141e0f334e3c5b9d8bb32ff427` | `fbdcb3f8e8f1dae4fda9015822883757` |
| `netz_motor_stufe_setzen(text,text,text,integer,text)` | 20261204201970 | `c1c406918a5a895f309b3235f59de1e6` | `7e49d327fa8595487d21eee3a3d920fd` |
| `netz_motor_fakt_da(text,text,jsonb)` | 20261204201990 | `88be513b4f024a31cc8474c3021e1959` | `f00664d4878326b666f9b1c019650a11` |
| `netz_motor_aktion_anlegen(text,text,uuid,uuid,text,integer,text,text,integer,text,boolean)` | 20261204201990 | `186b6c06b0d5569c26d26032e0a577f7` | `e014f172677844e5d3d8daedaa1e1f70` |

### D77 (M3 10:22Z et 10:24Z) — g6 ② et la garde de 200140⁻¹
Constat : après le train19, g6 ② rougissait (2251 fonctions contre 2252) — 20261205100000 (prod, posée ENTRE l'int5 et l'int6)
redéfinit `material_bestand_ticken` ; 200140⁻¹ (int5) la `drop` et effaçait donc aussi ce corps.
- (b) `supabase/rollback/20261204200140_material_bestand_niedrig_server_inverse.sql` : bloc `$g_d77$` après la garde de clé —
  55000 tant que `md5(prosrc)` de `material_bestand_ticken(timestamptz)` ≠ `941feaa8110d330275720c205f29c491` (corps de 200140) ;
  le message renvoie aux inverses plus récents (100000 ; plus tard 100500 → 100300). Fonction absente : passe. Rollback jamais
  joué d'office, aucune migration réécrite.
- (a) g6 ② : `POSE_REEL = int5, 20261205100000, int6` (monde SANS aussi sans 100000 ; 100000⁻¹ entre l'int6 et l'int5 à rebours ;
  re-aller dans cet ordre) ; ④ neuf : refus 55000 avec 100000 posée (corps inchangé), passage après 100000⁻¹ (md5 = celui de 200140),
  puis fonction tombée. Ajout seul (seule ligne retirée : `const POSE`, remplacée par `POSE_REEL`), aucune borne.
- (a) étendue à l'int5 : a1-t45-inverse-garde ③ (200140⁻¹ sans 100000⁻¹ → 55000 = la garde mord ; puis 100000⁻¹ passe ; puis
  200140⁻¹ passe comme hier) ; t45-bestand-niedrig-server ⑨ (`rb(100000⁻¹)` entre 200150⁻¹ et 200140⁻¹). Aucune assertion changée.
À signaler à M12 / M3 : tout lot qui redéfinit `material_bestand_ticken` (lot 2 de M12 : 100300, 100500) doit avoir son inverse joué
avant 200140⁻¹ — la garde md5 le refuse sinon.

### D78 (M3 11:40Z et 11:55Z) — 201960 × lot 2 de M12
- `20261205101300_fuhrpark_signal_regler_nach_lot2.sql` : les 4 corps de M12 à l'octet + les lignes « -- lot T6a » de 201960 à l'octet
  (fusion à trois voies des prosrc base / 201960 / M12, ajouts seuls ; contrôle : corps posé = M12 + exactement les lignes T6a).
  Point de contact unique : _fz_fs60_soll, palier 60 — la ligne T6a précède le bloc D3 (accord de M3). Garde en tête : chaque corps =
  M12 **ou** celui posé par 201960 (en pose réelle, 201960 passe juste avant ; accord de M3), sinon 55000 et rien n'est écrit.
  md5 posés : _fz_tuev_soll 4ed5b3e7…, _fz_tuev60_soll 9fad6b68…, _fz_fs_soll 99cfd02e…, _fz_fs60_soll fbdcb3f8….
- Inverse : 55000 sous zwilling:signal_regler_1204 AN ; sinon les 4 corps de M12 à l'octet.
- 201960 inchangée ; son inverse refuse 55000 tant qu'un des 4 corps porte un md5 posé par 101300.
- **Pose réelle (pour §5)** : M3 pose 201960 puis 101300 dans la même fenêtre, l'une juste après l'autre (quelques secondes ; clés AUS :
  aucun effet visible entre les deux).
- Bancs, ajouts seuls : a16 (①–④ dans un monde sans 100200 / 100910 / 101300 ; ⑤ neuf dans le monde entier), a16c-ordre-de-pose
  (INT6_NACH = 101300), g6 (POSE_REEL avec train20 et 101300), vertretung (+101300), et le banc de M12 lot2-d7-d8-d10 (son monde sans
  101300, accord de M3 11:55Z ; M12 + T6a sont jugés par a16 ⑤).

### Bancs sur **51df857101** (UTC ET Europe/Berlin, `--maxWorkers=1`, lourds sous flock, variables factices D70)
| banc | UTC | Europe/Berlin |
|---|---|---|
| fuhrpark (T15, TÜV, Führerschein, ADAC, Fahrzeug : tous les fichiers de test dont le nom les cite) | 1597/1597 (206 fichiers) | 1597/1597 (206 fichiers) |
| lots de l'int6 + g6 + a16 / a16c (D78) + a1-t45 / t45 (D77) + lots 29, 29-bis, 32 + m12 (fs-datum, lot2-d7-d8-d10, bestand) + m13 + scans paie p4/p6 + vertretung + netz-echt-alles | 330/331 (32 fichiers) | 330/331 (32 fichiers) |
| netz-steuerung (pglite + écrans, hors navigateur) | 47/47 (10 fichiers) | 47/47 (10 fichiers) |
| audit-* + design.* | 1283/1283 (173 fichiers) | 1283/1283 (173 fichiers) |
| t12-etat-cible | 6/6 (1 fichiers) | 6/6 (1 fichiers) |
| lauf4 entier | 2223/2223 (251 fichiers) | 2402/2402 (251 fichiers) |
| build (`vite build`, variables factices D70) | 140 assets ; grep des 4 valeurs réelles dans dist/ : 0 fichier chacune | — |
| db-manifest vergleich | 0 écart (3 170 acceptés) | 0 écart (3 170 acceptés) |

Le seul rouge, **t45-bestand-niedrig-server ⑦** (« 2 000 articles, 10 000 mouvements : < 1 s ») : 1 081 ms (UTC) et 1 021 ms (Berlin)
pour une borne de 1 000 ms, dans la grande file des lots (32 fichiers lourds sous PGlite). Rejoué seul, fichier entier : **vert 8 fois
sur 8**, 11/11 à chaque fois — 2 × UTC et 2 × Berlin sur l'int6, 2 × UTC et 2 × Berlin sur la prod pure 2a6dfe85c4 (worktree détaché).
La fonction mesurée (material_bestand_ticken) n'est redéfinie par aucune migration de l'int6 (corps du train20). Charge de la machine ;
banc et borne non touchés. Les 2 p029 ADAC (rev-fuhrpark, zero-ouv), rouges par délai dépassé dans la grande file fuhrpark UTC lors des
tours précédents, sont verts dans ce tour (UTC et Berlin) et seuls (2/2 en UTC sur l'int6 et sur C). Les 4 suites lauf4 qui exigent
Berlin (banc-befunde, -doublon, -last, -spielen) s'arrêtent en UTC comme prévu ; 0 test rouge.

### D70 (écart et correction)
Mes builds du 05.12 avant D70 (p8i6c, C-fin) avaient tourné sans fixer les 4 variables : un domaine réel était dans dist/ (jamais
commité ; dist/ supprimés à la racine, dans l'int6 et dans C). Depuis : chaque build fixe les 4 variables à des valeurs factices
(bank.supabase.co), et un grep des 4 valeurs réelles sur dist/ donne 0 fichier (affiché sans la valeur).

### Clés à allumer après la pose (D64 ; mise à jour ; je n'allume rien)
Les 15 clés et l'ordre de la section précédente restent valables, avec trois points :
- `zwilling:signal_regler_1204` (T6a, toujours NON ALLUMABLE : T6a-bis manque) : ses lignes vivent désormais dans 101300 sur les
  corps de M12 ; l'allumer plus tard ne touche pas aux blocs D3/D8 de `fuhrpark:glocke_lot2_1205`.
- `zwilling:schritt_steuerung_1204` (T8) : depuis le lot 32 (en prod), l'allumer ferme AUSSI la voie directe
  `netz_steuerung_anwenden` aux conditions de fin hors catalogue de T8 (fiche docs/schalter/netz-anwenden-zu-1205.md). Elle ne
  doit donc s'allumer qu'avec l'int6 posée (le catalogue vient de T8 ; sans lui, toute condition de fin neuve est refusée).
- `netz:zurueck_garde_1205` (lot 29) est déjà AN en prod (journal 08:09:35Z) ; aucun effet nouveau de l'int6 sur elle.

## Correction K1-1 et fusions de prod 3 (M40-P8, 05.12 ~14:35–17:08Z) — tête 08003c70d5

Base : 51df857101 (relue par K1 : NON, constat bloquant K1-1, travail/M40/REVUE-K1-int6.md). Merges seulement, aucun rebase, aucun force-push.

### 1. K1-1 (décision de M3, 14:35Z) : la garde de 201960⁻¹ prend la vraie forme D77 b
- `supabase/rollback/20261204201960_fuhrpark_signal_regler_waechter_inverse.sql`, voie (a) de M3 (14:46Z), commit 22d5e1f817. Le bloc `$g_d78$` fait un contrôle global AVANT toute écriture : si une des 4 `_fz_*` manque, ou ne porte aucun des DEUX corps admis POUR ELLE, 55000 et rien n'est écrit. Les deux corps admis :
  - celui que 201960 a posé (3084f477…, 4b18b35e…, 7caa3ef6…, ae0e140d…) : l'inverse fait son travail ;
  - celui que l'inverse rend lui-même (f2d28c96…, 0725754a…, c079743c…, b32491de…) : il réécrit les mêmes octets, donc il reste rejouable ; a16 ④ est inchangé et vert.
  Tout autre corps déclenche 55000 : M12, 101300 ou un corps inconnu. Les md5 viennent des FICHIERS de migration (201960 ; 20261130020000, 200100, 20261130160100, 200110) ; la provenance est en commentaire.
  L'ancienne garde (« md5 ∈ corps de 101300 ») laissait passer après 101300⁻¹ et remettait les corps d'avant M12 : D3 et D8 du lot 2 de M12 étaient effacés sans bruit, alors que la clé est AN en prod.
- **201960⁻¹ ne réécrit QUE ces 4 fonctions** (aucun autre objet : 4 `create or replace function`, plus la garde de clé et la garde D78). C'est ce qui justifie la suite de la chaîne à rebours : un refus de 201960⁻¹ ne laisse aucun autre objet de 201960 en place.
- Banc **a16 ⑤**, dernier cas : assertion changée et RENFORCÉE, acceptée par M3 (16:04Z, point 1, d'après inbox/M3/20261205T150723Z-K1-voie-a-deux-points.md). Après INV2 (101300⁻¹), 201960⁻¹ doit REFUSER 55000, et les 4 md5 de M12 rester inchangés, marques D3/D8 comprises. Hier, ce cas exigeait « 201960⁻¹ passe », c'est-à-dire le défaut. Un **mutant** à l'ancienne garde fait tomber la vérification.
- Banc **a16 ⑤**, cas neuf de la voie (a), conditions de M3 de 14:46Z :
  - posé ×4 → l'inverse passe et rend ;
  - rendu ×4 → il passe sans changer un octet ;
  - **mélange** (`_fz_tuev_soll` au corps 201960, `_fz_fs_soll` au corps M12) → 55000, les 4 md5 inchangés ;
  - corps « rendu » de `_fz_tuev_soll` posé dans `_fz_fs_soll` (**corps d'une autre fonction**) → 55000 ;
  - **mutant « tout corps »** (garde toujours vraie) : il laisse passer le mélange et efface M12 après 101300⁻¹, donc la vérification tombe.
  ①–④ ne changent pas : leur monde est sans M12, donc 201960⁻¹ y passe.
- Banc **g6 ② et ④** (lecture confirmée par M3, 14:37Z) : dans la chaîne à rebours de l'ordre réel, 201960⁻¹ est exigé en REFUS 55000 à sa place, juste après 101300⁻¹, avec les 4 corps inchangés, puis la chaîne continue. 100910⁻¹ et 100200⁻¹ (train20) rendent ensuite les corps d'avant M12.
  - Par ajout (c98aad1ddf, M3 16:04Z, ordre de retrait réel) : après le train20 et avant 100000⁻¹, ② rejoue 201960⁻¹. Il PASSE sans changer un octet.
  - PROD_ZWISCHEN reçoit 102200, 100930 et 100940, posés avant l'int6 ; 100940 redéfinit `_mat_miete_soll`, née dans l'int5 (200130).
  - Le monde SANS et le re-aller restent exigés à l'octet.

### 2. Fusions de prod (D67, chacune dans un commit à part)
- **5cdaf24f27**, prod du journal 8de73ed3ef (train22 e3873c04c0 + train23, lot 3 de M12 : 100930, 100940). 5 conflits, union D59, la prod d'abord :
  - ETAT-CIBLE.json : entrée `fuhrpark:glocke_lot3_1205` recopiée telle quelle, indentation de la prod comprise, après celle du lot 2 ;
  - ETAT-CIBLE.md : même ligne, même place ;
  - vertretung NACH : + 100930 et 100940 ;
  - LIENS-* : version de la prod, puis régénération (D61).
- **3e5f9d0d78**, lot Admin `m10/zwilling-admin-voll-1205` @9544f12474 (posé : 20261205102200 seule, front inchangé). 4 conflits, union D59 :
  - ETAT-CIBLE.json et .md : `zwilling:admin_voll_1205` après le lot 3 ;
  - manifeste `ausstehend` : + 102200 après 101100 ;
  - vertretung : + 102200.
- **08003c70d5** : registres lauf4 régénérés par leurs générateurs (D61), sans retouche.

### 3. Preuve 137
- **(A)** La prod du journal (front 8de73ed3ef ; base + 100700 + 100800 + 100000 + 100100…100500 + 100900…100940 + 101100 + 102200) est contenue : 8de73ed3ef et 9544f12474 sont ancêtres de la tête. Les bancs ci-dessous ont été refaits après ces fusions.
- **(B)** Delta de prod depuis 51df857101 : le train22 (fichiers du 29-bis, identiques à l'octet), le lot 3 (`fuhrpark_fristen_ticken`, `_mat_miete_soll`) et le lot Admin (`tagesbericht_dialog_gf`). Aucune migration de l'int6 ne redéfinit ces 3 fonctions. **Recouvrement NON VIDE par appel** : 100930 (`fuhrpark_fristen_ticken`, sous `fuhrpark:glocke_lot3_1205`) appelle `public._fz_fs_soll(v_fp, v_v, p_jetzt)`, redéfinie par 101300. Sous la clé lot 3, sans maDokumente, elle reçoit v_v = {"maDokumente": []}. → nouveau banc de composition **a16e** (§4), **à relire par K1**.
- **Train24** (en prod depuis 16:41Z : front 4673c252db, + 20261205112300 et les fichiers Admin) : M3 le fusionne à la pose (16:50Z), sans nouveaux bancs demandés. Grep fait : 112300 ne crée qu'une fonction neuve, `tagesbericht_mein_zwilling_lesen`, et ne cite aucune `_fz_*`, ni aucune fonction de 201960, de 101300, du lot 3, de 102200 ou de C. Aucune tête (int6, C, B) ne nomme cette fonction. Recouvrement vide.
- **(C)** Pas de nouvelle fonction redéfinie par l'int6. Les md5 de base des 13 fonctions ne changent pas : le lot 3 et le lot Admin ne touchent aucune d'elles.

### 4. Banc de composition 100930 × 101300 (demande de M3, 14:35Z) — `src/__tests__/m10-t45/a16e-komposition-lot3-signal-regler-1205-pglite.test.js`
- Conditions : monde entier ; `fuhrpark:glocke_lot2_1205` AN comme en prod ; l'ancienne fiche seule (pas de maDokumente) ; données inventées.
- ① Corps en place : `fuhrpark_fristen_ticken` = 100930 (qui appelle bien `_fz_fs_soll(v_fp, v_v, p_jetzt)`) ; les 4 `_fz_*` = 101300, avec les marques D3/D8 et T6a.
- ② lot3 AUS / T6a AUS, puis lot3 AUS / T6a AN : « ohne_verwaltung », aucune cloche fz-fs.
- ③ lot3 AN / T6a AUS : l'ancienne fiche sonne aux paliers 30, 7 et 30, avec la date en JJ.MM.AAAA (D3).
- ④ lot3 AN / T6a AN, seuils standard : aucune erreur ; le résultat du tick, `_fz_fs_soll(fiche, {"maDokumente": []})` et les cloches écrites sont identiques à lot 3 seul.
- ⑤ lot3 AN / T6a AN, seuils réglés 90/25/10 « hoch » : palier et priorité réglés (28 j sort du palier 30), D3 présent ; sous T6a AUS, le réglage est ignoré.
- ⑥ D8 (TÜV sans Kennzeichen → « Fahrzeug »), sous T6a AN comme AUS.
- Résultat : 8/8 en UTC (seul) ; vert dans le groupe des lots, en UTC et en Berlin (§5).

### 5. Bancs sur 08003c70d5 (UTC PUIS Europe/Berlin, `--maxWorkers=1`, un groupe à la fois sous `flock /tmp/banc.lock`)
| groupe | UTC | Berlin |
|---|---|---|
| fuhrpark (685 fichiers : fuhrpark, tuev, fuehrerschein, adac, fahrzeug, T15) | 1612/1612 | 1612/1612 |
| lots : bancs de l'int6, D77/D78, a16 (⑤ voie a), **a16e (composition)**, g6, a16c, lot2-d7-d8-d10, fs-datum, **lot3-serveur**, **lot3-d9-matziel**, l6-v2-fuhrpark-tick, **zwilling-admin-voll**, dialog, tagesbericht-basis, vertretung, netz-*, t45, doppelglocke, bestand M12 | **456/456** | **456/456** |
| netz-steuerung | 47/47 | 47/47 |
| audit-* + design.* | 1284/1284 | 1284/1284 |
| t12-etat-cible | 6/6 | 6/6 |
| lauf4 | 2223 verts, 0 test rouge ; 4 fichiers refusent l'UTC par construction | 2402 verts, 5 sautés, 0 rouge |
- t45-bestand ⑦ (borne de 1000 ms), rouge de charge sur la tête précédente : vert dans les deux passes.
- Manifeste `db-manifest.mjs vergleich` : **0 écart** (3172 acceptés), en UTC et en Berlin.
- md5 de base : 13 signatures redéfinies, comme avant (le lot 3 et 102200 n'en touchent aucune).
- Build avec les 4 `VITE_SUPABASE_*` factices (D70) : rc=0, **140 assets** ; grep des 4 valeurs réelles dans dist/ : 0, 0, 0, 0. dist/ supprimé, rien de commité.

### 6. Pour la pose (§5) — K1-2 et K1-10
- **201960 puis 20261205101300, l'une juste après l'autre, dans la même fenêtre %15 (minutes 2 à 13), hors de 4 h et 5 h UTC** (crons `fuhrpark-*`).
- Si 101300 échoue : la rejouer tout de suite après correction. **JAMAIS 201960⁻¹ seule.** Pour remettre M12 en attendant, rejouer 100200 et 100910.
- **Ordre de retrait réel** (M3, 16:04Z) :
  - **retrait de l'int6 seule** : 101300⁻¹, et c'est tout. 201960⁻¹ n'est PAS joué : M12 est déjà l'état d'avant 201960. S'il était joué, il refuserait 55000, sans rien écrire ;
  - **retrait jusqu'avant le train20** : 101300⁻¹, puis 100910⁻¹ et 100200⁻¹ sous leurs clés (`fuhrpark:glocke_lot2_1205` éteinte d'abord), puis 201960⁻¹. Ce dernier ne passe que si les corps sont ceux qu'il rend, ce qui est le cas ici ;
  - 200140⁻¹ : D77, inchangé (100500 → 100300, puis 100000 d'abord).

### Clés à allumer après la pose
Liste et ordre inchangés (integration-6.md, « Clés à allumer »), toutes AUS à la pose ; je n'allume rien. Deux précisions :
- **`zwilling:schritt_steuerung_1204` (K1-10)** reste AUS. Elle ne s'allume qu'après la vérification par la propriétaire de `netz_schritt_steuerung_ende_katalog()`. *(Levé par la propriétaire le 05.12 à 18:45Z : voir la section « Fusion du train25 (K1-14) », « Clés à allumer ».)*
- `zwilling:signal_regler_1204` et `fuhrpark:glocke_lot3_1205` peuvent être AN ensemble : la composition est prouvée par a16e (§4).


## Fusion du train25 (K1-14) — M40-P8, 05.12 ~18:00–19:45Z — tête f7dcc0fc8d
Base : 08003c70d5. K1 a levé K1-1, K1-12 et K1-13 (inbox/M3/20261205T171937Z). Il restait K1-14 : la prod a avancé (train24 4673c252db), et sa fusion donne des conflits de CODE. M3 demande de fusionner la tête du train25, `m3/train25-1205` @**9a974c34a3** : elle contient 4673c252db, M13 e2, NZ berichte-leer, B et le lot 4 de M12. Merges seulement.

### 1. Commits
| commit | objet |
|---|---|
| 7ab27d7bbb | fusion de 9a974c34a3 : 2 conflits de code, résolus en gardant les deux intentions ; registres en union D59 par clé ; lauf4 côté prod |
| 7c8a8ec6c8 | règle de M9 (int7 01ac8f7301, relayée par M3) : 4e « ✖ » par netzIc |
| f7dcc0fc8d | lauf4 régénéré par les générateurs (D61) |

### 2. Conflits de code (lot M9 « So entscheidet das Netz » face à l'int6)
- **NetzCockpit.jsx** : le fichier fusionné = la prod 9a974c34a3 plus les seuls ajouts de l'int6 (vérifié par diff).
  - Ajouts de l'int6 : signature de `WasWaereKarte` avec `lastRepo = null` (T7, décision 14), et les cartes T12, T14, T16, T17, t6b.
  - De M9 : `const S = stil();` en tête de WasWaereKarte, NetzCockpit, HilfeBlatt et MessungKarte, netzIc, `(li ? STUFEN_KLAR : STUFEN)`.
- **NetzRegelTest.jsx** : règle de M9 (identique à int7).
  - Le mode premium `glob` de l'int6 (`P = glob ? SG : S`, LinienIcon) est gardé tel quel.
  - Hors glob, les emoji passent par `netzIc(…, li)` :
    - 🧪 dans l'en-tête ;
    - ⏳/▶ de Simulieren : `li ? <>{netzIc(…)}…</> : ancien emoji`, avec la distinction `rechnet.global` de l'int6 ;
    - ✖ Verwerfen ×4, dont le bouton propre à l'int6 dans le résultat global ;
    - ↩ Zurücksetzen.
  - Sous les deux clés AUS : l'octet d'hier. « ✔ Übernehmen » n'est pas touché : reliquat connu, déjà en prod.
- Les deux fichiers n'avaient pas bougé dans l'int6 depuis 08003c70d5. eslint : 0.

### 3. Registres (union D59 par clé ; entrées de la prod recopiées telles quelles, après leur prédécesseur dans la prod)
- ETAT-CIBLE.json : + `zwilling:mein_zwilling_1205`, soit 319 entrées, 0 doublon. **Une seule** ligne `zwilling:schritt_steuerung_1204`, en .json comme en .md (t12 ②).
- ETAT-CIBLE.md : + `netz:audit_bild_1205`, `zwilling:mein_zwilling_1205`, les 4 clés de B, `fuhrpark:emoji_lot4_1205`.
- Manifeste `ausstehend` : + 20261205112300.
- vertretung NACH : + 112300.
- LIENS-LAUF-4, LIENS-PLAN, ANKER-APP-A-POSER : version de la prod, puis régénération.

### 4. Preuve 137
- **(A)** 9a974c34a3, qui contient 4673c252db, 8de73ed3ef et le lot Admin, est ancêtre de la tête. Les bancs ont été refaits après.
- **(B)** Delta 8de73ed3ef → 9a974c34a3 : la seule migration est 112300 (`tagesbericht_mein_zwilling_lesen`, fonction neuve). Grep fait : aucun objet SQL commun avec l'int6. Recouvrement de CODE : NetzCockpit.jsx et NetzRegelTest.jsx (§2), à relire par K1.
- **(C)** Inchangé : 13 fonctions, mêmes md5 de base.

### 5. Bancs sur f7dcc0fc8d (UTC PUIS Europe/Berlin, `--maxWorkers=1`, sous `flock`)
| groupe | UTC | Berlin |
|---|---|---|
| k : a16 (⑤ voie a), g6, a16e (composition), t12-etat-cible | 30/30 | 30/30 |
| m9 : m9-audit-netz, m9-netz-emoji | 58/58 | 58/58 |
| netz (tous les bancs netz-*, NetzCockpit, NetzRegelTest) | 660 verts, 2 sautés | 660 verts, 2 sautés |
| tagesbericht (module entier) | 3999 verts, 1 sauté, **2 rouges de MESURE DE TEMPS**, verts seuls | 3998 verts, 1 sauté, **3 rouges de MESURE DE TEMPS** (voir dessous) |
| audit-* + design.* | 1306/1306 | 1306/1306 |
| lauf4 | 2223 verts, 0 test rouge ; 4 fichiers refusent l'UTC par construction | 2402 verts, 5 sautés, 0 rouge |
- Rouges de temps, sous charge (série complète, d'autres bancs tournent sur la machine) ; aucune assertion fonctionnelle :
  - UTC : `zwilling-rejeu-reglage-1203` R2 et `zwilling-verteilung-1204` → verts seuls ;
  - Berlin : `netz-eskalation-deckel-1204` et `zwilling-rejeu-global-1204` → verts seuls. `zwilling-verteilung-1204` : 390 px sombre, « uebernehmen » à 1037 puis 1029 ms seul, 1000 ms à l'essai 1 de comparaison (borne : < 1 s), **vert à l'essai 2**. Ce banc n'existe que dans l'int6 ; aucune comparaison avec la prod n'est donc possible. La fusion ne touche pas son chemin (Verteilung) : marginal, j'y vois un effet de charge. Aucune borne relevée.
- Manifeste `db-manifest.mjs vergleich` : **0 écart** (3174 acceptés), en UTC et en Berlin.
- Build avec les 4 `VITE_SUPABASE_*` factices (D70) : rc=0, **140 assets** ; grep des 4 valeurs réelles dans dist/ : 0, 0, 0, 0. dist/ supprimé, rien de commité.
- Poussé en avance rapide : `m10/a-integration-6-1204` 08003c70d5 → **f7dcc0fc8d**.

### Clés à allumer après la pose
Liste ordonnée complète, qui **remplace** les précédentes. Correction de M3 (19:45Z) : la propriétaire a levé K1-10 le 05.12 à 18:45Z (DECISIONS-M40, « tu dois allumer »). Toutes les clés sont AUS à la pose ; je n'allume rien. Serveur avant client ; pour chaque clé, cmp paie avant et après, par M3.

Avant toute clé : les migrations d'un seul tenant (201960 puis 101300 dans la même fenêtre, K1-2), puis l'edge `netz-vorschlaege` redéployée.
1. `netz:geld_stufe1_1204` (int5) → `netz:paie_schritt_1204` → `netz:stufe3_vorschlag_1204`.
2. `netz:verteilung_1204` → `zwilling:verteilung_1204` (prérequis : `tagesbericht:netz`).
3. `netz:signal_einmal_1204` ; puis `netz:signal_kanal_1204` et le cron `netz-signal-digest` (minutes 7, 22, 37, 52).
4. `zwilling:funktion_regler_1204`.
5. `fuhrpark:fuehrerschein_d2_1204` (edge redéployée d'abord).
6. `zwilling:eskalation_verantwortung_1204` (prérequis : `zwilling:eskalation_1204`, int5).
7. `netz:schritt_ende_1204` (int5) → `zwilling:schritt_ende_1204`.
8. `zwilling:kette_fusion_1204`, `zwilling:rejeu_global_1204` : clients seuls, quand leurs prérequis sont AN.
9. **EN DERNIER : `zwilling:schritt_steuerung_1204`** (T8, 201000). Ordre de la propriétaire : on l'allume juste après la pose de l'int6, sans attendre sa vérification.
   - Avant de l'allumer, M3 vérifie en prod, en lecture seule, le propriétaire et le md5 de `netz_schritt_steuerung_ende_katalog()`.
   - md5(prosrc) attendu, tiré du fichier `20261204201000_netz_schritt_steuerung.sql` (corps entre les `$$`) : **5346e48019201bf6149067c772babf03**. Aucune autre migration ne la redéfinit.
   - La fonction est `security definer`, avec `search_path = ''` ; execute est réservé à service_role. Je n'avance pas de nom de propriétaire : c'est celui que la prod montre.
   - Effet : allumer cette clé ferme aussi la voie directe `netz_steuerung_anwenden` (lot 32, en prod) aux conditions de fin hors catalogue.

Non allumables :
- `netz:kunde_stufe3_1204` : il faut la décision de la propriétaire et les 40 gestes A13 ;
- `zwilling:signal_regler_1204` : il faut T6a-bis (int7). Sa composition avec `fuhrpark:glocke_lot3_1205` est prouvée par a16e.
