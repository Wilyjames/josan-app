# V10 · DIGEST (généré le 2026-09-04 06:21)

L'état du chantier en une page, calculé, jamais tenu à la main.

ÉTAT DES ORGANES : complétude VERTE (gardes G1/G4/G6/G7) · Porte
ROUGE (CONTROLE, 2026-09-04 00:25) · Œil VERT · SCHIRM ROUGE (LOKAL).

DOSSIERS : 26/26 rédigés.

PRÉ-PHASE CORRECTIONS : 21 lignes ouvertes héritées de la v6
(détail : VORPHASE.md), plus l'ADOPTION du worker 88 : 23 fichiers
modifiés non commités dans l'arbre :
  docs/AUTOPILOT/V10/MIGRATIONS-REFERENZ.json
  docs/AUTOPILOT/V10/MIGRATIONS-WACHE-LETZTER-LAUF.json
  docs/AUTOPILOT/V10/MOBIL-LETZTER-LAUF.json
  docs/AUTOPILOT/V10/OEIL-LETZTER-LAUF.json
  docs/AUTOPILOT/V10/REGISTER/KONSTATE.jsonl
  docs/AUTOPILOT/V10/SCHIRM-LETZTER-LAUF.json
  docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md
  docs/AUTOPILOT/V10/v10-r01-a5-taux-point.jpeg
  scripts/v10/moteur/ronde.mjs
  scripts/v10/schirm/proben/_a9-navi.mjs
  scripts/v10/schirm/proben/a9-r10-durchfuehrung-oeil.schirm.mjs
  scripts/v10/schirm/proben/anmeldeschirm-oeil-matrix.schirm.mjs
  scripts/v10/schirm/proben/lohn-ecran-oeil.schirm.mjs
  scripts/v10/schirm/schirm.mjs
  scripts/v10/schirm/verdikt.mjs
  src/__tests__/agenten-fix-instrument-k1755-k1758-2026-09-03.test.js
  scripts/v10/schirm/proben/_a9-daumen.mjs
  scripts/v10/schirm/proben/_a9-feuer.mjs
  scripts/v10/schirm/proben/m8-k0345-schicht-lebenszyklus.schirm.mjs
  scripts/v10/schirm/proben/m8-k0358-clause28-loeschbestaetigung.schirm.mjs
  scripts/v10/schirm/proben/m8-k1541-n429-stammdaten-verwaltung.schirm.mjs
  src/__tests__/agenten-fix-instrument-k1925-k1928-2026-09-04.test.js
  src/__tests__/agenten-fix-instrument-k1928-daumen-ohne-ziel.test.js

FICHIERS DE LE PROPRIÉTAIRE, jamais touchés par le chantier : .claude/launch.json,
package.json, package-lock.json, capacitor.config.json, la Stellungnahme.

L'ORDRE DU CHANTIER : ① le Greffier (cette page) · ② la pré-phase
corrections, adoption du worker 88 en premier, chaque clôture par la
Porte · ③ la Campagne Zéro s'ouvre par R1 quand la pré-phase est vide.

LA CAMPAGNE DES AGENTS EST FINIE (02→03.09), hors du moteur : 32 agents de
mesure, 245 défauts rapportés dont 112 graves (73 CONFIRMÉS, registre
K-1452..K-1524 ; 39 réfutés) ; le dossier des règles K-1525 est CLOS par
K-1542 ; 45 agents en ont réparé 194 et refusé 37 faute de producteur
(bancs devenus SAINS) ; puis 42 agents, un par banc : 146 preuves
réparées, 39 saines, 13 laissées debout, 31 questions de règle. le propriétaire a
répondu EN BLOC et 15 agents ont posé les 31 règles le matin du 03.09
(migrations 20260903031700 / 090000 / 091000 / 092000, garde à 57, empreinte
des droits e1334423811b). Détail : AGENTEN-BILAN-2026-09-02.md,
AGENTEN-REPARATION-2026-09-02.md, AGENTEN-98-PREUVES-2026-09-03.md,
AGENTEN-V10-NACHT-2026-09-03.md, ENTSCHEIDUNGEN-31-2026-09-03.md.

REGISTRE : 69 des 73 clefs de campagne sont CLOSES ; 4 restent ouvertes
(K-1462, K-1463, K-1468, K-1469 — la dette des écritures muettes).
KONSTATE.jsonl : 1675 lignes, dernier id K-1670, 43 faits ouverts, aucun
mis de côté.

L'APRÈS-MIDI ET LE SOIR DU 03.09, hors du moteur (STOP), trois vagues de
plus : ① LE REJEU SUR LE FAIT (commit b56f3d70) — tout ce que la campagne
avait écarté en lisant le code (37 refusés, 39 sains, 32 réfutés, 6 « faux
positifs » n158) a été REJOUÉ par test fonctionnel : 156 verdicts, 112 sains
prouvés, 37 défauts réels réparés ; n°159 tranché (par la porte de l'écran,
l'homme de la session signe, jamais le service) ; AUSWERTUNG-2026-09-03.md.
② LA BATTERIE DES AXES JOUÉE EN MACHINE (commit 91497602) — 26 agents, un
par Revier : A1-A15 + les cinq volets du transversal, 520 rubriques rendues
(490 jouées, 27 à l'écran, 3 sans objet), 97 défauts mesurés, 78 réparés ;
chaque DOSSIERS/R<nn>.md porte une section VII (verdicts) et VIII (ce que la
réparation a fermé) ; AXES-2026-09-03.md. ③ L'INSTRUMENT : SCHIRM rend « SANS
MESURE » (exit 2) devant un écran indécis avec un jeton vivant, jamais VERT
(K-1713) ; le pool ne copie plus la session du maître — couloir
--ohne-sitzung, connexion par le coffre dans la fenêtre (K-1715) ; la Porte
garde la cause de ses rouges (K-1405/K-1406) ; le balayage du Verlauf lit
spur/pauseSpur, les codes morts sont exactement AKTION_HISTORISCH.

CONSÉQUENCE POUR QUI LIT LA SUITE : ~1 033 fichiers / ~13 800 tests verts,
ZÉRO « expected fail » (plus aucun it.fails debout : un défaut se répare
dans le tick et sa preuve est un it() vert), 2 à 3 minutes sur machine
libre et 6 à 10 sous charge. Ce qu'un banc agenten-axe-* / agenten-reparatur-*
/ agenten-nachspiel-* prouve déjà ne se remesure pas : lis la section
VII/VIII du dossier AVANT de jouer une rubrique. Les 31 règles sont
POSÉES — une sonde qui mesure encore la règle d'hier ne rapporte pas un
défaut, elle rapporte son propre retard.

LES CINQ DÉCISIONS DE DOCTRINE de le propriétaire (concept, ch. 15) restent
ouvertes, sans urgence : liste blanche de l'Exécuteur, fréquences de la
Beweisrunde, horizon de la Morgenlage, environnement d'essai jetable,
approbation du référentiel de l'Œil (posée le 28.08, à confirmer).
