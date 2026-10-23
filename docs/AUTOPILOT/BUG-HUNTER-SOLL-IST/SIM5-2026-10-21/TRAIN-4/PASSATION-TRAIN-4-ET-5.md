# TRAIN 4 et TRAIN 5 — passation du coordinateur cloud (23.10, ~07 h 15 UTC)

> **LE TRAIN 3 EST EN PRODUCTION depuis 07:05 UTC** (production josan-app version `3ade9fb6-a965-46f9-a697-c87f8b4de0b8`, staging `41c96392-…`, 7/7 migrations, notify, sondes vertes ; journal `b7c639e16`). La section « Train 3 » plus bas ne retient plus rien : ses preuves d'écran restantes vont au train 5 si elles trouvent un défaut.
> **La coordination principale pose ; le coordinateur ne pose jamais.**
> **Sessions cloud archivées le 23.10 (~07:15 UTC) sur ordre de Wilfrid** : toutes sauf QM+Checkliste (37 commits locaux non poussés sur `sim5/kap-21-qm` — à pousser depuis cette session avant tout) ; tout leur travail poussé est sur leurs branches `sim5/*`. Le train 4 a UN rouge de banc connu à corriger avant sa suite : `kontrollen.test.js` ① et ⑦ (fichiers de jour qui citent `planung.js:627`, décalé par les +72 lignes de `9d0963d99`) — relancer l'outil (Gate Sweep puis `kontrollen.mjs` au point fixe), pas la main.

Wilfrid passe sur un autre compte (usage à 97 %). Ce fichier dit où en est le train 4, ce qui part au train 5, et l'état des preuves d'écran du train 3.

## Train 4 — branche `sim5/train-4-compo`, tête `1997ef73f`

Base : `46f89d200` (train 3, suite verte). Neuf branches fondues, dans l'ordre du pré-scan d'Istzeiten :

| ordre | branche | tête fondue | conflits et résolution |
|---|---|---|---|
| 1 | korrektur-o4 | `2f78c3610` (PAS `aad16a5fd` : OPT-02 `c288afcba` non relu) | `storage.js`, `verlauf.js` : les deux côtés ajoutent en fin de fichier → corps 3-way + queue train + queue O4 ; signature `verlaufListe(domaene = null, spanne = null)` combinée avec `verlaufBereit(...)` ; `etat/O4.json` union |
| 2 | korrektur-o1 | `940dfed1a` | aucun |
| 3 | provenance-1a1 (lot A) | `927bf5f76` | `i18n.auto.js` (5 blocs : union des clés, virgule ajoutée, doublons retirés), `ROUTAGE.jsonl` union |
| 4 | korrektur-checkliste-a14 (lot C) | `e18be2b3d` | `WORTLAUT-ABDECKUNG.md` : côté train (fabriqué par l'outil) |
| 5 | korrektur-perf (Essai cloud) | `ee33f3fb4` | `i18n.auto.js` union |
| 6 | korrektur-kraftstoff-a8 | `eefdb78e9` | `WORTLAUT-ABDECKUNG.md`, `gate-sweep.json` : côté train (outil) ; `i18n.auto.js` union |
| 7 | korrektur-plan-magazin-standard (principale) | `9d0963d99` | aucun |
| 8 | feature-istzeiten-zentral | `d1e12e225` | `i18n.auto.js` union |
| 9 | integration-batch-b (lot B, déjà à jour de T3) | `c087abb76` | `COORDINATION.md` union ; région LNView = côté O1 (décision `ba4d8ff76`) |

Puis `1997ef73f` : `planung.js:1116` `listWeeks` attend `planungBackendBereit()` (relecture Kraftstoff `eefdb78e9` ①), remplacée 1:1, banc `src/data/__tests__/sim5-plan-magazin-listweeks-attend.test.js` (rouge sans le correctif, vert avec).

Contrôles faits : `App.jsx` 22593 lignes, `lnMonatStop` présent, `updateWeek(wi,` seulement en commentaire (l.11317) ; `i18n.coverage` + `i18n.doublons` verts.

**Course en cours** (script `scratchpad/suite-t4/run.sh`, dans le conteneur du coordinateur cloud) : chaîne LAUF-4 (kontrollen point fixe en 2 passes, toutes les étapes rc=0), puis les deux portes, le banc, netzsperre, build, suite complète en 4 tranches sous serrure. Si ce conteneur disparaît, REJOUER ces étapes depuis la tête (voir `.claude/skills/lauf4-train/SKILL.md` §4-7), puis écrire `TRAIN-4/suite-complete.txt` et le manifeste.

**Migrations du train 4** (écrites, jamais appliquées ; brouillon Essai cloud `b67286342`, banc de séquence T3+T4 vert `ee33f3fb4`) : `20261023002000` (O4, source inventée), `20261023030000` (index `app_state.key`), `20261023040000` (garde `schreibrechte` : seuls master et chefin la changent — à garder, mot de Wilfrid du 23.10 `34d7d9a81`). `20261023002000` existe en double, identique, sur korrektur-o4 et korrektur-perf : n'en poser qu'une.

## Train 5 — ce qui est sorti du train 4 (mot de Wilfrid : « mets dans le train 5 »)

| sujet | qui | état | relecteur prévu |
|---|---|---|---|
| A15 ① 3 chaînes en 5 langues (i18n.coverage rouge sur `82210c36f`) | O6 | à écrire | LN (i18n), lot B |
| A15 ② `UK_FREIGABE_TYP` émis par un Waechter | O6 | à écrire | lot B (`9566e33a9`) |
| A15 ③ panneau au seul lecteur déclaré | O6 | à écrire | lot B (lecture de code) |
| MONATSSPERRE portes ①-⑩ (`872506710`…`35010f149`) | O6 | ①-⑧ relues (lot C `c77233f1d`), ⑨⑩ non relues | lot C |
| MONATSSPERRE (a) kostenMonat, (b) loeschen, (c) mitarbeiterEntfernt + 2× aendern, 2× anlegen, belegen refusé avec motif | O6 | à écrire | lot C |
| OPT-02 archive au clic, tuile « inconnu » jamais 0 | O4 | écrit `c288afcba`, non relu | Essai cloud |
| Adresses CHANTIERS qui attendent leur verdict | O1 | à écrire | S1-bureau (`3c689166f`) |
| Schulung : clause 5 langues AVIS_WEG_TEXT ; date exigée dès qu'autre chose que « bezahlt » change ; avertissement après le succès au retour du Papierkorb | lot A | à écrire | lot C (`26e8f5669`) |
| Attente du magasin du plan dite à l'écran (5 langues) | Kraftstoff | à écrire | LN + Kraftstoff `eefdb78e9` ② |

## Train 3 — preuves d'écran sur le staging (bundle `index-B41FnQFB.js`, posé par la principale `00c994e7b`)

| ligne | mesure | résultat |
|---|---|---|
| S1-ma | push d'essai (chaîne notify) | INCONCLUANT `cbd9861ee` : « aktivieren » resté inaktiv 50 s, aucune écriture push_subscriptions — navigateur de test ou produit, non départagé |
| Lohn | AZK manuel, ÜZ, Stundenzettel | `418b2e634` : pas d'instance à mesurer, A17 DONNEE_ABSENTE |
| S1-planung | Doppelbelegung refusée avec motif | en attente à la passation |
| S1-bureau | Stammdaten en lecture seule, refus motivé | après S1-planung |
| QM / QM+Checkliste | âge/marquage ; case cochée nom+heure | NON MESURÉ : la session QM attend son humain |

## Ce qui est tranché (CONSIGNES §0 bis)

- Production après staging vert, règle de déploiement entière (`06a172f9d`).
- Pas de purge d'historique maintenant ; 17 captures retirées de la tête de kampagne (`e9e8079ee`).
- Droits einsatzleiter en production : VOULUS, question close (`34d7d9a81`).
- 1:1 : protège les pointeurs vivants, pas les comptes rendus datés (`a8b04343a`).
