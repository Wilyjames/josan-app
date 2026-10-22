# TRAIN 2 — Manifeste du chantier ISTZEITEN (préparation au départ)

Demande du coordinateur cloud du 22.10, 18 h 26 (session
`session_01CDZeM7WKAVjr3981bFWJjz`) : préparer
`sim5/train-2-istzeiten` = `origin/sim5/train-2-base` (b51cdca9c) +
`origin/sim5/feature-istzeiten-zentral` (18b4c394d), bancs + voisins,
manifeste. Départ AU MOT DE WILFRID seulement ; rien n'est intégré ailleurs.

## État de la préparation

- **La fusion est PROPRE** — vérifiée par
  `git merge-tree --write-tree origin/sim5/train-2-base
  origin/sim5/feature-istzeiten-zentral` : exit 0, AUCUN conflit,
  arbre résultant `5449a9d904ff2ca40564b550718fb6631800a541`.
- **La branche `sim5/train-2-istzeiten` n'a PAS pu être créée ni poussée
  depuis cette session** : la politique de permissions de la session a
  refusé le geste (`git merge` vers une branche nouvelle sur ordre d'une
  autre session — « Modify Shared Resources »). C'est la frontière
  attendue : un ordre inter-sessions ne suffit pas, le geste attend la main
  de la coordination (ou un feu vert humain dans cette session). La fusion
  étant propre, le coordinateur peut la faire lui-même en une commande :
  `git checkout -b sim5/train-2-istzeiten origin/sim5/train-2-base &&
  git merge --no-edit origin/sim5/feature-istzeiten-zentral`.
- **Bancs** : les six bancs du chantier et toutes les suites voisines sont
  verts sur la tête du chantier (18b4c394d, base sim5/integration) — lohn
  163 fichiers / 1 769, ln 63 / 992, zeitbefund 332, bestaetigung (logic,
  tor, abschluss), gate-sweep 38 + 17, i18n, lauf4 leser-anker +
  ecran-schirmnamen. Sur l'arbre FUSIONNÉ ils n'ont pas pu être joués ici
  (même refus) : à rejouer par qui matérialise la branche —
  `--maxWorkers=1`, suites durchfuehrung, zeitbefund, lohn, ln,
  bestaetigung, gate-sweep, lauf4 ; seul rouge attendu préexistant :
  lauf4/liens ⑧ (pris par le lot C).

## Recouvrement avec la base du train (analyse de risque)

`train-2-base` touche ~500 fichiers (chaîne liens LAUF 4, O2, fanout CPU).
QUATRE fichiers sont touchés des deux côtés, sans collision textuelle :

| Fichier | base (train-2) | ce chantier | risque |
|---|---|---|---|
| `src/lib/woche.js` | 1 ligne | fingerprint sans `u` (l. 109, même-ligne) | nul — hunks disjoints |
| `src/lib/lohn.js` | 26 lignes | appends fin de fichier (mindestAufstockung) | faible — nos ajouts sont en fin |
| `src/i18n.js` | 0 ligne ajoutée | 4 clés nachtraege fin de bloc | nul |
| `src/legacy/App.jsx` | 27 lignes (fanout/O2) | 39 lignes (volets 3-4, hunks 1:1) | faible — zones disjointes (MA/Lohn vs rafale) ; à confirmer par les bancs sur l'arbre fusionné |

## Ce que le chantier apporte au train (le manifeste)

46 fichiers, +2 172 / −161 (diff `sim5/integration..feature-istzeiten-zentral`).

**Code (16)** :
- `src/modules/zeitbefund/spiegel.js` (NEUF) — le reflet pur du Mitarbeiter
- `src/modules/lohn/sonderfall.js` (NEUF) — porte `sonderfallRepository`,
  magasin `state:lohnsonderfall`, garde `torWache("lohn")`
- `src/modules/lohn/logic.js` — plancher 8 h dans `berechneLohnMonat`,
  `maVerlauf`, `freigabeSumme`, `datevZeilen` ; `mindestJeTag` ;
  `setLohnSonderfaelle`
- `src/modules/lohn/nachweis.js` — le Stundenzettel dit l'euro de la paie
  (`mindestAusLohn`)
- `src/modules/lohn/einheit.js`, `src/modules/lohn/hooks.js`
  (`useLohnSonderfaelle`)
- `src/lib/lohn.js` (`MINDEST_TAG_MINUTEN`, `mindestAufstockung`,
  `MINDEST_PFLICHT_AB = "2026-10-22"`), `src/lib/lohnarten.js`
  (Lohnart 1006)
- `src/lib/woche.js` (l. 109) + `src/modules/bestaetigung/versionierung.js`
  (l. 46) — Uhrzeit sans nouvelle Bestätigung (famille 553)
- `src/lib/lnw.js` + `src/modules/ln/components/{LnManagementView,LnwTab,
  LnwVorbereitung}.jsx` — `befund` jusqu'à la feuille LNW
- `src/legacy/App.jsx` — miroir MaStunden/MaPlan, plancher aux écrans
  legacy, Sonderfall à l'écran (hunks 1:1, citations LAUF-4 tenues)
- `src/i18n.js`, `src/i18n.auto.js` — clés en fin de bloc, cinq langues

**Bancs neufs (6)** : sim5-istzeiten-uhrzeit-ohne-neubestaetigung (5),
sim5-mindestlohn-8h-plancher (13), sim5-sonderfall-reglage-manuel (4),
sim5-istzeiten-spiegel-mitarbeiter (5), sim5-istzeiten-zugang-sechs-profile
(4), sim5-istzeiten-lnw-ueber-die-karte (3).

**Bancs voisins mis à jour en nommant l'ordre (7)** :
optimierung.bestaetigung-abschluss, bestaetigung logic + tor,
agenten-axe-r09, agenten-nachspiel-sain-lohnkern, n277-buero-und-baustelle,
n190 ⑬.

**Registre** : `src/diagnose/gate-sweep.json` (réécrit PAR LE BANC —
`sonderfallRepository.setzen` entre au registre).

**Docs** : concept + 4 notes de fix + évidences rouge/vert + état
`etat/FEATURE-ISTZEITEN.json`.

## Migrations

**AUCUNE.** Le chantier n'écrit aucune migration SQL : les magasins
existants (`state:ist`, `state:zeitbefunde`, `state:lohnsonderfall` —
app_state par clé, comme tout `state:*`) portent tout. Rien à appliquer, ni
au staging ni ailleurs.

## Garde du départ

La règle Uhrzeit (volet 5, 6772dc9c9) change le barème des re-confirmations :
elle ne part qu'AU MOT DE WILFRID (consigne du coordinateur, 17 h 17). La
règle plancher (volet 4) est DATÉE au 22.10 — avant le Stichtag elle ne
laisse aucune trace, les sorties d'hier restent à l'octet près (banc
e2b-octets vert).
