# besoins/I162 — règles d'écran du Chef, défauts du compte 1 (I162, 19.12.2026)

**Patch** : `ecran-regeln-1219.patch` (12 fichiers, +190 −18). Base : `reprise/pose-1218-n-essai` @ 9cceb27ef3.
`git apply --check` passe sur cette base. Audit complet : `docs/plan-1217/compte2/audit/REGLES-ECRAN-APP.md`.

## Deux clés fix, AUS par défaut, client seulement, sans migration

| Clé proposée | Règle | Écrans (clé AN) |
|---|---|---|
| `hotfix:ecran_std_1219` | « Std. », jamais « h » | KontingentMarke (Disposition), ZeitMeldung « Meine Meldungen » (**MA**), Glocke « 24 Std. », Fahrzeugakte (Dauer), Unterkunft-Entscheidung |
| `hotfix:ecran_abwesend_1219` | seulement « abwesend » | Tagesberichte Team : Status-Spiegel (une colonne « abwesend » = Urlaub + Krank) et Legende |

Clé AUS (absente, « aus », « AN », « ja ») : chaque écran rend **le texte d'aujourd'hui à l'octet**, et les helpers
rendent le MÊME objet (banc ①). Seul le texte affiché change : aucun calcul, aucune donnée, aucune saisie.

## Contenu

- `src/lib/hotfixEcranRegeln1219.js` (neuf, pur) : `ecranStdAn`, `ecranAbwesendAn`, `stdEinheit`, `abwesendListe`, `abwesendZaehlung`.
- 7 fichiers d'écran touchés, une ligne d'import chacun + le libellé :
  `einsatzsteuerung/components/KontingentMarke.jsx` (zone interdite pour le compte 2), `zeitMeldung/ZeitMeldung.jsx`,
  `notifications/glockeLinien.jsx`, `fuhrpark/fahrzeugAkte.js`, `unterkunft/components/UnterkunftEntscheidung.jsx`,
  `tagesbericht/components/StatusSpiegel.jsx`, `tagesbericht/components/TeamCockpit.jsx`.
- Fiches : `docs/schalter/hotfix-ecran-std-1219.md`, `docs/schalter/hotfix-ecran-abwesend-1219.md` (avec Rückweg).
- `src/modules/zwillingRegler/leitstand/fichenIndex.json` : **généré**, régénéré par `node scripts/zwilling-fichen-index.mjs`
  (`--pruefen` vert). Si la base a bougé, rejouer le script plutôt que d'appliquer ce morceau.
- Banc : `src/__tests__/i162-regles-ecran-app/ecran-regeln-1219.test.jsx` (① AUS octet, ② AN Std., ③ AN abwesend).

## Preuve (arbre jetable, base 9cceb27ef3, chaque fichier seul, `--maxWorkers=1`)

| Banc | UTC | Berlin |
|---|---|---|
| `i162-regles-ecran-app/ecran-regeln-1219.test.jsx` | 4/4 | 4/4 |
| tagesbericht : `team-cockpit` 23, `team-kalender` 33, `design3c-schirme` 13, `design3c-aus-empreintes` 5, `design7` 28 | verts | verts |
| unterkunft : `f2-unterkunft-entscheidung-rendu` 11, `r33-entscheidung-nur-lesen-je-rolle` 8, `k311-les-ancres-du-module` 23, `S196-S198-unterkunft` 37 | verts | verts |
| fuhrpark : `hf-1118-fahrzeug-akte` 20, `n1065f-fuhrpark-lot2` 18, `hf-1118-josan-formular` 13 | verts | verts |
| zeitMeldung : `t05-nachmeldung-reklamation` 15, `r10-ist-bestreiten` 10 | verts | verts |
| kontingent : `vertrags-kontingent-zelle-1119` 20, `hf-kontingent-durchgehend-1120/aus-identisch` 6 | verts | verts |
| `hf-texte-1214/kopf-trenner` 1, `n301-das-kreuz-lag-unter-der-kopfzeile` 11 | verts | verts |
| `zwillingRegler/leitstand/f2b-leitstand-1213` 16, `v2/rueckweg-16-6-1219` 16 | verts | verts |

ESLint : 0 remarque sur les 9 fichiers JS/JSX du patch. Aucun lookbehind.

## Paie et épinglés

Aucun fichier de paie ouvert, lu ni modifié. Les écrans qui importent la paie (`KontingentPanel.jsx`, `MaPlan.jsx`,
`maDesign2/stunden/Stunden.jsx`, `GfCockpit.jsx`, `legacy/App.jsx`…) sont **hors du patch** et nommés dans l'audit.
`KontingentMarke.jsx` importe `lib/planung/vertragsKontingent.js` (qui, lui, importe la paie) : le patch ne change que le
libellé de la marque, pas l'import ni la cible. Aucun fichier épinglé touché.

## Ce que le compte 1 doit trancher (hors patch)

1. `lib/format.js:235` `stunden()` (« 7,5 h ») : helper partagé avec des écrans de paie — à passer en « Std. » avec la paie.
2. Motif dans la gestion des absences (abwesenheit, verwaltung, AbwesenheitenView) et dans la saisie du MA lui-même : règle ou fonction ?
3. Ville : `maDesign2/plan/Plan.jsx:646`, `maTeamB1/TeamChats.jsx:54, :133` (lieu du Einsatz) : est-ce une « ville pour un MA » ?
4. Montant au MA : saisie d'un Tankbeleg (`maB3/*`), `maHeute/aufgabenQuellen.js:157`, `zwillingMa/kette.js:87`.
