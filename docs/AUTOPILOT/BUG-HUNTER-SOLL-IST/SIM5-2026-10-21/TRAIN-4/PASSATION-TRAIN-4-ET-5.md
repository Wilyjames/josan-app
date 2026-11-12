# TRAIN 4 et TRAIN 5 — passation COMPLÈTE du coordinateur cloud (23.10, ~07 h 35 UTC)

> **LE TRAIN 3 EST EN PRODUCTION depuis 07:05 UTC** (production version `3ade9fb6-a965-46f9-a697-c87f8b4de0b8`, staging `41c96392-…`, 7/7 migrations, notify, sondes vertes, cron push à 0,0 s ; journal `b7c639e16`).
> **La coordination principale pose ; le coordinateur ne pose jamais.**
> **Ordre de le propriétaire (§0 bis `581a8d620`) : « dès que le train 4 est prêt déploie immédiatement ».** Suite verte sous serrure sur la tête exacte → « SUITE VERTE <sha> » → la principale pose staging puis production sans attendre les preuves d'écran.
> **Sessions cloud de le propriétaire ARCHIVÉES** (23.10 ~07:15 UTC, ordre « stop les agents qui n'ont plus lieu d'être ») : toutes sauf **QM+Checkliste**, qui garde **37 commits LOCAUX NON POUSSÉS** sur `sim5/kap-21-qm` — le propriétaire doit lui dire, DANS SA session, de pousser, sinon ce travail est perdu. Tout le reste est poussé sur les branches `sim5/*`.

> **TÊTE FINALE DU TRAIN 4 : `03b2d725e`** (23.10 ~07:40 UTC) = `9064acfa3` + la chaîne LAUF-4 commitée. LEÇON : le banc `gate-sweep.test.js` RÉÉCRIT `src/diagnose/gate-sweep.json` ; il faut donc le jouer AVANT `kontrollen.mjs`, sinon les fichiers de jour gardent d'anciens numéros (900 au lieu de 972) et `kontrollen.test.js` ① rougit. Ordre tenu : Gate Sweep 38/38 → kontrollen point fixe 2 passes → chaîne → portes 0/0 → banc 192/192 → commit. Suite complète lancée sur `03b2d725e` (`outils-coordinateur/suite.sh` : netzsperre, build, 4 tranches). Si elle n'a pas rendu `TRAIN-4/suite-complete.txt`, la rejouer depuis `03b2d725e` avec `suite.sh`.

## 1. TRAIN 4 — `sim5/train-4-compo`, tête `9064acfa3`

Base `46f89d200` (train 3). Fusions, dans l'ordre :

| ordre | branche | tête fondue | conflits et résolution |
|---|---|---|---|
| 1 | korrektur-o4 | `2f78c3610` (PAS `aad16a5fd` : OPT-02 `c288afcba` non relu → train 5) | `storage.js`, `verlauf.js` : ajouts en fin de fichier des deux côtés → corps 3-way + queue train + queue O4 ; `verlaufListe(domaene = null, spanne = null)` combinée avec `verlaufBereit(...)` ; `etat/O4.json` union |
| 2 | korrektur-o1 | `940dfed1a` | aucun |
| 3 | provenance-1a1 (lot A) | `927bf5f76` | `i18n.auto.js` (union des clés, virgule ajoutée, doublons retirés), `ROUTAGE.jsonl` union |
| 4 | korrektur-checkliste-a14 (lot C) | `e18be2b3d` | `WORTLAUT-ABDECKUNG.md` : côté train (outil) |
| 5 | korrektur-perf (Essai cloud) | `ee33f3fb4` | `i18n.auto.js` union |
| 6 | korrektur-kraftstoff-a8 | `eefdb78e9` | `WORTLAUT-ABDECKUNG.md`, `gate-sweep.json` : côté train (outil) ; `i18n.auto.js` union |
| 7 | korrektur-plan-magazin-standard (principale) | `9d0963d99` | aucun |
| 8 | feature-istzeiten-zentral | `d1e12e225` | `i18n.auto.js` union |
| 9 | integration-batch-b (lot B, déjà à jour de T3) | `c087abb76` | `COORDINATION.md` union ; région LNView = côté O1 (décision `ba4d8ff76`) |
| + | `1997ef73f` | `planung.js:1116` : `listWeeks` attend `planungBackendBereit()` (Kraftstoff `eefdb78e9` ①), 1:1, banc `src/data/__tests__/sim5-plan-magazin-listweeks-attend.test.js` (rouge sans, vert avec) |
| + | `9064acfa3` | rouge `kontrollen.test.js` ①⑦ : `recale-un-passage.mjs . src/data/repositories/planung.js 46f89d200` = 8 remaps sur 8 (`:627 -> :697`…), seul fichier touché `scripts/v10/lauf4/kontrollen.mjs` ; point fixe 2 passes ; 9/9 |

Contrôles : `App.jsx` 22593 lignes ; `lnMonatStop` présent ; `updateWeek(wi,` seulement en commentaire (l.11317) ; i18n.coverage + doublons verts ; chaîne LAUF-4 toutes étapes rc=0 ; deux portes rc=0 ; netzsperre 5/5 ; build rc=0.

**Course :** relancée ~07:20 UTC sur `9064acfa3` (`TRAIN-4/outils-coordinateur/run.sh`). Si elle ne rend pas `TRAIN-4/suite-complete.txt`, **REJOUER** depuis `9064acfa3` avec ce script (chaîne, portes, banc, netzsperre, build, 4 tranches `--maxWorkers=1`, ~1 h 05), sous la serrure `c018d8e19` présente dans la tête.

**Migrations du train 4** (écrites, jamais appliquées ; brouillon Essai cloud `b67286342`, banc T3+T4 `ee33f3fb4`) : `20261023002000` (O4 ; existe en DOUBLE identique sur korrektur-o4 et korrektur-perf → une seule pose), `20261023030000` (index `app_state.key`, sans concurrently), `20261023040000` (garde `schreibrechte` : seuls master et chefin la changent ; à garder, mot de le propriétaire `34d7d9a81`).

**Dette 1:1 connue, sans effet en production** : Istzeiten (`d1e12e225`) compte 25 écarts qui décalent des pointeurs VIVANTS (critère §0 bis `a8b04343a`) dans les têtes du train 4 — à réparer par leurs propriétaires au train 5 (détail fichier:ligne dans `fix/FEATURE-ISTZEITEN-TRAIN-2.md` de sa branche).

## 2. TRAIN 5 — tout ce qui est sorti du train 4 (mot de le propriétaire : « mets dans le train 5 »)

| sujet | branche / tête | état | à faire |
|---|---|---|---|
| A15 ① 3 chaînes en 5 langues | O6 `sim5/korrektur-o6` `d9f682beb` | ÉCRIT | relecture LN (i18n) + lot B |
| A15 ② `UK_FREIGABE_TYP` par un Waechter ; ③ panneau au seul lecteur déclaré | O6 | à écrire | lot B `9566e33a9` (fix/RELECTURE-O6-A15.md) |
| MONATSSPERRE portes ①-⑩ | O6 jusqu'à `35010f149` (+ `67b694293`) | ÉCRIT ; ①-⑧ relues (lot C `c77233f1d`), ⑨⑩ relues (lot C `f42981a02`) : **2 défauts** — statut « Beendet » met à zéro le loyer d'un mois clos ; un montant à virgule « 900,00 » redemande tous les mois | corriger les 2 défauts |
| MONATSSPERRE (a) kostenMonat, (b) loeschen, (c) mitarbeiterEntfernt + 2× aendern, 2× anlegen, belegen refusé avec motif | O6 | à écrire ; décrit dans `fix/MONATSSPERRE-ETENDUES.md` (branche O6) | relecture lot C |
| OPT-02 archive au clic, tuile « inconnu » jamais 0 | O4 `sim5/korrektur-o4` `c288afcba` | ÉCRIT ; relecture Essai cloud interrompue (`30fc650bc`, trouvailles partielles dans COORDINATION.md) | finir la relecture |
| Schulung : 3 trouvailles lot C (`26e8f5669`) + défaut large de `RueckwegKnopf` (« ⚠ [object Object] » sur 10 écrans) | lot A `sim5/provenance-1a1` `867da9a4e` | ÉCRIT, bancs verts (`fix/SCHULUNG-TROIS-TROUVAILLES-LOT-C.md`) | relecture lot C |
| Adresses CHANTIERS qui attendent leur verdict | O1 | à écrire | S1-bureau `3c689166f` |
| Attente du magasin du plan dite à l'écran (5 langues) | Kraftstoff `eefdb78e9` ② | à écrire | LN |
| ABW-PUSH-GERAET-ANMELDUNG-01 : « aktivieren » inactif 50 s, aucune écriture `push_subscriptions` | S1-ma `cbd9861ee` | INCONCLUANT | refaire l'essai sur le staging posé ; si c'est le produit → O4 |
| Fuhrpark A12 / ABW-FUHRPARK-02/03 | `sim5/kap-11-fuhrpark` `14aa9cd5b` | toujours ouverts | — |
| Fahrgemeinschaft S065 écriture réelle | `sim5/kap-13-fahrgemeinschaft` | jamais faite (permission du harnais) | permission humaine dans la session |
| QM : âge/marquage, case cochée nom+heure ; 37 commits locaux | `sim5/kap-21-qm` | NON MESURÉ / NON POUSSÉ | le propriétaire dans la session QM |
| Preuves d'écran T3 restantes : S1-planung (Doppelbelegung), S1-bureau (Stammdaten) | — | non faites (sessions archivées) | tout défaut → train 5 |
| Dette 1:1 : 25 pointeurs vivants décalés | Istzeiten `d1e12e225` | listés | propriétaires |
| Purge d'historique des 17 captures (noms hors jeu, Krankmeldungen) | — | retirées de la tête `e9e8079ee` ; historique NON purgé (décision `06a172f9d`) | le propriétaire, en fin de campagne |

## 3. Ce qui est tranché (CONSIGNES §0 bis)

Production après staging vert (`06a172f9d`) ; déploiement immédiat dès que T4 est vert (`581a8d620`) ; pas de purge d'historique maintenant ; droits einsatzleiter VOULUS (`34d7d9a81`) ; 1:1 = pointeurs vivants (`a8b04343a`) ; Zeiterfassung M01 NON_EXERCÉ (`73879e77d`) ; traductions TR/PL/RO telles quelles, relecture humaine plus tard.

## 4. Outils du coordinateur (copiés dans `TRAIN-4/outils-coordinateur/`)

`run.sh` (chaîne + suite), `union.py` / `i18nunion.py` / `apmerge.sh` (résolutions de fusion ci-dessus), `guetteur.sh` (surveille les têtes `sim5/*`), `battement.sh` + `relance.json` (état et « pas » de chaque agent au moment de la passation).
