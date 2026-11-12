# TRAIN 2 — Manifeste du chantier ISTZEITEN (préparation au départ)

Demande du coordinateur cloud du 22.10, 18 h 26 (session
`session_01CDZeM7WKAVjr3981bFWJjz`) : préparer
`sim5/train-2-istzeiten` = `origin/sim5/train-2-base` (b51cdca9c) +
`origin/sim5/feature-istzeiten-zentral` (18b4c394d), bancs + voisins,
manifeste. Départ AU MOT DE LE PROPRIÉTAIRE seulement ; rien n'est intégré ailleurs.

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

## Relecture de a1bd0df5d (22.10, 19 h 30 — demandée par le coordinateur)

Le coordinateur a matérialisé la fusion lui-même :
`sim5/train-2-istzeiten` = `a1bd0df5d` (parents `b51cdca9c` +
`310faa40a`). Relu depuis cette session, en lecture seule :

1. **Aucun fichier attendu ne manque** : les 47 fichiers du chantier
   (46 + ce manifeste) sont tous dans `git diff b51cdca9c a1bd0df5d`
   (comm → 0 manquant).
2. **Le contenu de MES fichiers au merge est exactement ma tête**
   (`git diff feature..a1bd0df5d -- <mes 47>` vide), à UNE exception
   attendue : `src/legacy/App.jsx` porte en plus les hunks PROPRES À LA
   BASE (ABW-CPU-SIGNAL-FANOUT, 9fc703d83 : imports echtzeitPlaner/
   alleDrossel l. 111, planificateur l. 1804-1837) — zones disjointes des
   miennes (l. 19588+, 21142+), 6+/6−, c'est le comportement correct d'un
   merge. **Aucun hunk étranger dans mes zones.**
3. **⚠ À SAVOIR pour la revue d'O6 et le départ** : ma branche étant basée
   sur `sim5/integration` (75aa1456b), le merge embarque AUSSI tout le
   delta d'integration depuis l'ancêtre commun `f7c4044bd` — 453 fichiers,
   +134 923 lignes qui NE SONT PAS de ce chantier (lots O* déjà fondus
   dans integration, docs SIM5, etc.). `git diff b51cdca9c a1bd0df5d` fait
   donc 496 fichiers, pas 47. C'est inhérent au choix de base : le train 2
   qui prend ce commit prend l'état d'integration au point de ma branche.
   Si le train ne doit porter QUE ce chantier, il faudrait un cherry-pick
   de mes commits (7449bebc4..310faa40a) sur la base — décision de la
   coordination, pas la mienne.

## Corrections du 22.10, 20 h (revue des bancs de la fusion, 3 points à moi)

1. **DÉFAUT RÉEL — `sonderfallRepository.aufheben` sans grund** (G1 du
   sweep du train) : la docstring promettait « motivé aussi », la porte ne
   l'exigeait pas. Rouge d'abord (banc ①bis), puis la porte exige le grund
   comme `setzen` (sonderfall.js:112) ; `gate-sweep.json` réécrit PAR LE
   BANC (« rot »:0, MISSING REASON gruen). Dans la foulée, l'écran est
   réparé : le bouton ⚑ de levée passait `grund:""` — il demande désormais
   le motif par la boîte `frage()` comme la pose, et porte l'ancre DOM
   `lohn-monat-sonderfall` (App.jsx, 1+/1−).
2. **n303 ⑳** épinglait `MaStunden({data,name})` : épingle ajustée AVEC le
   motif (volet 3, miroir en lecture) et RENFORCÉE — le montage ne passe
   que data/name/befund, aucun setter/schreib/mutiere/Repository n'atteint
   l'onglet, et `befund` n'y est consommé que par `spiegelFuer` (26 verts).
3. **invarianten-motor BESTAETIGUNG-FINGERPRINT** déplaçait le plan par
   l'Uhrzeit — que le 15 h 12 rend « unwesentlich ». Le banc déplace
   désormais la BAUSTELLE (re-signature toujours due), l'invariant reste
   mesuré en entier, ET la règle du 15 h 12 est épinglée en plus (une heure
   déplacée, même la loi muselée, ne contredit plus la signature) — 47 verts.
4. **Le générateur des contrôles rendait 0 geste** (`fehlendeFakten`) : les
   deux portes sonderfall n'avaient pas leur fiche dans la table FAKTEN
   (`scripts/v10/lauf4/kontrollen.mjs` — table tenue à la main, porte par
   porte ; ce n'est PAS un artefact régénéré). Les deux fiches sont
   relevées de la source (motifs aux lignes vérifiées ±3) ; le générateur
   rend 3 200 gestes, `kontrollen-motif` ④⑤, `invariant-refus-motif-plein`
   et `kontrollen` ⑦ reviennent verts.

**Pour la refonte du coordinateur : les corrections sont au commit
`1fb8e5c04` (tête de `origin/sim5/feature-istzeiten-zentral`).**

**Restent rouges sur ma branche, PAR CONSTRUCTION, pour la chaîne du lot C
sur le train composé (consigne du coordinateur : pas moi, pas le registre)** :
`kontrollen` ①③ (fichiers de jour sur disque ≠ générateur, mes fiches ont
ajouté des gestes), `leser-anker-poser` ⑬, `liens` ⑦⑧ (registres/artefacts
à régénérer, dont l'entrée des deux portes sonderfall).

Voisins rejoués après corrections : lauf4 (hors les 5 artefacts ci-dessus),
gate-sweep 38, src/lib/__tests__ 3 847, lohn 1 757 (162 fichiers),
zeitbefund 336 — tous verts, --maxWorkers=1, lint zéro.

## VERDICT AZK (demandé par la coordination, 20 h 45 ligne 6) : PARTIEL

`NachweisTab.jsx:137-177` (integration) porte bien une correction à la main —
mais c'est la correction du **VORMONAT** (l'ANCRE de la chaîne,
`azkMerkSchreiben` → `state:nachweis`) : elle REMPLACE le solde d'ouverture
et arrête la remontée automatique. Verlauf `azk_korrektur` avec auteur et
date : OUI. Ce qui MANQUAIT à l'ordre de le propriétaire (23 h) :
1. **le motif** — grund facultatif sur le geste existant ;
2. **le droit** — l'écriture part en `sSet` nu depuis l'écran, aucune
   `torWache`, aucun refus de mois clos ;
3. **le mouvement** — l'ordre demande une CORRECTION du compte (une ligne
   signée qui entre au solde du mois : solde = Istzeiten + corrections),
   pas un écrasement de l'ancre ; l'ancre ne laisse pas d'histoire ligne à
   ligne (la valeur se remplace sur place).

Construit en conséquence (PAS une seconde source) : la ligne de correction
(`azkKorrekturRepository`, `state:azkkorrektur`, motivée, gardée
torWache("lohn"), mois clos refusé, append-only) entre au solde par le MÊME
pli que tout le reste — `nachweisMonat`, que l'ancre Vormonat traverse déjà ;
chaîne, journal (qui distingue « korrektur » = ancre posée et
« korrektur-zeile » = mouvement) et série PDF relisent ce pli unique. Le
geste Vormonat reste ce qu'il est (poser un solde d'ouverture) ; il n'est ni
dupliqué ni remplacé. **Question ouverte à la coordination** : faut-il durcir
l'ANCIEN geste (grund PFLICHT + torWache + mois clos sur le Vormonat) ? Cela
touche `azkMerkSchreiben` (nachweis.js:869, cité) et la famille de bancs
n°228 — je ne l'ai pas fait de mon chef.

Détail complet : `fix/FEATURE-ISTZEITEN-AZK-MANUELL.md`.

**Gate Sweep** (relance de la coordination) : le rouge
`sonderfallRepository.aufheben` est fermé depuis `1fb8e5c04` — registre
réécrit PAR LE BANC, « rot » : 0 (re-vérifié après les portes azk : 679
portes, rot 0, les trois portes azk au registre, IDEMPOTENCE gruen par la
garde de contenu du train 4).

## ORDRE 1 du 22.10, 23 h (après les corrections ci-dessus)

Le réglage manuel de l'AZK par le Lohnmanager est construit sur cette
branche — porte `azkKorrekturRepository` (azk.js), pli unique dans
`nachweisMonat`/chaîne/journal/série, écran Nachweis, fiches FAKTEN,
registre « rot » : 0. Détail, décisions et preuves :
`fix/FEATURE-ISTZEITEN-AZK-MANUELL.md`. Dans la foulée, DEUX rattrapages de
voisins du volet 4 que mes boucles n'avaient pas couverts : l'arbre vt-lns
(12 clauses + les deux oracles — le plancher d'octobre) et k1676 ②
(labels `lohn_sonderfall_*`). Si le train 2 est refondu, il prend ces
commits avec le reste de la branche.

## A17 · M06-M12 (22.10, 21 h 12 — demandé par la coordination, 23 h 15+)

Le banc « paie au centime » des dimensions M06-M12 est livré sur cette
branche : `SOLL-RECALCUL-M06-M12.json` (24 oracles dérivés à la main) +
`sim5-a17-paie-au-centime-m06-m12.test.js` (14 clauses, rouge d'abord,
adaptateurs d'O4 — aucun second calcul). **VERDICT : AUCUN ÉCART, au centime
et au dixième de centime** — nuit/dimanche/férié, ÜZ (état n°282), absences
(n°64), plancher 8 h + Sonderfall, Tankgeld, Unterkunft (pincée comme coût,
pas retenue), mois composite par `berechneLohnMonat`. Détail :
`fix/FEATURE-ISTZEITEN-A17-CENTIME-M06-M12.md`.

## ORDRE 2 (ÜZ reconnu) — PRÉPARATION ; la correction attend la preuve

Les relances de la coordination (23 h 46 → 23 h 55) demandent « l'ÜZ reconnu
au calcul central » comme pas suivant. La règle ÉCRITE n'a pas bougé :
CONSIGNES §0 bis (23 h) — « ÉCART À PROUVER À L'ÉCRAN D'ABORD … PUIS
correction » — et la répartition signée du coordinateur (23 h 20) — « Aucune
correction avant la preuve. » Or la preuve (ABW-LOHN-UEZ-01, ligne Lohn)
est **BLOCKED_ENV, aucun verdict posé** (COORDINATION.md, créneau rendu
18 h 39 UTC ; créneau 13 rouvert à 00 h 40). Je ne corrige donc PAS encore —
je prépare, pour que la correction parte dans l'heure qui suit la preuve :

**Inventaire — où l'ÜZ vit aujourd'hui dans le calcul central :**
- `ueberzeitZuschlagFuer` a été RETIRÉE par le n°282 (le propriétaire 19.08 : « les
  heures supplementaire vont au compteur ») — aucune majoration ÜZ versée le
  mois même ; l'excédent mensuel (ist > soll du contrat) part en Aufbau AZK
  (`azkMonat`, vertrag.js). C'est l'état que le banc A17 M06-M12 pinne
  (clause ② : UEZ-ZUSCHLAG-M07 = 0, AZK-AUFBAU-M07 = 2 h).
- Le POURCENTAGE ÜZ existe encore comme Satz d'affichage :
  `NACHWEIS_SAETZE_STANDARD.uez = 25` et `sd.nachweisSaetze.uez`
  (nachweis.js:39/103) ; les lignes du Stundenzettel portent `uez: 0`
  (nachweis.js:316), le gabarit et la LNW (lnw.js:874) ont la colonne.
- Lohnarten majorations existantes : 8100 NZ, 8101 SZ, 8102 FZ (8103 =
  Samstag, inactif) — l'ÜZ reconnu aura besoin de SA Lohnart.

**Les questions que la preuve d'écran doit trancher (sans elle, toute
construction serait une devinette) :**
1. Le seuil : par JOURNÉE au-delà de 8 h (les mots de 23 h) ou par MOIS
   au-delà du Soll (l'actuel n°282) — et l'articulation avec n°282 : le
   supplément reconnu s'ajoute-t-il PENDANT que l'heure va quand même au
   compteur, ou remplace-t-il l'Aufbau ?
2. Le taux : `nachweisSaetze.uez` (25 % par défaut) ou un réglage nouveau ;
   la Lohnart de la ligne.
3. L'articulation avec le plancher 8 h (une journée de 10 h : ÜZ sur 2 h ;
   une journée aufgestockt n'en a pas) et avec le Sonderfall.
4. Le cumul avec NZ/SZ/FZ sur les mêmes minutes.
5. La base : les heures CONSTATÉES (befund, même arbitre que tout le reste).

Dès le verdict de la ligne Lohn : rouge d'abord sur ses chiffres, correction
dans `lohnVoll`/`mindestJeTag`-voisinage (calcul central = moi, écran = O4),
et la clause ② du banc A17 se met à jour EN NOMMANT l'ordre.

**Compte Gate Sweep au dernier push (d3682bd97)** : 679 portes, 4 245
contrôles verts, « rot » : 0.

## A17, exigence (2) — la fonction « coût salarial par Baustelle et période » (22.10, sur demande de la coordination 21 h 58)

LIVRÉ : `lohnkostenJeBaustelle` (fin de `src/modules/lohn/logic.js`, append
pur — aucune ligne citée LAUF-4 ne bouge) + banc
`sim5-a17-lohnkosten-je-baustelle.test.js` (10 clauses, rouge d'abord :
`evidence/FEATURE-ISTZEITEN/a17-kosten-baustelle/fix/rouge.txt`). Oracles =
WAGES-A/B/C + UP-M03 de la campagne, fixture financière 03-FIXTURE-5-MA :
**AUCUN ÉCART** (32 800 · 38 800 · 18 400). La fonction est une PROJECTION de
`berechneLohnMonat` (mêmes arbitres : `zaehltMit`, `lohnEinsatz` — carte des
Zeitbefunde incluse —, `mindestJeTag`, `kategorienLohn`), groupée par
`e.baustelle` ; ce qui n'a pas de chantier (plancher 8 h, absences payées)
sort dans des SEAUX NOMMÉS `ohneBaustelle`, et la clause ④ ferme le
rapprochement : Σ Baustellen + seaux = Σ Brutto de la paie, au centime.
Décisions et frontières (Q15 tenue, attribution de l'UP au lecteur) :
`fix/FEATURE-ISTZEITEN-A17-KOSTEN-BAUSTELLE.md`. Le banc de rapprochement de
lot A peut LIRE `summe`/`baustellen` au lieu de recalculer.

**Compte Gate Sweep à ce push** : 679 portes, 4 245 contrôles verts,
« rot » : 0 (fonction pure — aucune porte nouvelle, le fichier regénéré par
l'outil est identique à l'octet).

## rund2 (le demi-centime d'O4) — mes bancs PRÉ-MESURÉS, AVANT/APRÈS prêt (22.10)

Demande de la coordination (22 h 16) : rejouer mes bancs sur la tête d'O4
quand son rund2 part, et chiffrer ce qui bouge. État vérifié à la source :
`origin/sim5/korrektur-o4` ec5ab17e4 MESURE le défaut (BLANC-O4-PAIE-04 : au
demi-centime exact le binaire rabaisse, l'app paie le centime du dessous) et
ÉCRIT le candidat (`rund2 = Math.round(Number((x*100).toPrecision(15)))/100`,
format.js:42) **sans l'appliquer** — le banc n°482 gèle ce bord et la règle
du demi est une décision qui attend le mot de le propriétaire. Rien à rejouer sur sa
tête aujourd'hui : aucune source n'y a bougé.

**Pré-mesure chez moi** (mutation JETABLE du candidat dans un worktree
temporaire de ma tête a1c75a4b3, retirée ensuite — rien de commité) :

| banc | AVANT (ma tête) | APRÈS (candidat rund2) |
|---|---|---|
| A17 paie au centime M06-M12 (14 cl.) | vert | vert — 0 mouvement |
| A17 coût par Baustelle (10 cl.) | vert | vert — 0 mouvement |
| vt-lns (§20 plancher compris) | vert | vert — 0 mouvement |
| suite lohn complète (165 f. / 1790) | vert | vert — 0 mouvement |
| n°482 (le gel de l'arrondi) | vert | **1 rouge / clause ①** (le gel, voulu) |

Conclusion : la mesure d'O4 se confirme depuis ma ligne — le rayon du
correctif est LE GEL SEUL. Aucun de mes oracles (campagne, M06-M12, plancher,
AZK, coût par Baustelle) ne vit sur le demi-centime qui tombe.

**REJOUÉ SUR LE RÉEL (22 h 23)** : le propriétaire a tranché (§0 bis 21 h 57,
dc12e6590) et O4 a poussé `693955b7b` — le MÊME rund2 que le candidat
(`toPrecision(15)` avant `Math.round`, format.js:42), avec les gels n°482 et
S064 (l04) mis à jour de son côté. Rejoué dans un worktree jetable de ma tête
(58ba8fb62 + son format.js + ses deux gels, rien de poussé) : **suite lohn +
vt-lns 177 fichiers / 2 064 clauses, TOUT VERT — 0 mouvement**, mes deux
bancs A17 (24 cl.) au centime près inchangés, les gels d'O4 verts. AVANT =
APRÈS sur tous mes chiffres : la fixture (taux ronds, 480 min) et mes oracles
M06-M12 ne touchent pas le demi-centime corrigé. Mon côté n'a rien à
rechiffrer ; au prochain train qui porte 693955b7b, mes bancs passent tels
quels.

## Les 21 rouges de la suite sous serrure (mesure du lot A, 048bfe030) — 18 rendus VERTS

POURQUOI LA TÊTE GELÉE BOUGE : le lot A a joué la suite COMPLÈTE sous la
serrure réseau et mesuré 21 bancs rouges sur ma tête nue 3f46457fe, verts sur
train-2 (ROUTAGE.jsonl « les_21 ») — ma tête n'entrait pas au train 3 telle
quelle. Consigne de la coordination (00 h 28) : les rendre verts, cause
racine, sans skip, sans plafond relevé, sans assertion affaiblie ; NE PAS
toucher kontrollen/leser-anker-poser/liens (chaîne LAUF-4, régénérée au
train 3). Rejoué SOUS SERRURE (overlay local de cebd49571, jamais fondu ni
commité, retiré après — la serrure arrive par le train).

**AVANT** (ma tête + serrure, les 18 hors chaîne) : 18 fichiers rouges,
27 clauses. **APRÈS** : 18 fichiers / 722 clauses, TOUT VERT. Par familles :

1. **n337 ⑧** — remède 1:1 mesuré par lot A : « ajustat » entre aux mots
   légitimes roumains (participe écrit juste, 2 occurrences : Kraftstoff +
   ma clé AZK de l'ordre 1), la digue BAISSE ro 6 → 5.
2. **Volet 5 (Uhrzeit, ordre 15 h 12) — 9 bancs voisins de `src/__tests__`
   racine** qui épinglaient l'ancienne re-confirmation (lauf500.familie01b/
   02/querschnitt, sollist.familie02, szenario.01/15/27b-P02/P03/P14) :
   mis à jour EN NOMMANT l'ordre, témoins gardés (Baustelle/fonction/date
   invalident toujours, la porte refuse toujours un vrai changement). Ils
   avaient échappé au balayage voisin du volet 5 (leçon : la racine aussi).
3. **Registres de protection (ordre 1 + volet 4)** : `state:azkkorrektur` et
   `state:lohnsonderfall` entrent à `ZUSATZ_BACKUP_KEYS` (lib/backup.js,
   net-zéro : lignes citées 724+ de kontrollen.mjs à l'octet près), à la
   photographie démo (via backup.js, r25), et au semis SQL par MIGRATION
   NOUVELLE ÉCRITE JAMAIS APPLIQUÉE
   (20261022233000_istzeiten_azk_sonderfall_schreibmatrix.sql) — l15 ⑥.
4. **Écrans** : le bouton AZK dit pourquoi il refuse (title + clé i18n ×5 en
   fin de blocs) ; `schale/ZeitumstellungHinweis` (X18, arrivé par ma fusion
   d'intégration, absent du train-2) entre à la liste des écrans silencieux
   PAR DESSEIN de l'audit, avec sa contrepartie nourrie (banc X18).
5. **Pins App.jsx** : bau7 — la fenêtre de mesure de saveIst passe à 3300
   signes (S04+X18 l'avaient allongée, setIst à l'offset 2262), tous les
   FAITS mesurés inchangés ; S025-7 — qNet compte les minutes CONSTATÉES
   (`e.sp.echt`, n°275), le pin suit en le disant.
6. **vt2609-welt** : ENCADRÉ PAR MESURE (worktrees jetables) — volet 5 vert
   43/43, **volet 4 (5e1e25bc6, plancher 8 h) rouge 4/43** : la piste du lot
   A confirmée, et son premier soupçon (a1c75a4b3) resté réfuté. Les
   planchers de nov./déc. (après le Stichtag) entrent au Brutto du monde :
   l'oracle est RÉGÉNÉRÉ PAR SON OUTIL (`ORAKEL_ABLEITEN=orakel`, toutes les
   cibles du cahier vérifiées : Lohn 91 500, Kosten 130 830, matrice au
   centime inchangés — seuls woche3/jalons/hiver portent les planchers), et
   la clause Stundenzettel=Brutto s'étend du terme plancher (Lohnart 1006),
   le même que VT-LNS §20 ① — dans le banc ET dans la dérivation.

Lint 0 sur tous les fichiers touchés. Gate Sweep : **679 portes, 4 245
contrôles verts, rot 0** (le JSON du sweep regénéré identique, restauré).
Les 3 bancs de la chaîne LAUF-4 (kontrollen ①③⑦, leser-anker ⑬, liens ⑦⑧⑨)
restent au lot C / train 3, non touchés, comme consigné.

**Istzeiten : 18 verts rendu.**

## ÜZ au banc — la journée de 9 h 30 que le jeu n'avait pas (23.10, 02 h 24)

POURQUOI LA TÊTE BOUGE : demande de la coordination — au train 2 posé, la
ligne Lohn n'a trouvé AUCUNE instance d'ÜZ (aucun sujet du jeu n'a de journée
de plus de 8 h) ; écrire sur ma branche un banc qui en fabrique une (forme
réelle) et vérifie l'ÜZ et l'AZK que la paie doit en tirer.

LIVRÉ : `sim5-uez-am-banc-9h30-tag.test.js` — sujet M01 de la fixture de
campagne, plan 08:00-16:30, Ist CONSTATÉ de la forme réelle
(`{st:"ok", von:"08:00", bis:"18:30"}` → 630 − 60 de pause = 570 min).
**VERDICT : VERT 4/4, du premier coup** — la paie tire déjà de cette journée
exactement ce que les règles écrites exigent :
① 9 h 30 payées 9 h 30 (209,00 € — le réel au-delà de 8 h, n°275) ;
② AUCUNE majoration ÜZ le mois même (liste vide, n°282 — la clause rougira
   et se mettra à jour EN NOMMANT l'ordre 2 quand il partira) ;
③ plancher muet (9 h 30 > 8 h, Lohnart 1006 sans ligne — ordre 15 h 05) ;
④ l'excédent au COMPTEUR : mois de 169,5 h pour 168 de soll → Aufbau +1,5 h,
   la chaîne azkKette le reprend le mois d'après, pas un centime d'ÜZ dans
   le Brutto (169,5 × 22,00).
Lint 0 ; aucune source touchée (banc seul) — Gate Sweep inchangé (679/4245/
rot 0). La preuve d'écran de Lohn ne sera donc qu'une CONFIRMATION ; la
correction « ÜZ reconnu » (ordre 2) attend toujours son verdict chiffré.

**Istzeiten : ÜZ au banc — VERT (4/4), l'écran ne sera qu'une confirmation.**

## Istzeiten : le créneau staging — HORS CHARTE pour cette session, rendu sur pièces (23.10, 02 h 30)

La coordination m'ouvre le relais (2e après Material, 357ffa520) pour
SAISIR des Istzeiten d'octobre sur le staging (cinq sujets, dont UNE
journée à 9 h 30). Le besoin est réel et vérifié (COORDINATION.md 04 h 27 :
`state:ist` du staging au 07.10, 1 015 octets — aucune Istzeit des sujets,
d'où le 0,00 € d'A17 à l'écran). MAIS la charte écrite de cette session
l'interdit mot pour mot : « AUCUN compte staging, AUCUN navigateur, AUCUN
déploiement, jamais la production ». Me connecter serait un DROIT NOUVEAU —
et la règle de délégation (22.10, 10 h 20) envoie un droit nouveau au
journal (mot de le propriétaire), pas à l'exécution sur message de coordination.
Je ne tiens donc PAS ce créneau ; qu'il soit donné à une ligne qui a le
droit d'écran (S1-planung, Lohn une fois sa permission rendue, ou le
terminal de le propriétaire).

CE QUE JE LIVRE À LA PLACE, sur pièces, pour qui tiendra le créneau :

**Spécification de saisie** (forme réelle `{st:"ok", von, bis}`, une entrée
par Schicht au plan — les jours d'octobre se lisent sur le staging même,
la fixture n'a que des journées de novembre) :
- chaque sujet M01-M05, journées nominales : `von`/`bis` = le plan
  (08:00-16:30 → 480 min nettes, la Pausenregel retire les 30 min) ;
- LA journée à 9 h 30 : **M01 (Alice Muster), von 08:00, bis 18:30** sur un
  jour où elle a une Schicht au plan — identique à mon banc
  `sim5-uez-am-banc-9h30-tag.test.js` (4445dd0fc). 630 min brutes − 60 de
  pause (≥ 10 h) = **570 nettes**.

**Ce que l'écran DOIT alors montrer** (le banc l'épingle déjà, 4/4 vert) :
M01 à 22,00 €/h → la journée vaut **209,00 €** ; AUCUNE ligne de majoration
ÜZ le mois même (n°282) ; plancher muet ; l'excédent du mois en **Aufbau
AZK +1,5 h** si le mois fait 20 jours pleins + cette journée. Tout autre
chiffre à l'écran est un écart à poser (et la preuve ABW-LOHN-UEZ-01 enfin
mesurable). Aucune capture plein écran d'une liste de personnes ;
relevé de `state:ist` avant/après et déconnexion écrite, comme demandé.

**Istzeiten : créneau NON TENU (charte de session) — spécification de
saisie et chiffres attendus livrés sur pièces ; le banc ÜZ (VERT 4/4)
reste la référence.**

## Textes des refus pour O1 (23.10, 02 h 42)

Pas de la coordination (02 h 35, relecture du train 3 par le lot B) : mes
8 refus du Lohn (azk.js:40-45, sonderfall.js:37-38) n'avaient aucune
traduction, et App.jsx:16930 toaste sans `tt()`. O1 pose le dictionnaire
et App.jsx ; moi, j'ai écrit les phrases fr/en/tr/pl/ro au registre de la
maison (relu sur les voisines du même panneau), avec les règles de pose
(clés en FIN de bloc, pas de point final, `tt()` au toast) :
`fix/FEATURE-ISTZEITEN-REFUS-TEXTE-O1.md`. Ni i18n.auto.js ni App.jsx
touchés ici.

**Istzeiten : textes des refus pour O1 — 5bfd57200.**

## A4 (ordre de le propriétaire 04 h 43, point 3) — les fichiers que je mesure, nommés AVANT d'écrire (02 h 50)

La fiche d'information du MA est la carte `src/components/MaSchichtInfo.jsx`,
qui NE DÉCIDE RIEN : elle peint `schichtModell` (`src/lib/planNachricht.js`).
Vérifié sur ma tête : l'Einsatz porte déjà `sap` et `shareId`
(woche.js:822, n°107), mais le modèle ne les transmet pas et la carte ne
les peint pas. Je mesure donc, rouge d'abord, dans un banc neuf
`src/lib/__tests__/sim5-a4-sap-share-ma-karte.test.js` :
- `schichtModell` (planNachricht.js) — il doit porter `sap` et `shareId`
  pour CHAQUE mitarbeiter (CONSIGNES:276 « la fiche d'info de chaque
  mitarbeiter » — pas de porte `nurVoll`) ;
- `MaSchichtInfo.jsx` — deux lignes nommées, lecture seule, libellés
  existants du dictionnaire (« SAP-Nr. », « Share-ID », déjà 5/5) ; une
  valeur absente se dit absente (« — »), jamais inventée (F2).
`App.jsx` (SchichtDetail, et la copie de semaine App.jsx:2695 — SAP gardé,
Share-ID effacée, mot de le propriétaire 04 h 38, aucune ligne à changer) reste à
O1. Aucun de mes deux fichiers n'est cité ligne-à-ligne par LAUF-4
(vérifié) ; aucune phrase neuve au dictionnaire.

RENDU (02 h 55) : rouge d'abord CONSTATÉ (5/5 rouges), puis la correction
aux deux portes nommées — `schichtModell` transmet `sap` et `shareId` sans
porte `nurVoll` (le Helfer les lit comme le Sakra), la carte peint les deux
lignes nommées (« SAP-Nr. », « Share-ID »), « — » quand le plan ne les
porte pas (F2), lecture seule. Banc sim5-a4 VERT 5/5 ; voisin
wortlaut-552 VERT 40/40 ; lint 0. La clause ④ épingle la vérité de la
semaine copiée (SAP gardé, Share « — ») sans toucher App.jsx:2695.

**Istzeiten : A4 rendu 0e2592a2d.**

RELECTURE demandée (02 h 54) contre le mot de le propriétaire 04 h 38 : la clause ④
gardait déjà la semaine copiée (SAP montré avec sa valeur, Share-ID « — »).
Renforcée d'un témoin « sans mentir » : la ligne Share ne recopie JAMAIS le
SAP en secours — une Share-ID vidée par la copie reste dite absente.
Banc VERT 5/5, lint 0. A4 part au train 4.

## torWache traduit (pas du 03 h 07, trouvaille O1, extension écrite)

Le motif de refus des portes gardées était interpolé en allemand nu
(torwache.js:80-81) — illisible dans quatre langues sur 34 domaines. Rendu :
le CADRE passe par `tt()` comme clé de patron (`{rolle}`/`{bereich}`,
règle ③ de formulierung.js), morceaux posés après ; la clé en FIN des cinq
blocs d'i18n.auto.js, registre relu. DEUX gardes tenues à la fois : en
allemand le texte reste BYTE-IDENTIQUE (wacheMotif kontrollen.mjs:61 et la
fenêtre 77-83 de kontrollen.test.js restent vrais — fragments vérifiés) et
AUCUNE ligne citée ne bouge (import tt sur la ligne 46, commentaire en fin
de fichier). Rouge d'abord : 6 rouges / 1 vert (témoin allemand), puis
7/7 VERT. Voisin v10.be-tl-ln-anfordern ⑨b mis à jour en nommant le pas
(il lisait l'ancienne interpolation à la source) : 11/11 ; profile 8/8,
s086-3 6/6 ; lint 0 ; gate-sweep sans référence torwache.

**Istzeiten : torWache traduit rendu ee2a20a93.**

## Relecture des pièces du train 4 (pas du 03 h 17) — lot C 891e0293e, O1 afd66bc1a

Même méthode, lecture seule : diff par diff, formes refaites aux sources,
registres et chaîne croisés.

**Lot C, 891e0293e (point 14, les 27 périodes)** — le fond est JUSTE : la
mesure (27 cellules = 25 chaînes, 23 lues, 2 fautes de frappe d'année
refusées À DESSEIN — une période fausse se croit, une période vide se voit)
tient ; `zeitraumNichtGelesen {zelle, zeile, roh}` vérifié à excel.js:475-484
(le `zelle:null` est une branche morte défensive — le drapeau n'existe que
si la colonne a été lue) ; la phrase passe par tt(), libellé ×5 présent ;
banc ⑫ lecture-source solide. DEUX trouvailles :
- **T1 (moyenne)** : le hunk App.jsx est NET +13 (1 ligne remplacée par 14,
  dont 9 de commentaire) — contre « remplacer jamais insérer ». LAUF-4 cite
  App.jsx sur 202 lignes, dont beaucoup APRÈS le point d'insertion (~17260 :
  17902, 18238, 18300, …) : elles pointent 13 lignes à côté jusqu'à la
  régénération de la chaîne. Remède simple : compresser le commentaire en
  1-2 lignes (le texte vit déjà dans le message du commit et dans
  A18-27-PERIODES-MESURE.md) — O1 a logé le sien SUR la ligne remplacée,
  preuve que c'est faisable ; sinon, réaligner les citations à la fusion.
- **T2 (faible)** : les 5 clés i18n sont posées MI-BLOC (après « Ausgabe
  erfasst ») et non en FIN de bloc — la règle de pose du 22.10, que O1 et
  Istzeiten suivent. Sans effet à l'écran ; uniformité à trancher.

**O1, afd66bc1a (points 9+12, Nachfassen + file Tankanfragen)** — AUCUN
écart bloquant. Vérifié sans trouvaille : App.jsx 1:1 (:5731, commentaire
logé sur la ligne) ; styles.js +2 sans accent grave ni `${` ; le droit LU à
la matrice (`darfSchreiben("nachfassen", …)`, aucune liste recopiée) ; refus
à l'écran avec phrase constante ; `state:nachfassen` au backup ET à la
schreibmatrix (migration 20261023001500) ; `regardJe` en nurLesen ; les
messages constants tous au dictionnaire ×5, `tt(meldung.text)` au rendu,
clés en FIN de bloc ; banc 11 clauses (rendu sous QM + refus motivé).
- **T3 (note de fusion, non bloquante)** : le commentaire du `catch`
  (QmUebersicht) dit que le motif de torWache « sort en allemand »
  (TORWACHE-MOTIF-INTERPOLE-INTRADUISIBLE-01) — rendu PÉRIMÉ par
  `ee2a20a93` (torWache traduit, ce train) : après fusion, `e.message`
  sortira traduit. Le code d'O1 est déjà juste (tt rend tel quel l'inconnu,
  traduit le connu) ; une ligne de commentaire à rafraîchir à la fusion en
  nommant ee2a20a93.

**Istzeiten : relecture — 3 trouvailles (T1 moyenne : App.jsx net +13 au
lot C ; T2 faible : clés i18n mi-bloc au lot C ; T3 note de fusion : un
commentaire d'O1 périmé par torWache traduit).**

POINT A4 MESURÉ (demande du 03 h 17, « non couvert » du lot C f9eb3bd32),
avec les chiffres :
- `MaSchichtInfo.jsx:N` — AUCUNE citation de ligne, nulle part (docs/,
  scripts/, src/ bancs compris : 0 occurrence) ;
- `planNachricht.js:N` — 9 lignes citées (8, 59, 69, 85, 134, 141, 159,
  228, 230), toutes dans docs/AUTOPILOT (rapports BUGS-947/PHASE-W,
  HERITAGE-LAUF-4.json), aucune dans scripts/ ni dans un banc vivant ;
- mes hunks A4 (0e2592a2d) : planNachricht.js +3 à la ligne 265,
  MaSchichtInfo.jsx +2 (l.25) et +5 (l.43) — la citation la plus haute
  (230) est 35 lignes AVANT mon insertion : AUCUNE ligne citée décalée,
  aucune touchée. Rien à réaligner.

## Relecture adverse : sim5/korrektur-adresse-aus-text (pas du 03 h 26)

Pièces : ced4a6a73 (helper `adresseAusText`, geo.js) et bb7a9e0d0
(AdressenErfassen). Lecture seule, chaque point de la liste mesuré.

VÉRIFIÉ SANS ÉCART — le fond est juste :
- **Jamais le vrai réseau** : banc helper = `fetch` remplacé dans CHAQUE
  clause et restauré en afterEach, textes distincts par clause (pas de
  cache croisé) ; banc écran = `suchen` injecté, rendu statique, le repos
  (④) ne cherche pas.
- **Pas de recherche à la frappe** : compteur `verlassen` avancé au `onBlur`
  seul, effet sur [signal], texte inchangé ignoré ; clause ⑥ du banc le
  tient à la source (`onChange` n'appelle jamais `suchen`).
- **Cadence 1,1 s et cache** : `geoPause()` (GEO_LAST+1100) avant Nominatim,
  repli Photon sans seconde pause — patron maison EXACT
  (geocodeMitGrund:171-196) ; cache `geoadr:` par empreinte (n°443), le 429
  se nomme et ne se met JAMAIS en cache (S128-6, testé), le fait
  « introuvable » en mémoire de session seule, l'adresse trouvée persistée.
- **La proposition n'entre qu'au clic** « Übernehmen » ; « gleich » se tait ;
  frontière DE fermée au repli aussi (Paris refusé, n°140) ; motif nommé
  partout (6 grunds → mots ×5 ; « Keine Adresse in Deutschland gefunden
  für » + valeur hors tt) ; 8 clés ×5, « Übernehmen » déjà ×5.
- **geoFrage réutilisé tel quel** : le parseur rend l'adresse entière, le
  contrat {punkt: lesen(j), grund} est tenu (le nom `a.punkt` est trompeur
  mais juste).

TROUVAILLES — 3 (2 faibles, 1 note), chiffres à l'appui :
- **T1 (faible)** : les 8 lignes i18n (hunks 8493/22299/36096/49894/63700)
  DÉCALENT les lignes d'i18n.auto.js après 8493, et le +79 d'AdressenErfassen
  (dès la l.20) décale ses lignes 74/93/99/116 citées — MAIS les 21 citations
  « i18n.auto.js:N » et toutes celles d'« AdressenErfassen.jsx:N » vivent en
  COMMENTAIRES et rapports appariés par TEXTE (lohn-transversal-konkurrenz,
  agenten-bauD, harmonie-m3), et heritage.test.js ne vérifie que l'existence
  du fichier (⑧) ou un minimum de lignes (⑪) : AUCUN banc vivant ne casse.
  geo.js : cité ≤ 190, insertion à 233+ — zéro décalage. Ces numéros en
  commentaire étaient déjà périmés avant ce commit.
- **T2 (faible)** : clés i18n posées MI-BLOC, pas en fin de bloc — même
  écart d'uniformité que le lot C (la fusion le règle déjà).
- **T3 (note)** : « n'entre qu'au clic » est prouvé à la source et au repos,
  mais le clic « Übernehmen » → champ n'est pas exercé au rendu ; le câblage
  (`onUebernehmen` → `setWerte`) est lu juste — une clause DOM au clic
  serait le témoin complet.

AJOUT (03 h 32) — le câblage Kraftstoff, 4c0373d8a (Ziel et Start) :
- VÉRIFIÉ SANS ÉCART : composition d'AdressVorschlag sans autorité neuve,
  prop `adresseSuchen` injectable (défaut adresseAusText) ; signal avancé au
  blur OU sur Entrée seule (`e.key !== "Enter"` → retour) ; remplacement au
  clic seul ; aucun texte JSX neuf (les libellés du helper servent) ; les
  deux occurrences Ziel sont EXCLUSIVES (deux côtés d'un ternaire
  Schicht/Besonderheit, étapes distinctes) — pas de double recherche au blur.
- **T4 (note)** : le signal `adrSuchSignal.ziel` est PARTAGÉ entre les
  étapes — un AdressVorschlag monté à l'étape suivante voit un signal déjà
  > 0 et son texte ≠ lage.fuer : une recherche part AU MONTAGE, sans sortie
  de champ. En pratique servie par le cache (même texte que le blur
  d'avant) ; un signal par occurrence (ziel1/ziel2) l'éteindrait proprement.
- **T5 (remarque, PRÉEXISTANT)** : l'ancienne autocomplétion Bloc 17
  (`adresseTippen`, datalist Photon) continue de chercher EN TAPANT
  (débounce) sur ces mêmes champs — hors périmètre du commit (elle le
  précède), mais la règle « jamais à chaque frappe » ne vaut aujourd'hui
  que pour le mécanisme NEUF ; à trancher par la coordination si l'ancienne
  doit suivre la même règle.
- Pas de banc pour le câblage (convention maison, comme le bouton A3 ;
  suite kraftstoff 72/72 + einsatzsteuerung/geo/i18n 90/90 rejouée) — T4
  est exactement le genre de point qu'un banc de câblage attraperait ;
  compensé ici par la relecture.

**Istzeiten : relecture adresse — 5 trouvailles (2 faibles : décalages de
lignes sans casse mesurée, clés mi-bloc ; 3 notes : clic Übernehmen non
exercé au rendu, recherche au montage par signal partagé (Kraftstoff),
autocomplétion préexistante qui cherche en tapant). Le fond : réseau,
cadence, cache, clic, motifs, composition — JUSTE.**

## T3 délégué : le clic « Übernehmen » exercé au rendu (pas du 03 h 34)

Banc neuf, TEST SEUL (`sim5-adresse-uebernehmen-klick.test.jsx`), la source
de la principale non touchée. Idiome maison (sim5-abw-fuhrpark-02 : hooks
remplacés, arbre d'éléments, `props.onClick` = le geste), avec un
`useEffect` qui EXÉCUTE — la recherche y vit — ; `suchen` injecté et
SERRURE DU BANC (`fetch` lève). Clause ① : tapé, quitté, proposé, CLIQUÉ —
le champ prend l'adresse postale entière. Clause ② : après le clic la
proposition se tait, une seule question, jamais le réseau.

PREUVES (rejouées sous recouvrement local de la source de la principale,
jamais commis) : VERT 2/2 sur sa source intacte ; **ROUGE 2/2 sous la
mutation `onUebernehmen={() => {}}`** (le câblage cassé est tué) ; VERT 2/2
après restauration ; lint 0. CE BANC EST LE TÉMOIN DE bb7a9e0d0 : à
fusionner AU TRAIN 4 AVEC cette pièce — sur ma tête isolée (sans
AdressVorschlag) il est rouge par absence de sa source, état honnête et
nommé, jamais masqué.

**Istzeiten : clic Übernehmen exercé 771e636eb.**

## Contrôle 1:1 des fichiers cités par ligne (pas du 03 h 56) — lot C f5e46a6c2, O6 2c4845ff2 et 5a9ffd48f

- **f5e46a6c2 (lot C, reprise de ma T1)** : App.jsx revenu à 22593 lignes
  (22605 → 22593), UN hunk 25→13 à :17254 ; le fichier est BYTE-IDENTIQUE à
  l'état d'avant 891e0293e hors de cette zone (diff vide), lignes citées
  17902/18238/18300/22593 identiques au hachage. Le calcul descendu dans
  excel.js est AJOUTÉ EN FIN (+33 à :521) ; citations d'excel.js ≤ 475.
  PROPRE.
- **2c4845ff2 (O6, A15 ②)** : UnterkunftBereich.jsx 3 hunks 1:1 (7→7 à
  :14/:83/:324) ; UnterkunftUebersicht.jsx 3 hunks 1:1 (:9/:129/:792) —
  la seule ligne citée dans une zone touchée est :794
  (unterkunft.uebersicht.leer, table des ancres), et c'est une ligne de
  CONTEXTE inchangée du hunk :792 ; planFreigabe.js +14 en milieu de
  fichier mais AUCUNE citation de ce fichier n'existe ; le reste est
  fichiers neufs. PROPRE.
- **5a9ffd48f (O6, retrait d'ancre)** : AUCUN fichier src touché
  (docs/evidence/état seulement). PROPRE.

**Istzeiten : 1:1 contrôlé — 0 décalages.**

## Contrôle 1:1 (2) — O1 a8a7f9959 (styles.js), lot A a0a535e20 / c042973c0 (pas du 03 h 58)

- **a8a7f9959 (O1, styles.js refait)** : 21321 → **21319 lignes = le compte
  d'avant afd66bc1a restauré** (les deux lignes `.qmu-rest-s` compressées
  sur la ligne `.qmu-rest-t`). Mesure complète : les **118 lignes citées**
  de styles.js — dont les 12 au-delà du hunk (16415…21011) — rendent un
  texte **byte-identique** à l'état d'avant afd66bc1a (0 différence au
  hachage). La ligne refaite reste sans accent grave ni `${`. PROPRE.
- **a0a535e20 (lot A, stundenProTag 0)** : lohn/nachweis.js 1373 → 1373,
  UN remplacement 1:1 à :1183 ; la seule citation sur la zone (K8.md,
  rapport) vise la ligne CORRIGÉE elle-même — c'est l'objet du fix (le
  `||` avalait un 0 saisi) ; les citations 1251/1326/1350 inchangées de
  position et de texte. PROPRE.
- **c042973c0 (lot A, levée de réserve)** : aucun fichier src touché. PROPRE.

**Istzeiten : 1:1 contrôlé (2) — 0 décalages.**

ORDRE 2 (4e tour, 03 h 58) : toujours aucun verdict — le créneau Lohn de
02 h 53 confirme AUCUNE_INSTANCE_TROUVEE (lecture fiable 5/5) et tient ses
deux scripts prêts en attendant la saisie S1-ma de la journée 9 h 30.
Réarmé (5e tour, 05 h 00 UTC), rien poussé pour l'ordre 2.

## Relecture adverse O6 : étendues + Monatssperre (pas du 04 h 02) — portes ① ② ③

**Question 1 — chaque geste demande-t-il TOUS les mois qu'il touche ?** OUI,
aux trois portes, et la seule imprécision est dans le sens SÛR (sur-demande,
jamais un manquant) :
- ① `tagSetzenMonate` : la branche « borné à la veille » demande l'étendue
  du jour cliqué à l'ancienne fin (`setzeSpanne`, plafond 600 mois) ; la
  branche « premier jour » (une seule nuit part) reste aux bornes + le
  lendemain — son sur-appel (le mois de l'ancien bis) est nommé par O6
  lui-même ; fin ouverte arrêtée au mois courant (`heuteMonat()`, `jetzt`
  injectable), le dernier qu'un verrou puisse fermer. Passages de mois
  tenus : veille au 1er du mois → mois précédent nommé ; lendemain au 31 →
  mois suivant nommé.
- ② `belegungPatchMonate` : par borne touchée ET changée, l'étendue entre
  l'ancienne et la nouvelle position (`setzeSpanneZwischen`, les deux sens),
  ce qui égale exactement les nuits retirées OU nées de ce côté ; une borne
  absente = le présent (fermer ou ouvrir une fin ouverte déplace les nuits
  jusqu'à maintenant) ; un saut complet du séjour (deux bornes) couvre tout
  l'intervalle ; un patch sans date ne demande rien (mot du train 4 repris).
- ③ `auszugMonate` : étendue entre la fin écrite et l'ancienne fin (les
  deux sens — allonger fait naître des nuits), fin ouverte → présent ; les
  deux bornes restent nommées, aucun ancien appel perdu.

**Question 2 — les fichiers cités par ligne restent-ils 1:1 ?** OUI :
repository.js 2271 → 2271 aux DEUX commits, tous les hunks 1:1 (7→7,
15→15, 8→8) ; monatsTore.js (le porteur de la croissance, +185) n'est cité
par ligne NULLE PART (vérifié docs/scripts/src) ; le site d'appel :525 non
touché par ①. Lignes citées dans les zones remplacées : 44/454/460/684/687/
689 — toutes de position intacte ; UNE seule change de CONTENU :
- **T1 (note, 0 décalage)** : repository.js:454 (ancien
  `if (nb.von) monate.add(...)`, devenu une ligne de commentaire du bloc
  remplacé 1:1) — ses seuls citeurs sont deux cartes HTML FIGÉES du 05.09
  (ABBILDUNG), aucun banc vivant ; ces cartes étaient déjà périmées.

**Istzeiten : relecture O6 — 1 trouvaille (note : le contenu de
repository.js:454 change sous deux cartes HTML figées ; 0 décalage). Les
mois : COMPLETS aux trois portes, l'erreur ne peut être que sur-demande.**

## Relecture adverse : la garde schreibrechte d'Essai cloud (pas du 04 h 19) — 1ced00468, migration 20261023040000

**Les voies de contournement, chacune vérifiée aux sources — FERMÉES :**
- **INSERT au lieu d'UPDATE** : le déclencheur est `before insert or update` ;
  sur INSERT, `v_recht_alt` reste null et un `schreibrechte` posé est
  `distinct from null` → refusé. Le banc passe par l'upsert (helper :79).
- **schreibrechte mis à null ou RETIRÉ** : clé absente → `v_recht_neu` SQL
  null ; JSON null → jsonb 'null' ; les deux sont `is distinct from`
  l'ancien → refusés. LU et juste dans la SQL — mais voir T1.
- **Autre chemin d'écriture** : `app_state_bereich_override` (la matrice
  effective) est RLS + `revoke all from authenticated, anon`
  (20261016090000:700-712) — aucune écriture cliente directe ; le DELETE
  d'`app_state` (vider le blob pour retomber au standard) est IMPOSSIBLE aux
  clients : AUCUNE policy `for delete` n'existe sur app_state (vérifié sur
  toutes les migrations) et RLS est active.
- **Rôle en cache** : la garde lit `app_state_drole()` = `profiles.drole`
  par `auth.uid()` À L'INSTANT de l'écriture (fonction stable, table), pas
  le claim JWT ; et `profiles` est fermée aux écritures clientes (RLS prise
  en flagrant délit de refus le 27.08, aucune policy d'écriture) — un
  einsatzleiter ne peut pas se vider son `drole` pour faire taire la garde.
  Le chemin d'escalade exige une session Dispo nommée : la branche
  « hors session se tait » (clause ⑧) n'est pas atteignable du client.
- **Une écriture d'adresse passe toujours** : comparaison `jsonb` (ordre
  des clés indifférent), clause ④ du banc ; master/chefin passent (⑤⑥).
- **Rejouable** : `create or replace` + `drop trigger if exists`, clause ⑦
  (3e rejeu). Un refus du déclencheur ABORT la transaction entière : même
  si la recopie d'override courait avant, rien ne fuit.

**TROUVAILLES — 3 (1 faible, 2 notes) :**
- **T1 (faible, couverture)** : le cas « schreibrechte RETIRÉ / mis à null
  par un einsatzleiter » n'a AUCUNE clause au banc — la SQL le refuse (lu),
  mais rien ne l'épingle contre une régression future du `is distinct from`.
  Une clause de plus suffirait.
- **T2 (note, formulation)** : l'en-tête jure « AUCUN GRANT … NE CHANGE
  ICI » et le fichier se clôt par `grant execute` sur sa propre fonction.
  Sans surface (une fonction `returns trigger` ne s'appelle pas
  directement — Postgres le refuse), même patron que les grants voisins ;
  la phrase devrait dire « aucun grant de table ni policy ».
- **T3 (note, écran/i18n)** : une sauvegarde d'adresse portant une matrice
  PÉRIMÉE dans le blob sera désormais refusée en 42501 au lieu d'écraser
  silencieusement les droits — c'est MIEUX (l'écrasement muet était le
  défaut jumeau) — mais l'écran doit s'attendre à ce 42501 sur un geste
  d'adresse, et le motif allemand constant (« Schreibrechte ändert nur
  Geschäftsführung oder Administrator ») n'est pas encore au dictionnaire
  ×5 (clé constante → une entrée par bloc suffit, pose O1).

**Istzeiten : relecture garde — 3 trouvailles (T1 faible : le retrait/null
sans clause au banc ; T2 note : la phrase « aucun grant » ; T3 note : le
42501 sur une adresse à matrice périmée, motif sans les 5 langues). Les
contournements : TOUS fermés, vérifiés aux sources.**

## Pré-scan du train 4 — fichiers partagés et chevauchements (étape coordinateur 04 h 42, 23.10)

LECTURE SEULE, rien poussé sur aucune branche de lot. Périmètre : les 12
branches citées, contre leur base de fusion avec `d509bfd07`. `i18n.auto.js`
et `COORDINATION.md` écartés comme demandé.

**Méthode.** (a) Par branche : `git merge-base origin/sim5/<b> d509bfd07`
puis `git diff --name-only <mb>..<tête>` — les bases DIFFÈRENT
(plan-magazin-standard = `d509bfd07` lui-même ; o1→`7073154a5`,
o4→`773628f89`, o6→`815b39a64`, batch-b→`a4faacb87`,
checkliste-a14→`fe7437aff`, istzeiten→`ed7e9912a`, les cinq autres→`a751e1457`),
donc comparer des plages de hunks entre bases différentes serait faux.
(b) Verdict exact par PAIRE : `git merge-tree --write-tree --name-only`
(git 2.43) sur les 66 paires — c'est la fusion réelle qui parle, pas une
heuristique. (c) Pour les fichiers src en conflit : plages de hunks
`diff -U0` de CHAQUE côté contre la base DE LA PAIRE, intersection mesurée.

**Bilan : 16 fichiers partagés (touchés par ≥ 2 branches), 12 fichiers en
chevauchement au verdict merge-tree, sur 37 paires en conflit (sur 66).**

### Chevauchements RÉELS (travail des deux côtés, à arbitrer au train)

- **`src/lib/storage.js`** — korrektur-o4 × LES 10 AUTRES. o4 insère sa
  section « ABW-REFUS-SANS-STATUT-NOMME-HORS-LIGNE » vers la ligne 1646
  (fin de fichier, après `zeilenZuerst`) ; o1 touche 8 autres endroits dont
  un voisin. Chevauchement mesuré (paire o4×o1) : **1646** seulement —
  deux INSERTIONS voisines en fin de fichier. Fusion triviale : garder les
  deux, ordre au choix de l'intégrateur.
- **`src/lib/verlauf.js`** — korrektur-o4 × les 10 autres. o4 modifie la
  signature de `verlaufListe` (paramètre `spanne`, OPT-01) à la ligne 726
  et appose sa section OPT-01 vers 869 ; o1 touche 727 et 869.
  Chevauchement mesuré : **726-727 et 869**. À fusionner à la main (la
  signature) + deux appends voisins (869).
- **`src/modules/lohn/nachweis.js`** — korrektur-o4 × feature-istzeiten-zentral
  (ma branche). Chevauchement mesuré : **31-32**, deux lignes d'import
  VOISINES (o4 ajoute `gleicherName` de format.js à :32, ma branche touche
  :31). Fusion triviale, les deux imports se gardent.
- **`src/data/repositories/planung.js`** — korrektur-o4 × integration-batch-b.
  Chevauchement mesuré : **495-513** — batch-b porte le bloc
  `_kvOffen`/`kvHinweise` (ABW-PLAN-CHAMPS-PERDUS-01, :495-511) et o4
  touche :511 et :1079. Le SEUL vrai conflit de contenu du scan : deux
  intentions dans la même fonction de rapprochement KV. À arbitrer.
- **`src/modules/einsatzsteuerung/__tests__/agenten-axe-r08-…-wortlaut.test.js`**
  — integration-batch-b × 8 branches. Chevauchement mesuré (paire × o1) :
  **283-288** (o1 modifie 283-288, batch-b 288). Réel mais petit ; voir
  aussi la réserve batch-b ci-dessous.
- **`docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md`** — checkliste-a14 ×
  kraftstoff-a8 × o1 × plan-magazin-standard (4 paires). Tableau de
  couverture : chaque lot coche ses lignes, fusion additive attendue, mais
  merge-tree la refuse → à recoudre à la main au train.
- **`docs/AUTOPILOT/VT2609/LAUF-4/ANKER-LECTEUR-KONTROLLE.json`** —
  korrektur-o6 × 8 branches : o6 retire/retouche un ancrage que les autres
  bases portent encore. Un seul côté travaille VRAIMENT ; prendre o6 puis
  re-vérifier `kontrollen.test.js`.
- **`docs/…/etat/O4.json`** — korrektur-o4 × plan-magazin-standard. Fichier
  d'état d'un seul lot : la version d'o4 fait foi.

### Chevauchements d'OUTILS et de JOURNAUX (régénérés ou additifs)

- **`src/diagnose/gate-sweep.json`** — ×3 branches (dont la mienne ×
  batch-b ; provenance-1a1 × kraftstoff-a8). Écrit PAR L'OUTIL seulement :
  au train, on le régénère sur l'état fusionné, aucun arbitrage de texte.
- **`docs/…/BLANCS.jsonl`** et **`docs/…/ROUTAGE.jsonl`** — journaux
  append-only, ×4 branches (ROUTAGE) ; merge-tree conflicte parce que
  chacun appose en fin de fichier. Fusion = concaténation des lignes
  nouvelles, ordre chronologique.

### RÉSERVE sur integration-batch-b (bases multiples — artefacts probables)

`git merge-base --all` entre batch-b et o1 rend **5 bases** (historiques
croisés) : le verdict merge-tree y passe par un ancêtre virtuel récursif.
Mesure à l'appui : sur `src/i18n.js`, batch-b n'a **0 hunk** contre la base
de la paire — un côté n'a rien changé, le « conflit » vient du croisement
d'historiques, pas d'un travail des deux côtés. Les conflits batch-b ×
tous sur `src/i18n.js`, et pour partie sur BLANCS/ROUTAGE et le banc
agenten-axe, sont donc à RE-TESTER après que batch-b aura rejoint une base
récente ; je recommande de rebaser (ou re-fusionner) batch-b AVANT le
train et de rejouer le scan sur ses paires seulement.

### Hors conflit — partagés mais propres au merge-tree

`src/lib/geo.js`, `AdressenErfassen.jsx` et les 2 bancs adresse
(adresse-aus-text × kraftstoff-a8) : kraftstoff-a8 CONTIENT les commits
adresse — lignée propre, aucun conflit. Idem `VerwaltungBereich.jsx` +
`verwaltung/repository.js` (batch-b × provenance-1a1) et
`dokumentation/repository.js` + `storage.js`/`verlauf.js` côté paires
restantes : partagés au sens « touchés par ≥ 2 branches », fusion
automatique propre.

Ordre de fusion suggéré par le scan : **o4 EN PREMIER** (c'est lui qui
conflicte avec tout le monde sur storage/verlauf — une fois sa signature
`verlaufListe` posée, les autres passent propres), batch-b EN DERNIER et
seulement rebasé.

**Istzeiten : pré-scan T4 — 16 fichiers partagés, 12 chevauchements (37
paires sur 66).**

## Contrôle 1:1 indépendant — reprise O1 `0c3febb74` (étape coordinateur 05 h 01, 23.10)

Contrôlé contre `0e2412f2c` (le parent sur sim5/korrektur-o1), au `diff -U0`,
chaque hunk mesuré (plages avant/après) :

- **`src/legacy/App.jsx`** — 17 hunks, **TOUS strictement 1:1** (N lignes
  remplacées par N lignes, à : 525, 2421, 5233, 8723, 12201, 12254, 14339,
  14345, 14426, 14528, 14569, 14575, 14583, 14611, 14662, 15446, 15622).
  Aucun `@@ -N,0` (aucune insertion), aucun morceau déséquilibré : les
  22 593 lignes du fichier gardent leur numéro, aucune citation LAUF-4 ne
  bouge.
- **`src/modules/schale/wochenziel.js`** — fichier **NEUF** (39 lignes,
  `@@ -0,0 +1,39` est la naissance du fichier, pas une insertion dans un
  fichier cité) : rien à décaler.
- Les deux bancs du commit sont des tests (pas de lignes citées par
  LAUF-4) ; hors périmètre du contrôle demandé.

**Istzeiten : 1:1 O1 0c3febb74 — tenu.**

## Balayage 1:1 des têtes candidates T4 (étape coordinateur 05 h 03/05 h 18, 23.10)

Têtes balayées contre leur base de fusion avec `d509bfd07` (liste finale de
la relance 05 h 18) : o1 `efddc1ea9`, o4 `2f78c3610`, provenance-1a1
`06e30e0db`, checkliste-a14 `e372539e7`, perf `ee33f3fb4` (tête),
integration-batch-b `eb4776967` (tête — le `b35d7bb53` demandé à 05 h 03
existe mais n'est PLUS ancêtre de la tête : branche réécrite ; `b35d7bb53`
balayé aussi, 0 fichier cité touché), kraftstoff-a8 `78df4873d`,
plan-magazin-standard `9d0963d99`.

**Méthode.** Ensemble des fichiers « cités par ligne » : tout nom de
fichier suivi de `:NNN` dans docs/ + scripts/ + src/ (grep, 899 noms).
Par tête, `diff -U0` base→tête sur ses fichiers cités : flag si insertion
`@@ -N,0` avant la fin du fichier, ou morceau déséquilibré (N→M, N≠M) pas
en fin. Puis chaque flag confronté aux citations RÉELLES (chemin
compatible) : collision de pur nom écartée, et distinction « décale des
lignes citées » / « en aval de toute citation ».

**Bilan : 42 écarts** (47 bruts, moins 5 collisions de nom : 4 ×
`etat/O4.json` et 1 × `bestaetigung/index.js`, aucun de ces deux fichiers
n'est cité par ligne). **34 décalent des lignes citées, 8 sont en aval de
toute citation** (non-1:1 quand même, mais aucune citation ne bouge).
`i18n.auto.js` à part (norme maison, clés en fin de bloc de langue =
insertions en pleine file assumées) : 50 insertions mécaniques non comptées.

- **o1 `efddc1ea9` — 6** : `QmUebersicht.jsx:36` (+15) et
  `QmUebersicht.jsx:62` (1→137) — 32 lignes citées jusqu'à :238
  DÉCALENT ; `QmUebersicht.jsx:244` (+1) et `:246` (+11) en aval ;
  `UnbestaetigtBoard.jsx:147` (+11) et `:529` (3→6) — 96 lignes citées
  jusqu'à :746 DÉCALENT.
- **o4 `2f78c3610` — 1** : `lohnsaetze.js:591` (5→28), en aval des 18
  lignes citées (max :536) — non-1:1 mais aucune citation ne bouge.
- **provenance-1a1 `06e30e0db` — 1** : `audit-schirm-rendu.test.js:584`
  (+22) — citations jusqu'à :993 DÉCALENT.
- **checkliste-a14 `e372539e7` — 0** (hors i18n.auto). **perf `ee33f3fb4`
  — 0** (hors i18n.auto).
- **integration-batch-b `eb4776967` — 7** : `CONSIGNES-SIM5.md:271` (+45,
  décale :290) ; `agenten-11-09-rezept-….test.js:808` (1→10) ;
  `planung.js:485` (1→7), `:487` (4→2), `:492` (2→11), `:495` (15→5),
  `:519` (4→1) — 95 lignes citées jusqu'à :1077 DÉCALENT.
- **kraftstoff-a8 `78df4873d` — 19** : `geo.js:233` (+81, en aval des 22
  citations max :190) ; `AdressenErfassen.jsx:23` (+65) et `:60` (+4)
  décalent (citation :116), `:130/:131/:153/:154` en aval ;
  `KraftstoffAnfrage.jsx:14/:17/:89/:145/:651/:669/:681` — 39 lignes
  citées jusqu'à :793 DÉCALENT ; `LeitstandBelege.jsx:13/:55/:69/:114` —
  72 lignes citées jusqu'à :583 DÉCALENT ; `kraftstoff/hooks.js:360` (+4)
  — les citations « hooks.js:NNN » sont écrites en nom nu (koordination en
  a un aussi) : à confirmer par le lot, compté.
- **plan-magazin-standard `9d0963d99` — 8** : `planung.js:59` (2→30),
  `:68`, `:70`, `:75`, `:86`, `:88` (+24), `:756` — les 95 lignes citées
  DÉCALENT (c'est le +72 que la coordination signalait) ;
  `planung.test.js:39` (1→5).

**Remesure planung.js demandée (note 05 h 18).** Contre la base de la
paire : o4 `2f78c3610` n'a AUCUN hunk propre sur planung.js (ses hunks
:511/:1079 du pré-scan venaient de la lignée de base à travers la
merge-base PÉRIMÉE de la paire avec batch-b, pas de son travail) — le
« seul vrai conflit » du pré-scan se CORRIGE : o4 × plan-magazin
`9d0963d99` = AUCUN chevauchement ; le conflit restant est batch-b
(hunks :485-:522) contre la base récente + `9d0963d99`, à re-dériver
après que batch-b a rejoint une base fraîche.

**Istzeiten : balayage 1:1 T4 — 42 écarts.**

## Tri vivant/daté des 34 écarts (critère §0 bis `a8b04343a`, étape 05 h 25 ; rendu sous le GEL)

Chaque écart confronté à ses citeurs EXACTS (grep des citations, chemin
compatible), classés : VIVANT (recettes/scripts v10, bancs, oracles et
registres tenus à la main, autorité CONSIGNES) / DATÉ (RAPPORT-*,
COORDINATION, etat/*.json, fix/*.md, ist/, evidence/) / OUTIL (registres
régénérés : ANKER-LECTEUR-*, drehbuch, gate-sweep).

**25 à réparer** (au moins un citeur vivant décalé), **9 ne bloquent pas** :

- **o1 — 2 à réparer** : `UnbestaetigtBoard.jsx:147` et `:529` — cités par
  `scripts/v10/lauf4/ecran/rezepte/SOURCES-DES-GABARITS.md`,
  `PORTES-SANS-GABARIT.md`, `tor-rueckRepository-erinnern.json`,
  `kontrollen.mjs`, les probes `be/einsatzleiter-2/-3.mjs`, `be/gf-2.mjs`
  et le banc `agenten-bauD-verwerfen-und-grundfeld.test.jsx`.
  `QmUebersicht.jsx:36/:62` NE bloquent PAS : citeurs = registres
  ANKER-LECTEUR-* et drehbuch (outil) + rapports datés seulement.
- **plan-magazin-standard `9d0963d99` — 7 à réparer** : `planung.js`
  `:59/:68/:70/:75/:86/:88/:756` — cités par le banc LAUF-4 entier
  (`scripts/v10/lauf4/banc/{aufrufer,ergebnis,sandkasten,spieler}.mjs`,
  `basis-tabelle.mjs`, `invarianten/gesetze.mjs`, `kontrollen.mjs`,
  `liens.mjs`) et 4 bancs `src/__tests__/lauf4/*`. `planung.test.js:39` ne
  bloque pas (citeurs datés).
- **integration-batch-b — 5 à réparer** : `planung.js`
  `:485/:487/:492/:495/:519` — mêmes citeurs LAUF-4.
  `CONSIGNES-SIM5.md:271` ne bloque pas (la :290 citée l'est par des
  rapports datés) ; `agenten-11-09…:808` : aucun citeur compatible chemin.
- **kraftstoff-a8 — 11 à réparer** : `AdressenErfassen.jsx:23/:60` (bancs
  `agenten-bauD-purge-feld-und-rahmen.test.jsx`,
  `harmonie-m3-jeton-au-lieu-du-hex.test.jsx`) ;
  `KraftstoffAnfrage.jsx:14/:17/:89/:145` (`PORTES-SANS-GABARIT.md`,
  `aufrufer.mjs`, et `kraftstoff/repository.js` — un pointeur dans la
  SOURCE) ; `LeitstandBelege.jsx:13/:55/:69/:114` (recettes
  `tor-kraftstoffRepository-{lohnabzugVorschlagen,rueckzahlungAnfordern}.json`,
  probe `rz-ks-beleg-pruefen.schirm.mjs`) ; `hooks.js:360` (recettes
  tor-kanal/tor-rechnung/tor-lnAnfrage, `kontrollen.mjs`, `be/lnb-1.mjs`,
  banc d2-sakra — citations en NOM NU, koordination/hooks.js existe aussi :
  à confirmer par le lot, compté). `KraftstoffAnfrage.jsx:651/:669/:681`
  ne bloquent pas (citeurs datés/outil).
- **o4, provenance, checkliste, perf — 0 à réparer** (`lohnsaetze.js:591`
  en aval de toute citation ; `audit-schirm-rendu.test.js:584` : citeurs
  datés seulement).

Détail brut complet (chaque citeur fichier:ligne) conservé hors dépôt dans
la session ; les listes ci-dessus nomment tous les citeurs vivants uniques
par écart.

**Istzeiten : 1:1 T4 vivants — 25 à réparer.**

## Garde du départ

La règle Uhrzeit (volet 5, 6772dc9c9) change le barème des re-confirmations :
elle ne part qu'AU MOT DE LE PROPRIÉTAIRE (consigne du coordinateur, 17 h 17). La
règle plancher (volet 4) est DATÉE au 22.10 — avant le Stichtag elle ne
laisse aucune trace, les sorties d'hier restent à l'octet près (banc
e2b-octets vert).
