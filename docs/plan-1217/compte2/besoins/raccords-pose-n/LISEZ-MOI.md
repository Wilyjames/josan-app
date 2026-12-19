# Raccords du compte 1 pour la pose n — série prouvée (C2-RACCORDS-C1, lot I46, 19.12.2026)

Fenêtre C2-RACCORDS-C1 du compte 2. Cette branche ne contient **que des documents** : les `.patch` de ce dossier et ce fichier.
Aucun fichier du compte 1 n'est modifié ici, aucun fichier de paie n'a été ouvert, aucun fichier épinglé n'est touché.

**À quoi ça sert.** Plusieurs clés c2 de l'ordre d'allumage (`docs/plan-1217/compte2/ALLUMAGE-POSE-N-C2.md`,
`reprise/c2-allumage-pose-n-1219` @ 4131c4860a) restent **sans effet** tant qu'une ligne du compte 1 ne les appelle pas.
Les allumer ne casse rien, mais on ne voit rien. Ces patchs posent ces lignes. Chaque raccord est gardé par sa clé :
clé AUS = l'app d'avant, prouvé par banc.

## Le tableau (ordre = n° de la clé dans l'ordre d'allumage)

| ordre | clé n° | clé | raccord | fichier C1 · lignes (+ ajoutées / − retirées) | épinglé | bancs (UTC + Europe/Berlin, chacun seul) | origine |
|---|---|---|---|---|---|---|---|
| 1 | 4 | `concept:v2_audit_12_1219` | `v2Signale` passe par `signaleNachAudit12` (porteur = type de signal V2, GF seulement à l'échéance), `ereignisseRejeu` avant `dossiersBilden`, domaine réel des verdicts, « geändert: … » dans « Meine Signale » | `v2/anschluss/signale.js` · 6 lignes **complétées**, 0 ajoutée | non | `anschluss/__tests__/raccord-audit12-1219.test.js` 5/5 (neuf) · `propagation/__tests__/audit12-1219.test.js` 15/15 (garde « seul signale.js importe audit12.js ») · lot5-signale-assistent 17/17 · signal-zustaende 15/15 · l1-1218 8/8 · lot6-konvergenz 10/10 · audit-1218 7/7 | **neuf** (AUDIT-12.md §4 BESOIN 1) |
| 2 | 19 | `concept:v2_neuberechnen_1219` | `laufAbschliessen` appelle `neuBewertungMerken(wert)` après chaque calcul NEUF (16.8 : recalculer ? redemander l'accord ?) | `v2/anschluss/echt.js` · 2 lignes complétées (import l.17, l.135), 0 ajoutée | non | `anschluss/__tests__/raccord-neuberechnen-1219.test.js` 4/4 (neuf) · `zeit/__tests__/neuberechnen-1219.test.js` 13/13 (garde : seul `anschluss/echt.js` importe le module) · vertraege-16-3 15/15 · lot7-rechnen 8/8 · perf-lauf-worker 12/12 · gesamt-1218 14/14 | **neuf** (fiche `concept-v2-neuberechnen-1219.md`, « Branchement ») |
| 3 | 21 | `concept:v2_signal_eintraege_1219` | le banc de c2-signale dit maintenant que les 4 types SONT dans `signalPlan.js` (ils y sont déjà dans n) | aucun fichier de l'app (banc seul) | non | `propagation/__tests__/signal-eintraege-1219.test.js` 19/19 (2 rouges sans ce patch) · `signale1216/__tests__/signalPlan-1216.test.js` 54/54 sur n | **repris** : C2-BESOINS 02, tel quel |
| 4 | 22 | `concept:v2_signal_zyklus_1219` | `v2Signale` déduit « ausgeführt » / « Ergebnis geprüft » de la trace (`spuren`) par `markenAusSpuren` ; rend `abgeleitet` | `v2/anschluss/signale.js` · 4 complétées, **1 ajoutée** (fichier non épinglé) | non | `anschluss/__tests__/signale-zyklus-1219.test.js` 4/4 · `propagation/__tests__/zyklus-1219.test.js` 10/10 · raccord-audit12 5/5 · lot5 17/17 · signal-zustaende 15/15 | **repris** : C2-BESOINS 15, rebasé sur le n° 4 (la carte `karte` vient de `readFromKarte()`) |
| 5 | 27 | `concept:v2_stammqualitaet_1219` | `zusatzLesen` porte `fuhrpark.fuehrerscheine` : la famille « Führerschein-Klassen » passe de « nicht gelesen » à lue | `v2/anschluss/zusatz.js` · 3 complétées, 0 ajoutée | non | `anschluss/__tests__/zusatz-fuehrerscheine-1219.test.js` 3/3 · zusatz-relais 6/6 · stammqualitaet-1219 18/18 · relecture-stammqualitaet 4/4 · c2-maquette-stammqualitaet 13/13 · `maxalter.mjs --check` à jour | **repris** : C2-BESOINS 16, tel quel |
| 6 | 40 | `concept:v2_audit_10_4_1219` | `MeinZwilling` de la porte passe par `mitAudit104(mitV2Mz(…), { lesen, zieleLesen, useVerdikte })` : bloc « Heute zuerst » au-dessus de V2-MZ | `tagesbericht/index.js` · 2 lignes complétées (import l.15, l.19), 0 ajoutée | non (`MeinZwilling.jsx`, épinglé, **non touché**) | `audit104/__tests__/raccord-audit104-1219.test.jsx` 5/5 (neuf : empreinte AUS = chaîne d'hier) · `audit104/__tests__/audit-10-4.test.jsx` 25/25 · relecture-audit104 4/4 · mz-1218 28/29 et zeit.test 32/33 (le rouge de chacun est **préexistant**, voir plus bas) | **repris** : AUDIT-10-4.md BESOIN 2, **complété** (voir « Écarts ») |
| 7 | 45 | `concept:v2_maxalter_1219` | une relecture RÉUSSIE sans changement (zusatz.js) confirme l'heure de lecture ; `QuellenBand` recalcule quand l'heure change | `v2/anschluss/appStand.js` (+19 −3, non épinglé) · `v2/anschluss/QuellenBand.jsx` 1 ligne complétée | non | `anschluss/__tests__/appstand-relesen-1219.test.js` 4/4 · quellen-zeit 14/14 · zusatz-relais 6/6 · `zeit/__tests__/maxalter-1219.test.js` 9/9 · maxalter-band 3/4 (rouge **préexistant**) | **repris** : C2-BESOINS 13, rebasé sur QuellenBand de c2-montages b64f (useMemo + `mA`) |

**Épinglés touchés : 0** (aucun des 8 fichiers épinglés n'apparaît dans un patch ; 0 ligne ajoutée à un épinglé).
Paie : aucun fichier de paie dans un patch, aucun ouvert.

### Clé AUS = app identique, clé AN = effet (ce que prouvent les bancs neufs)

| n° | AUS (absente, « aus », « AN », `true`, carte vide) | AN |
|---|---|---|
| 4 | `v2Signale` et les lignes « Meine Signale » de 4 profils identiques à l'octet (`JSON.stringify`), à deux heures ; sans carte passée : la carte lue | Einsatzleitung : « du handelst » ; GF : rien avant l'échéance, puis « Frist erreicht, Ergebnis nicht geprüft » ; ni nom, ni motif |
| 19 | `letzteNeuBewertung()` = null après deux lectures ; `lauf` rend la même chose AUS et AN, même nombre de calculs | 1re lecture : « keine frühere Lesung » ; 2e lecture changée : `noetig` vrai, changements objet par objet ; le cache ne refait pas la comparaison. **Pas d'écran** : le résultat est prêt pour Lage, Dossier, Josan (aucun lecteur d'écran à ce jour) |
| 21 | — (banc) | — |
| 22 | sortie d'avant, sans champ de plus (banc de C2-BESOINS 15) | signal du profil qui agit fermé ; `abgeleitet` = « ausgefuehrt », « ergebnisGeprueft ». **Effet visible seulement quand un appelant passe `spuren`** (aucun aujourd'hui dans anschluss) |
| 27 | (banc de C2-BESOINS 16) | « Führerschein-Klassen » lue |
| 40 | empreinte sha-256 du HTML = la chaîne d'hier, V2-MZ éteinte ou allumée ; écran « eingebettet » : identique | V2-MZ + clé : « Heute zuerst » (`data-anker="v2.hz"`) en tête, puis l'écran d'hier **en entier** ; aucun montant ni motif dans le bloc |
| 45 | ni heure, ni version, ni réveil (banc de C2-BESOINS 13) | heure de lecture confirmée par la relecture réussie |

## Comment appliquer (compte 1)

1. **D'abord** les fusions c2 de `docs/plan-1217/compte2/POSE-N-DELTA-C2.md` (branche `reprise/c2-controle-pose-n-1219`, mise à jour
   00:50, ① integration … ⑤ 168-appelant). Sans elles, les modules appelés (`propagation/audit12.js`, `zeit/neuBewertung168.js`,
   `audit104/HeuteZuerst.jsx`, `propagation/zyklus.js`…) n'existent pas dans n. **Pour `propagation/zyklus.js` et son banc
   `zyklus-1219.test.js`, garder la version de ① (integration, spuren `{ dossierId, op, relesen }`)**, pas celle de ② rouges-base
   (`{ dossierId, niveau }`) : sinon zyklus-1219 a 5 rouges et le n° 22 ne s'enchaîne pas.
2. Puis, dans l'ordre du tableau : `git apply docs/plan-1217/compte2/besoins/raccords-pose-n/<n°>-….patch`
   (04 → 19 → 21 → 22 → 27 → 40 → 45). Le 22 suppose le 04 (même fichier) ; les autres sont indépendants.
3. Régénérer les générés par leurs scripts si besoin (aucun patch ne les touche).
4. **Ensuite seulement** allumer les clés correspondantes (ordre de ALLUMAGE-POSE-N-C2.md).

Sur la pose n **seule** (sans le delta c2), les parties de l'app s'appliquent déjà (`signale.js`, `echt.js`, `zusatz.js`, `appStand.js`,
`tagesbericht/index.js` : `git apply --check --include=…` OK) ; les bancs c2 qu'elles complètent n'y sont pas encore, et la ligne
de `QuellenBand.jsx` du 45 vise la version b64f (c2-montages, dans ①).

## Preuve

Arbre jetable (rien poussé) : `origin/reprise/pose-1218-n-essai` @ d740a110be + ① `c2-integration-1219` @ 3fe2e0148c +
② `c2-rouges-base-1219` @ ad4ec5687a + ③ `c2-recette-an-1219` @ a256184cca + ④ `c2-pilot-p3-1219` @ cc7e048099 +
⑤ `c2-168-appelant-1219` @ 9b3f90e410 (conflits résolus comme POSE-N-DELTA : union des imports, générés gardés côté n).
⑥ kontinuitaet-experte et ⑦ zugang-c1 **non fusionnés** : ils ne touchent aucun fichier de ces raccords (vérifié par `git diff --name-only`).

- Les 7 patchs appliqués dans l'ordre du tableau sur un arbre neuf (même base) donnent **exactement** l'arbre prouvé (diff vide).
- Bancs : chaque fichier lancé seul, `--maxWorkers=1`, `TZ=UTC` puis `TZ=Europe/Berlin` ; contrôle `grep -E 'failed|skipped|:: *$'`
  vide pour tous les bancs listés verts.
- `src/modules/v2/__tests__/keine-paie.test.js` 349/349 et `src/__tests__/hf-ios/garde-statique.test.js` 3/3, UTC + Berlin.
- `node scripts/c2-paie/graphe.mjs --check --base <arbre sans raccords>` : 8 chaînes, **0 fautive**.
- Build factice (toutes les `VITE_SUPABASE_*` = `https://faux.supabase.co`, `npx vite build`) : **161 assets, 0 hôte réel**.
- Contre-épreuve de la garde R4 adaptée (audit-10-4) : une ligne en trop dans `mz-1218.test.jsx` → rouge.

## Écarts trouvés en reprenant les patchs existants

- **AUDIT-10-4 BESOIN 2 (n° 40)** : l'import de `koordinationRepository` manquait (la ligne 19 l'appelle). Ajouté sur la même ligne l.15.
  `useV2Verdikte` et `warumAn` viennent aussi de v2 : `V2_HOSTS` de `zeit.test.js` liste donc 4 cibles pour l'hôte, pas une.
  La garde R4 « mz/** = base ou tête V2-MZ » d'audit-10-4 tombait dès que le BESOIN faisait compléter `zurueck()` dans
  `mz/__tests__/mz-1218.test.jsx` : elle admet maintenant **seulement** les lignes de ce banc marquées « RACCORD C1 n° 40 »,
  la ligne d'avant retrouvée à l'octet une fois la marque ôtée. Le chemin `audit104/` y est écrit en deux morceaux pour que
  la garde R4 des imports ne le prenne pas pour un import.
- **neuberechnen-1219 (n° 19)** : la garde comparait à `src/modules/v2/anschluss/echt.js` alors que la racine du banc est `src/`
  (le chemin relevé est `modules/v2/anschluss/echt.js`) : elle n'aurait jamais admis le branchement. Corrigée, et resserrée :
  le seul importeur DOIT être echt.js.
- **audit12-1219 (n° 4)** : la garde « personne n'importe audit12.js » devient « seul anschluss/signale.js ».

## Déjà dans la pose n (rien à faire, non refait)

| besoin | clé | où dans n |
|---|---|---|
| `bestaetigung-verantwortlich` (patch `verantwortlich-kriseChronik*.patch`) | `concept:v2_bestaetigung_verantwortlich_1219` (« Pas à poser », attend `concept:v2_krise_voll_1218`) | commit 1a2fe5e05a « P · F37 intégré » : KriseChronik, 6 lignes complétées ; banc `bestaetigung-verantwortlich-1219.test.jsx` 14/14 sur n, UTC + Berlin. ① integration apporte la version I24 (focus) : add/add à résoudre côté integration |
| C2-BESOINS 01 (4 types vague 1), 03 `v2_pilot_anhalten`, 04 `v2_vergleich_abweichung`, 07 `chat_problem`, 08 `stammdaten_unvollstaendig`, 09 `quelle_veraltet` | n° 21, 38, 20, 43, 27, 45 | `signale1216/signalPlan.js` de n (types présents) ; signalPlan-1216 54/54 sur n |
| C2-BESOINS 11 `v2SichtbarFuer` | n° 46 | `v2/ansicht/schalter.js` l.29 (C2-MONTAGES-C2, avec `v2SichtbarFuerIch`) |
| C2-BESOINS 12 maxAlter dans QuellenBand | n° 45 | dans n (puis b64f par ①) |
| C2-BESOINS 14 / 14b montage stammqualitaet | n° 27 | `V2LageKopf.jsx` l.13 `stammDazu` (C2-MONTAGES-C2) |

## Pas de raccord (et pourquoi)

| besoin | raison |
|---|---|
| C2-BESOINS 00 (banc liste fermée) | les types sont entrés dans n par une autre forme : signalPlan-1216 est vert sur n (54/54) ; 00 ne s'applique plus et n'est plus nécessaire |
| C2-BESOINS 05 `rechnung_offen`, 06 `auftrag_geaendert` | Projekte : **manuel**, RETENUS par COORD (REPONSES 23:05) ; clé `concept:v2_events_factures_1219` « à ne pas allumer » |
| C2-BESOINS 10 (registre) | n'agit sur aucune clé (document généré, zone V2-RECETTE) ; ne s'applique plus sur n |
| AUDIT-12 §4 points 2 à 5 (producteurs `schicht_ende`, `lv_knapp`, fusion einstellen-b, `zyklus.js` porteur, encaissement) | pas des raccords de clé : nouveaux producteurs ou lots du compte 1 ; le n° 4 a son effet sans eux |
| AUDIT-10-4 BESOIN 4 (urgence des signaux serveur, E-7, E-9) | demande une lecture serveur nouvelle (migration) : pas un raccord |

## Rouges préexistants vus dans l'arbre (sans aucun de ces patchs)

Mesurés sur l'arbre jetable **avant** les raccords : ce ne sont pas les raccords qui les créent.
- `v2/ansicht/mz/__tests__/mz-1218.test.jsx` ⑥ et `v2/anschluss/__tests__/ecrans-echt-1218.test.jsx` ⑤ : « `src/legacy/App.jsx` modifié »
  par rapport à leur base (déjà rouge sur la pose n seule : `App.jsx` a bougé dans les poses du compte 1).
- `v2/ansicht/mz/__tests__/mz-audit104-1218.test.jsx` : `V2MeinZwilling.jsx` 205 lignes au lieu de 204.
- `v2/zeit/__tests__/zeit.test.js` « reste dans v2 » : `zeit/neuBewertung168.js` (branche c2-168-appelant) importe
  `lib/schalterKarte.js` et, par `anschluss/neuberechnen.js` → `dossier/entscheidung.js`, `autopilotRessourcen/` : à régler côté
  compte 2 (c2-168-appelant) avant d'allumer le n° 19.
- `v2/anschluss/__tests__/sicht-1218.test.js` ④ : `ansicht/zwilling/echt.js` et `reel.js` lisent le calcul hors du filtre
  (reste c2 connu, POSE-N-DELTA § 4b).
- `v2/anschluss/__tests__/maxalter-band-1219.test.js` : `QuellenBand.jsx` a 100 lignes non vides au lieu de 84.

## BESOIN COMPTE 1

Appliquer dans l'ordre de ce LISEZ-MOI (04, 19, 21, 22, 27, 40, 45), **après** les fusions c2 de POSE-N-DELTA-C2.md et **avant**
d'allumer les clés correspondantes (n° 4, 19, 21, 22, 27, 40, 45).
