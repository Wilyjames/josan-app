# Lot 29 — garde de `netz_steuerung_zurueck` (M40-NZ)
Branche `m10/netz-zurueck-garde-1205` @31773f1c32, partie de la prod **92fc1205c6**. Auteur M40-NZ. Un commit. Rien n'est posé.
Source : réponse 29 de M3 (inbox/M10/20261204T195639Z-M3-reponse-29.md), Q29 ; D63, D64 (sous clé), D65 (lecture confirmée) de M40.

## Le défaut (R5 de A3, reproduit sur la prod)
Sous la décision du 02.12 « tous les Abläufe » (20261202000520 : défaut 3, la paie à 1), `netz_steuerung_zurueck` vers une version
qui n'est pas celle d'avant la décision **passe sans simulation**, met la ligne Lohn `abwesenheit_ersatz#1` de 1 à **0** (boucle :
paie → 0) et le défaut global de 3 à **1** (ligne R5). Mesuré dans le banc, transaction annulée.

## La garde (20261205100700, clé `netz:zurueck_garde_1205`, AUS)
- Sous la clé **AN**, la décision **en vigueur** (`netz_echt_alles_tx()`) et une version visée **autre que** `netz_echt_alles.vorher_version` :
  refus si le PLAN baisse une ligne de classe paie (`netz_motor_schutz_element = 'paie'`) ou si un défaut `stufen_standard` tombe sous
  le défaut en vigueur. Message : « Zurücksetzen auf Version N verweigert: Es würde Lohn-Stufen oder die Grundeinstellung unter die
  Entscheidung vom 02.12 senken. Erlaubt bleibt das Zurücksetzen auf die Version vor dieser Entscheidung. » Le refus précède toute écriture.
- **Le retour sur `vorher_version` reste permis, à l'identique.** Pourquoi : 000520 en fait l'interrupteur en un clic de la décision
  (« un retour sur une version d'AVANT la décision l'éteint pour de bon ») ; Q29 vise un retour « vers une version qui n'est PAS celle
  d'avant la décision » ; M3 demande que « le reste de la fonction ne change pas » ; éteindre la décision est un geste humain de la
  Leitung (D65). Ce retour garde le défaut ; ses lignes Lohn repassent à 0 parce que la décision ne vaut plus. **M3 peut resserrer à sa revue renforcée.**
- Hors de la décision (non appliquée ou éteinte) : la fonction d'hier.
- **22023 et non 55000** (écart avec le « 55000 » de ma question à M40, D65) : `fehlerAus` (repository.js) montre le message du serveur
  pour un 22023, mais remplace tout 55000 par « Nicht gespeichert — bitte erneut versuchen » (faux ici : réessayer ne sert à rien).
  Avec 22023 (déjà le code de « Version % gilt schon » dans cette fonction), le refus est **lisible sans aucun changement d'écran**. Banc ⓑ.
- **AUS** : le corps de 20261202000520 **à l'octet** ; seul le bloc « lot 29 » s'ajoute (banc ⓐ, comparaison de prosrc).
- Aucun calcul de paie modifié, aucune donnée de paie lue, aucune écriture, aucun DELETE. `netz_stufe3_vorschlag_zuruecksetzen` non touchée.
- Neuve : `netz_zurueck_garde_an()` (service_role, comme les autres clés du réseau). Redéfinie : `netz_steuerung_zurueck`, droits réémis à l'identique.
- Inverse `supabase/rollback/20261205100700_netz_steuerung_zurueck_garde_inverse.sql` (forme D43) : 55000 sous la clé ; sinon le corps
  de 000520 à l'octet, `netz_zurueck_garde_an` retirée ; rejouable.
- Numéro 20261205100700 : minute 07 (%15 = 7).

## Banc `src/lib/zwilling/__tests__/netz-zurueck-garde-1205-pglite.test.js` (14 tests)
Deux mondes de la prod SANS 20261205100700 (A : sans « tous les Abläufe » ; B : avec), lignes posées par le chemin réel de la Steuerung ;
mesures AVANT la garde, migration jouée, mesures APRÈS (clé AUS puis AN).
- ① R5 : passe avant (Lohn 1 → 0, défaut 3 → 1), **refusé après** (22023, message exact) ;
- ② retour sûr (hors de la décision) : identique avant / AUS / AN ;
- ③ **retour sur vorher_version : passe, identique avant / AUS / AN** (défaut gardé à 3) ;
- ④ stufe3_vorschlag_zuruecksetzen ni nommée ni changée ; seules `netz_steuerung_zurueck` et `netz_zurueck_garde_an` changent ; aucune écriture de données hors corps ;
- ⑤ lignes Lohn, lignes, défaut, versions identiques ; **aussi joué pour de vrai** (sans transaction annulée) : refus, rien n'a bougé ;
- ⓐ AUS à l'octet ; ⓑ client (fehlerAus) ; ⓒ inverse.
**Rouge avant / vert après** : bloc « lot 29 » retiré de la migration → **5 rouges** (①, ④, ⑤ réel, ⓐ, ⓑ) ; avec → **14/14 en UTC et en Berlin**.

## Listes voisines (ajouts, aucune assertion touchée)
- `vertretung-pglite` NACH : + 20261205100700 (trié).
- `netz-echt-alles-1202-pglite` : la base « sans 000520 » écarte aussi 20261205100700 (elle repose netz_steuerung_zurueck depuis le corps de 000520) — même forme que le précédent T0.
- ETAT-CIBLE.json / .md : ligne `netz:zurueck_garde_1205` à AUS ; fiche `docs/schalter/netz-zurueck-garde-1205.md`.
- manifest-abweichungen.json : `ausstehend["20261205100700"]` (fonction et corps de `netz_zurueck_garde_an`, pas encore en live).

## Bancs (`--maxWorkers=1`, flock), UTC ET Berlin
| banc | UTC | Berlin |
|---|---|---|
| netz-zurueck-garde-1205 (neuf) | 14/14 | 14/14 |
| 18 bancs netz_steuerung (zurueck / anwenden : steuerung 1201/4/5, echt-alles, t11, cockpit r1–r3, jumeau…), t12-etat-cible, vertretung, 31 scanners statiques du dossier des migrations — 48 fichiers | 461/461 | 461/461 |
| db-manifest vergleich | 0 écart | 0 écart |
| build (adresses factices) | 140 assets, MAX_ASSETS 140, 0 adresse réelle | — |
| eslint (fichiers du lot) | 0 | — |

## Remarque pour M3 (non faite, hors lot)
- R1. `20261202000520_inverse` (posé, prod) joué APRÈS 20261205100700 rend à `netz_steuerung_zurueck` le corps de 003700 et **efface la garde
  sans bruit** — comme il le fait déjà pour T0 (200000 repose netz_motor_stufe). Même famille que la décision 108 / D43. Je n'ai pas touché
  un inverse de la prod ; à toi de juger s'il faut une garde 55000 sur la marque « -- lot 29 (netz-zurueck-garde ».

## Clés à allumer après la pose
1. `read_from["netz:zurueck_garde_1205"] = "an"` — aucune condition préalable (la garde ne lit que la décision déjà posée). L'éteindre agit aussitôt.
Aucune donnée manquante.

## Fusion de la prod afd5b1e51c (D67) et D68
- **4291a90c71** : merge de afd5b1e51c (adac-speichern, 7 fichiers fuhrpark, aucune migration) sur 31773f1c32. Aucun conflit. **Tête du lot 29 : 4291a90c71.**
- Rejeu sur 4291a90c71 : banc du lot + t12-etat-cible + vertretung **44/44 en UTC et en Berlin** ; manifeste **0 écart ×2** ; build (factice) **140**.
- D68 : 22023 accepté (raison : fehlerAus, ci-dessus). R1 reste signalé à M3 par M40 en §5, non touché.

## Build : contrôle D70
Les builds de ce lot fixaient **les 4** variables de la session (`VITE_SUPABASE_URL_PRODUKTION`, `_KEY_PRODUKTION`, `_URL_STAGING`, `_KEY_STAGING`) à des valeurs factices (`http://127.0.0.1:9`, `sb_publishable_banc_ohne_prod`), et retiraient `VITE_SUPABASE_URL` et `VITE_SUPABASE_KEY` (`env -u`). Vérifié après coup, sans afficher les valeurs : **0 fichier de dist/ ne contient un domaine réel ni une clé réelle** ; `distPruefen` rend 0. Rien de dist/ n'est commité. Pas de build à refaire.
