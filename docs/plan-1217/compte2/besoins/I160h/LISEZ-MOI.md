# I160H (C2, 19.12.2026) — R01 et R08 de R33-ECHT corrigés, en PATCHS pour le compte 1 ; bancs sans paie

Base vérifiée : `reprise/pose-1218-n-essai` @ acc4708ade + patchs I160e (`../I160e/`). Constats : `docs/plan-1217/compte2/audit/R33-ECHT.md`
(67bac470d0), BESOIN COMPTE 1 n°4 (R08) et n°6 (R01).

## Blame → patch
| Ligne | Auteur | Zone | Décision |
|---|---|---|---|
| `personal/motor.js:149-165, 469` (konflikt DOPPELT_EINGEPLANT, fehlend) | 5ba56ad8a9 « v2 R-B » (pas COMPTE2) | — | non touché : post-traitement dans anschluss |
| `ressourcen/fahrzeug.js:59-61` (FZ_BELEGT) | 280dfc583b / 706bc5338d « V2 R-C » (pas COMPTE2) | — | patch, clé AUS neuve |
| `anschluss/echt.js`, `gesamtEcht.js` | pas COMPTE2 | **v2/anschluss = zone interdite** | patch, clés AUS neuves |

## Ordre d'application (`git apply` depuis la racine)
0. Les patchs I160e (`r22-panne/01`, `r09-fahrer/01`), le banc de base `b1497a8b1a` (`reprise/c2-seul-r33-echt-1219b`), `../I160e/banc/01`.
1. `code/01-doppelt-posten-fahrzeug-arbitrage.patch` :
   - neufs : `anschluss/doppeltPosten1219.js` (PUR, sans import), `anschluss/doppeltSchalter1219.js` (les 2 clés), fiches
     `docs/schalter/fix-v2-doppelt-posten-1219.md` et `fix-v2-fahrzeug-arbitrage-1219.md` ;
   - `echt.js` : 4 lignes complétées, 0 ajoutée (import, clé du cache de `lauf`, option `fzArbitrage`, `laufAbschliessen`) ;
   - `gesamtEcht.js` : 2 lignes complétées, sur les 5 lignes que touchent I160e + I160H ;
   - `ressourcen/fahrzeug.js` : +25 lignes. `fahrzeugDoppelt` (pur), l'option `arbitrage` (`false` = hier), le texte `DOPPELT_ZUGEORDNET`.
2. `banc/01-echt-r33-i160h-sur-i160e.patch` : +10 tests (+1 import `process`).
3. `node scripts/zwilling-fichen-index.mjs` (les 2 fiches ; pas de patch du fichier généré).
Contrôle à neuf (arbre propre acc4708ade, ordre ci-dessus) : tout s'applique. Les fichiers obtenus sont identiques à ceux de l'arbre de
travail. Banc : 50/50.

## Ce que font les clés (AUS par défaut, seule la valeur « an » allume)
- **`fix:v2_doppelt_posten_1219` (R01)** : pour chaque konflikt `DOPPELT_EINGEPLANT`, UN poste perdu entre dans le `fehlend` de la
  Schicht où la solution commune ne garde pas la personne (sinon la seconde, ordre stable) : `{ funktion (celle du plan), segment,
  anzahl: 1, grund: "DOPPELT_EINGEPLANT" }`. S'y ajoutent `summe.postenVerlorenDoppelt`, et « bereit » → « zu_bestaetigen ». À l'écran :
  « 1 × <Funktion> » dans la seule Schicht perdue.
- **`fix:v2_fahrzeug_arbitrage_1219` (R08)** : quand le même véhicule est zugeordnet à une personne de deux besoins qui se chevauchent,
  la Zuordnung concurrente n'est plus un blocage extérieur. Le couplage commun donne le véhicule à UNE équipe (« zu_bestaetigen »).
  L'autre reçoit « alle vergeben » + `fehlend` véhicule. Les deux portent « XX-1: im Fuhrpark zur selben Zeit zwei Teams zugeordnet —
  nur ein Team bekommt das Fahrzeug, die andere Zuordnung ist zu klären ». Toute autre Zuordnung bloque comme hier ; deux véhicules,
  un par équipe : sortie AN = AUS.

## Preuves (banc echt-r33 + I160e + I160H : 50/50, fichier seul, --maxWorkers=1, TZ=UTC et TZ=Europe/Berlin, grep vide)
- R01 AN : 1 seul poste perdu, dans la Schicht où MA-01 n'est pas gardé. Il n'est jamais compté deux fois. Écran einsatzleiter :
  `[0, 1]` postes manquants, sans identifiant, motif ni ville. Mitarbeiter : `darf.plan` faux. Contre-épreuve AUS : `fehlend` vide.
- R08 AN : 1 Zuteilung F1. Nord zu_bestaetigen, Süd nicht_moeglich (`FZ_ALLE_VERGEBEN` + fehlend). `FZ_DOPPELT_ZUGEORDNET` sur les deux,
  plus aucun `FZ_BELEGT`. Une Zuordnung hors du lot bloque toujours. Écran fuhrpark : le texte, sans personne. Contre-épreuve AUS :
  les deux nicht_moeglich.
- AUS à l'octet : empreinte `e09db88653f3eed5` (verdicts personal + summe de R01 ; monde Fahrzeug + pruef de R08), identique sans et
  avec I160H, en UTC et en Berlin.
- **Paie (RÈGLE C1 07:44Z)** : PAIE_NAME (et tout nom en « lohn ») est testé avant chaque lecture, et `lib/lohnKontoProfile.js` est mis
  en factory `vi.mock`. Sous la sonde `banc/paie-wache.mjs.txt` (`NODE_OPTIONS=--import …`, `--pool=forks`, `PAIE_WACHE_LOG=…`),
  **0 fichier de paie lu** en UTC et en Berlin. La sonde ne voit que des listages de dossiers faits par vitest lui-même (découverte
  des tests), sans aucun contenu. Témoin : un fichier `lohn-kontrolle.txt` lu est bien noté ; l'ancien banc 67bac470d0 est pris
  (80 fichiers).
- Gardes lancées fichier par fichier (UTC, 121 fichiers : `anschluss`, `ressourcen`, `resilienz`, `szenario`, `propagation`, `keine-paie*`,
  `paie-garde-graphe-1219`, `*schalter*`, `*fichen*`) : toutes vertes, sauf `arbeit/schalter-reinheit` ①. Ce rouge existe aussi sur la
  pose pure acc4708ade (`src/__tests__/c2-regles-ecran-app-1219/…` cite `v2/arbeit`), donc hors lot.

## BESOIN COMPTE 1
1. Appliquer dans l'ordre ci-dessus, puis allumer `fix:v2_doppelt_posten_1219` et `fix:v2_fahrzeug_arbitrage_1219`.
2. `paie-garde.wache.mjs` est cité par la règle, mais je ne le trouve sur aucune branche lisible d'ici. La preuve s'appuie donc sur
   la sonde équivalente `banc/paie-wache.mjs.txt`. Merci de donner le chemin de la vraie sonde : je rejouerai les bancs dessous.
3. Hors lot : `arbeit/schalter-reinheit` ① est déjà rouge sur acc4708ade.

## Mise à jour 2 (après l'ALERTE COORD2 08:08Z) — base 4a74b6a282 et paie-garde.wache.mjs
- Ordre sur la tête : `reprise/c2-seul-r33-echt-1219c` @ **4a20f09730** (tête c3faf871e2 ; vérifié aussi sur 258a4a1da5), puis `../I160e/r09-fahrer/01`,
  `../I160e/banc/01-echt-r33-i160e-r09-sur-258a4a1da5.patch`, `code/01` (inchangé, s'applique tel quel),
  `banc/01-echt-r33-i160h-sur-i160e.patch` (refait sur cette base), puis `node scripts/zwilling-fichen-index.mjs`.
  Contrôle à neuf : tout s'applique et les fichiers sont identiques. Diff contre 258a4a1da5 : appStand 1/1, echt 6/6, gesamtEcht 5/5,
  zusatz 2/1, fahrzeug +29/−4, fichenIndex 1/1 (+ les fichiers neufs).
- **54/54** en UTC et en Berlin sous `node --import scripts/paie-garde.wache.mjs node_modules/.bin/vitest run … --maxWorkers=1` :
  « [wache] 418 lectures, 0 paie ». Sans le code I160H, seuls les 4 cas AN tombent ; l'empreinte AUS `e09db88653f3eed5` tient
  (UTC et Berlin).
- `banc/paie-wache.mjs.txt` (ma sonde) est retiré : le vrai surveillant le remplace.
- **NON PROUVÉ sous le surveillant** : `anschluss/__tests__/ecrans-echt-1218.test.jsx` (garde voisine, pas de ce lot). Il lève « garde de
  paie : lecture refusée (lohnKontoProfile.js) », car il charge lui-même la paie. Il était vert hors surveillant avant la règle ; je ne
  le relance plus sans surveillant.
