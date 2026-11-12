# DÉCOUPAGE PAR FICHIER — LN-ORDRE (7 wagons)

État au 12.11, 21:10 heure locale. Auteur : M3.ln-ordre. Cible : **train 36**, sur la base du 35 posé.
Base de la pile : **phase 2 LN** `a/hotfix-ln-papier-2-1112` @361c6f4f88 (contient la phase 1 @92499c14d7), selon la SYNC de M2 du 19:14Z (…87cw) : zone LN libérée pour ln-ordre, `LnManagementView.jsx` à M3.ln-ordre pour le 36, **jeton A pour `src/styles/lnModul.js`** (commit à part). Toujours interdits : App.jsx, styles.js, roles.js, src/lib.

## 1. Têtes (pile refusionnée, nouvelles branches « -2 », aucune réécriture)

Chaque wagon est empilé sur le précédent et ne change rien tant que son interrupteur `read_from` est AUS.

| Wagon | Branche | Tête | Interrupteur | Dépend de |
|---|---|---|---|---|
| W2 — 4 groupes au lieu de 5 Bereiche | m3/ln-ordre-w2-2-1112 | 0e10269cac (module 52be23d0c5 + feuille 0e10269cac à part) | `ln:ordre_reiter` | phase 2 LN @361c6f4f88 |
| W1 — une seule tête | m3/ln-ordre-w1-2-1112 | c6bf3ec98b | `ln:ordre_kopf` | W2 (même fichier LMV, lnOrdre.js) |
| W3a — « Prüfen » sur la lecture Eingang | m3/ln-ordre-w3-2-1112 | aadf1f73f9 | `ln:ordre_zutun` | W1 (lnOrdre.js seulement) |
| W6 — la décision au droit `ln` (D1) | m3/ln-ordre-w6-2-1112 | 55f6ffcf59 | `ln:ordre_entscheid_ln` | W3a (lnOrdre.js seulement) |
| W5 — signature : un mot, une cloche | à faire | — | `ln:ordre_unterschrift` | W6 |
| W4 — chaque profil son écran | à faire | — | `ln:ordre_profil` | W5 |
| W7 — feuille CSS du module (D4, en dernier) | à faire | — | `ln:ordre_css` | W4 |

**Banc de la pile** (tête W6-2, lanceur-piège M2 @fe84f2af50, env sans SUPABASE ni proxy, `./node_modules/.bin/vitest`) : **275/275 fichiers, 3313 tests verts, « tentatives sortantes : 0 »**. Bancs navigateur exclus par filtre-transitif (pour M2.chef-preuves) : design.scroll-ueberall, agenten-11-09-rezepte-dokumentation.

Les anciennes branches (m3/ln-ordre-w2/w1/w3/w6-1112, base phase 1) sont **remplacées** par les « -2 » ; elles restent telles quelles, à ne pas fusionner.

## 2. Fichiers par wagon

Zone = zone réservée hier par M2 (LnManagementView.jsx, BaustellenPostfach.jsx, planFolger.js, ln/*Papier*), **libérée pour ln-ordre le 19:14Z**. « styles/lib » = src/styles/** (compte A) ou src/lib/**.

| Wagon | Fichier | Zone (hier) | styles/lib | Nature |
|---|---|---|---|---|
| W2 | src/modules/ln/lnOrdre.js | non | non | **nouveau** (interrupteurs + table pure) |
| W2 | src/modules/ln/components/LnManagementView.jsx | **oui** (libérée) | non | mêmes lignes, rien d'inséré |
| W2 | src/modules/ln/components/LnBereiche.jsx | non | non | props `gruppen` / `erster` |
| W2 | src/styles/lnModul.js | non | **oui — jeton A** | 5 lignes, **commit à part** 0e10269cac |
| W2 | src/__tests__/ln-ordre-1112/w2-vier-gruppen.test.js, docs/schalter/ln-ordre-reiter.md | non | non | banc, runbook |
| W1 | LnManagementView.jsx | **oui** (libérée) | non | 3 conditions sur des lignes existantes |
| W1 | src/modules/ln/components/LnKopf.jsx, lnOrdre.js | non | non | prop `mitRe`, interrupteur |
| W1 | w1-ein-kopf.test.js, docs/schalter/ln-ordre-kopf.md | non | non | banc, runbook |
| W3a | src/modules/ln/components/LnPostfach.jsx, LnEingangTafel.jsx, lnOrdre.js | non | non | bouton « Prüfen » + ouverture de la ligne |
| W3a | w3-eingang-pruefen.test.js, docs/schalter/ln-ordre-zutun.md | non | non | banc, runbook |
| W6 | src/modules/ln/postfachFile.js, lnOrdre.js | non | non | `postfachRechte` lit aussi `ln` sous AN |
| W6 | w6-entscheid-ln.test.js, docs/schalter/ln-ordre-entscheid-ln.md | non | non | banc, runbook |
| W5 (prévu) | src/modules/ln/zurUnterschrift.js, unterschriftAnfordern.js, components/LnwTab.jsx, LnwVorbereitung.jsx, LnPostfach.jsx ; src/components/SakraMappe.jsx ; src/modules/dateien/components/DokumentAnsicht.jsx | non | non | un mot, une cloche |
| W4 (prévu) | LnManagementView.jsx ; LnPostfach.jsx ; **BaustellenPostfach.jsx** | **oui** (BP : libérée ?) | non | cacher les boutons refusés ; aucun droit changé |
| W7 (prévu) | **nouveau** src/modules/ln/ln-ordre.css, importé par LnManagementView.jsx ; className à la place des 83 `style={{}}` dans src/modules/ln/components/** | LMV oui (libérée) | non (feuille DANS le module) | la feuille reste hors de src/styles |

Hors de tout wagon : App.jsx, styles.js, roles.js, src/lib/** (lnPapier.js, planFolger.js, nachweis.js du hotfix : **lus, jamais réécrits**).

**Le style hors de src/styles** : les 5 lignes de W2 dans src/styles/lnModul.js ont le jeton A (commit à part). Si M2 préfère qu'elles en sortent, elles iront au début de src/modules/ln/ln-ordre.css (W7), importée par LnManagementView.jsx ; c'est le modèle de src/modules/kraftstoff/ma-eingang.css. Le commit 0e10269cac s'enlève alors seul.

## 3. W6 — qui peut / ne peut plus (Annehmen / Korrektur / Archivieren dans le LN-Postfach)

Calculé par `postfachRechte` sur la matrice du **code** (sans surcharge `role_permissions` ; une surcharge en prod peut changer une ligne). Colonnes : décision AUS, décision AN, dépôt AUS → AN.

| Profil | Libellé | Décision AUS | Décision AN | Déposer (ablegen) | Effet |
|---|---|---|---|---|---|
| `master` | Administrator | oui/oui/oui | oui/oui/oui | oui → oui | garde |
| `chefin` | Geschäftsführung | oui/oui/oui | oui/oui/oui | oui → oui | garde |
| `teamleiter` | Teamleiter | oui/oui/oui | non/non/non | oui → oui | **perd la décision** |
| `einsatzleiter` | Einsatzleitung | oui/oui/oui | non/non/non | oui → oui | **perd la décision** | _(prod 12.11 : einsatzleiter a schreiben.ln → il GARDE la décision)_
| `unterkunft` | Unterkunft | non/non/non | non/non/non | non → non | — |
| `fahrgemeinschaft` | Fahrgemeinschaft | non/non/non | non/non/non | non → non | — |
| `statistiker` | Statistiker | non/non/non | non/non/non | non → non | — |
| `kraftstoff` | Kraftstoff | oui/oui/oui | non/non/non | oui → oui | **perd la décision** |
| `fuhrpark` | Fuhrpark | oui/oui/oui | non/non/non | oui → oui | **perd la décision** |
| `verwaltung` | Verwaltung | oui/oui/oui | non/non/non | oui → oui | **perd la décision** |
| `lohn` | Lohnbuchhaltung | oui/oui/oui | non/non/non | oui → oui | **perd la décision** |
| `material` | Materialwirtschaft | non/non/non | non/non/non | non → non | — |
| `lnb` | LN-Management | oui/oui/oui | oui/oui/oui | oui → oui | garde |
| `projektmanager` | Projektmanager | non/non/non | non/non/non | non → non | — |
| `qm` | Qualitätsmanagement | non/non/non | non/non/non | non → non | — |

Sous AN, 6 profils perdent la décision et **gardent le dépôt** : Teamleiter, Einsatzleitung, Kraftstoff, Fuhrpark, Verwaltung, Lohnbuchhaltung. Admin, GF et LN-Management la gardent.
**Limite** : la porte serveur du Postfach juge encore « dateien » ; l'écran grise le geste et donne le motif, mais un appel direct passerait. L'imposer côté serveur demande que M2 décide (porte ou migration). La matrice des profils sera faite au 36 (M2).

## 4. Ce que M2 doit valider
1. La pile W2 → W1 → W3a → W6 (têtes ci-dessus) pour le **train 36**.
2. Le jeton lnModul.js tel qu'utilisé (commit à part), ou la sortie vers ln-ordre.css (W7).
3. W4 touche BaustellenPostfach.jsx : il est libéré avec le reste de la zone ?
4. W6 : la limite côté serveur (porte `dateien`) : accepter l'écran seul pour le 36, ou ajouter la porte.
