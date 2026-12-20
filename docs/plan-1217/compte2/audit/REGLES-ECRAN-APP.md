# REGLES-ECRAN-APP — les règles d'écran du Chef sur toute l'app (I162, 19.12.2026)

**Branche** : `reprise/c2-seul-regles-ecran-app-1219`, partie de la tête d'essai `reprise/pose-1218-n-essai` @ 9cceb27ef3.
Prod : ni touchée ni lue. Le lot fait suite à I158 (`REGLES-ECRAN.md`, compte 2 seulement) et l'étend à tout `src/**`.

**Livré**
- ce rapport, et l'annexe `REGLES-ECRAN-APP-ANNEXE.md` (chaque ligne candidate avec fichier:ligne, auteur, commit, marque) ;
- le banc permanent `src/__tests__/c2-regles-ecran-app-1219/regles-ecran-app-1219.test.js` (toute l'app, lignes COMPTE2) ;
- le patch du compte 1 `docs/plan-1217/compte2/besoins/I162/ecran-regeln-1219.patch` + `LISEZ-MOI.md`, deux clés fix AUS.

## Méthode

1. **Scan statique** de `src/**` : 4422 sources (.js, .mjs, .jsx, .css), sans tests. Les chemins de paie (lohn*, lohnsaetze*,
   src/lib/lohn*, src/modules/lohn/**, AbwesenheitenView.jsx, woche.js, vertretungQuelle.js, lohnPruefung.js, maLohnSicht.js)
   sont écartés **par leur nom, avant lecture**. Une ligne de commentaire n'est pas jugée.
2. **Auteur** : `git blame` sur chaque ligne candidate. COMPTE2 = compte 2 ; tout autre auteur (Claude, Wilfrid, REPRISE,
   M*, Z1, ASM-*, …) = compte 1.
3. **Paie, hors balayage** : un écran qui importe un fichier de paie est nommé (l'import est cité, la cible jamais ouverte)
   et n’est pas corrigé ici. 294 fichiers sont dans ce cas (liste en fin d'annexe), dont `legacy/App.jsx`, `ma/MaPlan.jsx`,
   `maDesign2/stunden/Stunden.jsx`, `koordination/components/GfCockpit.jsx`, `einsatzsteuerung/components/KontingentPanel.jsx`,
   `lib/planung/vertragsKontingent.js`, `unterkunft/pruefung.js`, `bestaetigung/versionierung.js`.
4. **Rendu** : la BUEHNE d'I132 (16 scènes, 3 profils × 390/1280, toutes les clés V2 « an », sans réseau, horloge figée), jouée
   par le banc d'I158 en mode sonde sur la tête. Résultat : 20 constats, **tous R-date et tous déjà traités** :
   `V2LageVoll.jsx` « Stand: 2026-12-18 » (patch n1-stand) et `PilotBranche.jsx` « Stand …, 2026-12-18 21:50 UTC » (corrigé par
   I158 sur sa branche, pas encore sur la tête). Aucun motif, aucune ville, aucun montant au profil Mitarbeiter ; aucun
   `<select>` ni px rendu. Les correctifs proposés sont aussi prouvés par un rendu (`renderToStaticMarkup`, vitest).

## Tableau par règle

| Règle | Candidats (lignes / fichiers) | Compte 2 | Compte 1 | Ce qui est fait |
|---|---|---|---|---|
| **R-h** « Std. », jamais « h » | 186 / 89 | 1 (faux positif : `audit13.js:110` `k = "24h"`, clé d'horizon) | 185 | patch C1, clé `hotfix:ecran_std_1219` (5 écrans) ; le reste nommé |
| **R-date** jamais d'ISO | rendu : 20 constats | 0 (PilotBranche : I158) | V2LageVoll (n1-stand) | rien de neuf ; `InverseEcht.jsx:100` et `V2Fristen.jsx:38` (COMPTE2) vérifiés : déjà TT.MM.JJJJ / « HH:MM Uhr (TT.MM.) » |
| **R-motif** seulement « abwesend » | 419 / 114 | 0 | 419 | patch C1, clé `hotfix:ecran_abwesend_1219` (Tagesbericht Team) ; le reste nommé |
| **R-ville** (vue MA) | 3 | 0 | 3 (Claude) | nommés, à arbitrer (lieu de Baustelle / contact) |
| **R-montant** (paie ; tout montant au MA) | 373 / 145 | 5 (coûts de bureau, pas de paie, pas MA) | 368 | nommés ; vues MA à arbitrer |
| **R-select** | 14 / 11 | 0 | 14 | **tous en commentaire** : 0 `<select>` réel |
| **R-px** sauf 1px | 11 853 / 346 | 0 | 11 853 | nommés par dossier et auteur (annexe) ; trop vaste pour un patch |
| lookbehind | — | 0 | — | rien |

### R-h — « h » à l'écran, compte 1 (propriétaire : compte 1)

Corrigés par le patch (clé `hotfix:ecran_std_1219`) :

| Fichier:ligne | Auteur | Profil | Avant → clé AN |
|---|---|---|---|
| `src/modules/einsatzsteuerung/components/KontingentMarke.jsx:58, :78` (zone interdite) | M6 (:58), M3 (:78) | Disposition | « 30 / 40 h » → « 30 / 40 Std. » |
| `src/modules/zeitMeldung/ZeitMeldung.jsx:80` | ASM-41-42 | **Mitarbeiter** (Meine Meldungen) | « 2,5 h » → « 2,5 Std. » |
| `src/modules/notifications/glockeLinien.jsx:48` | DIAG | tous (Glocke) | « 24 h » → « 24 Std. » |
| `src/modules/fuhrpark/fahrzeugAkte.js:153-154` | M6.FUHRPARK | Fuhrpark | « 1 T 3 h », « 5 h 12 min » → « … Std. … » |
| `src/modules/unterkunft/components/UnterkunftEntscheidung.jsx:422` | Claude | Büro | « 9,5 h am Steuer » → « 9,5 Std. am Steuer » |

Nommés, non corrigés (la raison est dans la colonne) :

| Où | Auteur | Pourquoi pas ici |
|---|---|---|
| `src/legacy/App.jsx` (11 lignes : 11828-11829, 14128, 21260-21282, 21374-21375) | Wilfrid, Claude, M3 | épinglé **et** importe la paie |
| `src/modules/maDesign2/stunden/Stunden.jsx` (14 lignes, vue MA Stundenkonto) | Claude, Z1, M6.diag | importe `lib/lohn.js`, `lib/woche.js`, `maLohnSicht.js` : paie, hors balayage |
| `src/modules/ma/MaPlan.jsx:357` | M2.s-maplan37 | lot I150e (ne pas refaire) ; importe la paie |
| `src/modules/einsatzsteuerung/components/KontingentPanel.jsx:68, 70, 101`, `lib/planung/vertragsKontingent.js` | Claude | importent `lib/lohn.js` : paie, hors balayage |
| `src/modules/koordination/components/GfCockpit.jsx:725` | Claude | importe `lib/woche.js` : paie, hors balayage |
| `src/modules/unterkunft/pruefung.js:958-959`, `bestaetigung/versionierung.js:168-174` | Claude | importent `lib/woche.js` |
| `src/lib/format.js:235` `stunden()` → « 7,5 h » | Wilfrid | helper partagé, aussi appelé par des écrans de paie : à changer par le compte 1 avec la paie |
| `src/modules/projekte/**` (logic, nachtrag, SollLvMatrix, lnStandMassgeblich, projektPremium…) | Claude, Projektierung | zone interdite ; `einheit: "h"` est souvent une unité de position LV (donnée), pas un libellé |
| `src/modules/ln/**`, `dokumentation/buecher/*`, `statistik/wirtschaft.js`, `tagesbericht/signal*.js`, `lib/planBild.js`, `lib/planNachricht.js`, `lib/aktionen.js` | divers C1 | nommés (annexe) ; suite naturelle de la même clé |

### R-motif — motif d'absence à l'écran, compte 1 (propriétaire : compte 1)

Corrigé par le patch (clé `hotfix:ecran_abwesend_1219`) — c'est la vue où une **personne voit le motif d'une autre** :

| Fichier | Auteur | Profil | Avant → clé AN |
|---|---|---|---|
| `src/modules/tagesbericht/components/StatusSpiegel.jsx` (colonnes, barre, Verteilung) | M3, M8.ctrl, M8.tb2 | Leitung (Tagesberichte Team) | « Urlaub 2 », « Krank 1 » par personne → « abwesend 3 » |
| `src/modules/tagesbericht/components/TeamCockpit.jsx:248` (Legende) | M8.ctrl | Leitung | « Urlaub », « Krank » → « abwesend » |

Nommés, non corrigés :
- **Gestion des absences** (`modules/abwesenheit/**` zone interdite, `AbwesenheitenView.jsx` paie, `verwaltung/**` Urlaub-Anspruch,
  `stammdaten/**`) : le motif y est la donnée gérée par l'administration. À arbitrer par le Chef (règle d'écran contre fonction RH).
- **Saisie du MA lui-même** (`ma-einreichen/MaC2Einreichen.jsx` « Krankmeldung (AU) », `maDesign2/stunden/Stunden.jsx`
  « davon Gutschrift (Urlaub/Krank/Feiertag) », `MeinTagesbericht`/`MonatKalender.jsx`) : son propre motif, qu'il déclare. À arbitrer.
- **Assistant du bureau** (`lib/assistent/**`, `modules/assistent/handeln.js`) : lot I150e, non refait.
- **Texte de démonstration / graines** (`lib/demo/*`, `maTeamB1/seedPalette*`, `planspiel1215/host/planspiel.gen.js` généré,
  `lib/vernetzung/**` zone interdite) : nommés dans l'annexe.

### R-ville — ville pour un Mitarbeiter (propriétaire : compte 1, à arbitrer)

| Fichier:ligne | Auteur | Ce qui s'affiche |
|---|---|---|
| `src/modules/maDesign2/plan/Plan.jsx:646` | Claude | `c.ort` d'un contact de la Baustelle (Einweisung) |
| `src/modules/maTeamB1/TeamChats.jsx:54, :133` | Claude | `held.ort`, le lieu du Einsatz du jour |

Le rendu de la BUEHNE au profil Mitarbeiter (40 villes cherchées) ne montre aucune ville. Ces trois lignes disent **où
travailler** ; le Chef tranche si c'est une « ville pour un MA ». Aucun patch tant qu'il n'a pas tranché.

### R-montant (propriétaire : compte 1 ; compte 2 = 0)

- Compte 2 : 5 lignes, toutes des **coûts de bureau** (`v2/arbeit/profile15.js:24, 44` profils Geschäftsführung et Kraftstoff ;
  `v2/audit1820/naechtePreis.js:14` Übernachtung ; `v2/modell/tafel64.js:115` Mehrkosten ; `v2/ziel/rahmen.js:27` un motif
  de reconnaissance). Aucun montant de paie, aucun dans une vue MA. Pas un défaut.
- Compte 1, vues MA : la **saisie** d'un Tankbeleg (`maB3/TankBlattBeleg.jsx`, `TankNachtraeglich.jsx`, `ma-einreichen` Vorschuss)
  et deux affichages de montant (`maHeute/aufgabenQuellen.js:157`, `zwillingMa/kette.js:87`). À arbitrer : « aucun montant pour
  un compte MA » contre « le MA saisit son ticket ».

### R-select et R-px

- `<select>` : les 14 lignes sont des commentaires (styles.js, SchwarzesBrett, VerlaufView, …). **Aucun `<select>` réel.**
- px ≠ 1px : 11 853 lignes dans 346 fichiers, presque toutes de **CSS en chaîne** (`styles.js`, `styles/refonte/*`,
  `planspiel.gen.js`, `ProjektierungView`…). Auteurs : Claude 4627, Wilfrid 3789, Z1 1128, M3 789, Projektierung 418, …
  (table par dossier dans l'annexe). Compte 2 : 0. Hors de portée d'un patch.

## Banc permanent (compte 2)

`src/__tests__/c2-regles-ecran-app-1219/regles-ecran-app-1219.test.js`, 4 tests :
- périmètre : toute l'app (≥ 3000 sources), aucune de paie ;
- aucune ligne COMPTE2 ne viole select / px / h / motif / montant / date / lookbehind ;
- le patch besoins/I162 existe, ne touche ni paie ni fichier épinglé, sans lookbehind ;
- contre-épreuves : chaque règle mutée rougit, les clés internes (`"24h"`, `art === "urlaub"`, « Gehaltene Leistungen ») restent vertes.

Ne bloque que si le compte 2 écrit une ligne fautive. Le rendu reste le banc d'I158 (`c2-regles-ecran-1219`).

## Bancs (chaque fichier lancé seul, `--maxWorkers=1`)

| Fichier | UTC | Berlin |
|---|---|---|
| `c2-regles-ecran-app-1219/regles-ecran-app-1219.test.js` (branche) | 4/4 | 4/4 |
| `i162-regles-ecran-app/ecran-regeln-1219.test.jsx` (patch, arbre jetable) | 4/4 | 4/4 |
| 18 bancs existants des fichiers touchés par le patch (tagesbericht ×6, unterkunft ×4, fuhrpark ×3, zeitMeldung ×2, kontingent ×2, kopf-trenner, n301) | verts | verts |
| `zwillingRegler/leitstand/f2b-leitstand-1213`, `v2/rueckweg-16-6-1219` (index des fiches régénéré) | 16/16, 16/16 | 16/16, 16/16 |

## Règles absolues respectées

- Aucun fichier de paie ouvert, lu ni modifié : filtre par nom avant chaque lecture, `-g '!…'` sur chaque grep.
- Aucun fichier épinglé touché ; aucun fichier généré modifié à la main (`fichenIndex.json` régénéré par
  `scripts/zwilling-fichen-index.mjs`, dans le patch) ; aucune migration ; aucun lookbehind.
- Rien n'est commis en zone interdite : ce qui y touche (`einsatzsteuerung/KontingentMarke.jsx`) est dans le patch.
