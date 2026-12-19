# I157f — preuve sous le surveillant (reprise de I157e, 19.12.2026)

Branche `reprise/c2-seul-a61-reste-1219`, fusionnée avec la tête `reprise/pose-1218-n-essai` @ 7f29601cca (0 conflit).
Règle appliquée : **COORD2 / C1 08:00Z, voie a** — l'exécution transitive de la paie est tolérée quand un banc charge l'app ;
reste interdit de lire, afficher ou asserter un fichier de paie, ou de lancer un module de paie.

## Ce qui change dans I157f
- **post-pose** (`git grep -- src`) : les 9 pathspecs `PAIE_AUSSCHLUSS` de `docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs`,
  avec en plus `icase` (le surveillant juge `/i` : sans `icase`, `LohnAusgleichHinweis.jsx` passerait), et la sortie refiltrée
  par `PAIE_NAME /i`. Même résultat que l'ancien filtre : 6 fichiers portent la clé `fix:assistent_ma_abwesend_1219`.
- **recette-an** : réduit à la porte A61 seule. La ligne `C2_FICHEN` est rendue à f5f6772766 (`git ls-files` ne lit aucun
  contenu ; une fiche `lohn-` ferait de toute façon tomber le banc sur « préfixe inconnu »). Fusion avec la version I162b
  (`reprise/c2-seul-a61-bancs-1219` @ f8ac643ced) : `git merge-tree` → 0 conflit.
- **sicht-ma-hors-v2, sicht-ma-tete** : déjà conformes (`estPaie(rel)` avant chaque `readFileSync`) ; non touchés.
- **namen-releve** : garde `_rechte.js` (voie a).

## Méthode
1. Chaque banc tourne d'abord sous le VRAI surveillant (`paie-garde.wache.mjs` de `origin/reprise/c-paie-scripts-1219`,
   copié dans le scratchpad, non commité), en `TZ=UTC` puis `TZ=Europe/Berlin`, `--maxWorkers=1`.
2. Sur la tête 7f29601cca seulement, tous levaient au **chargement transitif** de l'app (vite lit `styles/refonte/lohn.js` ou `lib/lohnKontoProfile.js` en
   suivant les imports) : « transitif, toléré voie a ».
3. Contre-épreuve : le même banc sous `espion.mjs` (texte : `espion.mjs.txt`). Il reprend `istPaie` du vrai surveillant.
   Une lecture de paie demandée depuis un fichier de banc (`*.test.*`, `__tests__/`, `scripts/`) est **refusée avant
   lecture** ; une lecture faite par le chargeur (frames `node_modules` seulement) est comptée, jamais affichée.
   - Contre-épreuve de l'espion : `fs.readFileSync("/nicht/da/lohnFAUX.js")` depuis un `__tests__/` → `PaieGelesen`,
     « [espion] 3 lectures, 0 paie transitif, 1 paie banc ».
   - Contre-épreuve réelle : `aus-octet-global` **sur la base 7f29601cca** (sans le `/i` de 9656d85a85) → l'espion
     refuse `LohnAusgleichHinweis.jsx` à `aus-octet-global-1219.test.js:334` ; 11 sautés. Avec le `/i` : plus rien.
   - `git grep` de post-pose seul, sous le vrai surveillant : passe, « [wache] 3 lectures, 0 paie » ; le même grep sans
     exclusions (`-i lohn -- src`) est refusé (`PAIE`).

## Résultats définitifs — sha 33d5c1707c (fusion de la tête 2b0364e542), VRAI surveillant, aucun refus
Sur la tête 2b0364e542, les bancs ne lèvent plus au chargement transitif : la preuve est directement le surveillant.

| Banc | UTC | Berlin |
|---|---|---|
| namen-releve-1219 | 1/1 · [wache] 17111 lectures, 0 paie | 1/1 · [wache] 17111 lectures, 0 paie |
| c2-recette-an-1219-chromium | 24/24 · [wache] 16779 lectures, 0 paie | 24/24 · [wache] 16779 lectures, 0 paie |
| post-pose.chromium | 6/11 (5 HÉRITÉS) · [wache] 317 lectures, 0 paie | 6/11 (5 HÉRITÉS) · [wache] 317 lectures, 0 paie |
| sicht-ma-hors-v2.chromium | 24/24 · [wache] 16780 lectures, 0 paie | 24/24 · [wache] 16780 lectures, 0 paie |
| sicht-ma-tete.chromium | 11/11 · [wache] 273 lectures, 0 paie | 11/11 · [wache] 273 lectures, 0 paie |
| c2-maquette-nachweis | 5/5 · [wache] 16779 lectures, 0 paie | 5/5 · [wache] 16779 lectures, 0 paie |
| c2-maquette-nutzen | 10/10 · [wache] 16852 lectures, 0 paie | 10/10 · [wache] 16852 lectures, 0 paie |
| c2-maquette-pilot | 6/6 · [wache] 16852 lectures, 0 paie | 6/6 · [wache] 16852 lectures, 0 paie |
| c2-maquette-tafel | 5/5 · [wache] 16779 lectures, 0 paie | 5/5 · [wache] 16779 lectures, 0 paie |
| aus-octet-global-1219 | 11/11 · [wache] 16778 lectures, 0 paie | 11/11 · [wache] 16778 lectures, 0 paie |
| mz-1218-chromium (patch mz/01, arbre jetable) | tombe au chargement, 5 sautés (HÉRITÉ) · [wache] 17921 lectures, 0 paie | idem · [wache] 17920 lectures, 0 paie |
| planspiel-1215-sicherheit (patch planspiel1215/01, arbre jetable) | 9/9 · [wache] 267 lectures, 0 paie | 9/9 · [wache] 267 lectures, 0 paie |

Fusion finale avec la tête adef2cda20 (sha da9301af67, 0 conflit) : parmi ces 12 bancs, seul aus-octet-global change dans la
tête (`gardeFsStreng`) → rejoué : 11/11 UTC et Berlin, « [wache] 16779 lectures, 0 paie ». Les 11 autres fichiers sont identiques.

`git grep` de post-pose seul sous le surveillant : « [wache] 3 lectures, 0 paie » ; sans exclusions : refusé (`PAIE`).

## Rouges HÉRITÉS sur la tête 2b0364e542 (rejoués sur la tête nue, sans mes changements, sous le surveillant)
- **post-pose** (5, UTC et Berlin, mêmes noms sur la tête nue) : « aucune requête réseau, aucune erreur de page, aucun rendu en
  échec », « écran monté et NON vide… », « AUS = l'octet de la tête nue (referenz-basis.json…) », « Disposition et GF : chaque
  clé AN = la page AUS, à l'octet (nur_id… ; abwesend…) », « MA · l'homonyme ne voit jamais l'autre fiche sous nur_id… ».
  Cause visible : 72 erreurs de page « weekEinsaetze is not a function or its return value is not iterable » — le greffon
  `paieBouchon` (I164e, `src/__tests__/c2-rouges-tete-1219/_buendelnBouchon.js`) remplace un module de paie sans cette
  fonction ; les écrans MA restent vides. Pas touché ici (outil I164e).
- **mz-1218-chromium** (tête nue : 4 sautés ; avec patch mz/01 : 5 sautés ; aussi SANS surveillant) : chargement cassé,
  `TypeError: function is not iterable` à `src/lib/sentinelle.js:253` (`new Set(ABZUG_LOHNARTEN)`), via
  `src/data/repositories/planung.js:1734`. Zone interdite : le patch mz/01 reste valable mais n'est pas prouvable sur cette tête.
- Les rouges hérités de I157e (aus-octet-global 6, sicht-ma-tete 1) ont disparu sur cette tête.

## Passe intermédiaire (sha 74b746ef67, tête 7f29601cca) — voie a
Sur 7f29601cca, tous les bancs levaient au chargement transitif (`styles/refonte/lohn.js`, `lib/lohnKontoProfile.js`) ;
contre-épreuve espion : 0 lecture de paie par le banc pour les 12, UTC et Berlin (namen 1/1, recette-an 24/24, post-pose
10/11, sicht-ma-hors-v2 24/24, sicht-ma-tete 11/11, maquettes 5+10+6+5, aus-octet 5/11, mz 5/5, planspiel 9/9).
Contre-épreuve réelle de l'espion : sur la base sans `/i`, aus-octet-global tente de lire `LohnAusgleichHinweis.jsx`
(l. 334) → refusé avant lecture, 11 sautés.

## BESOIN C1
- Appliquer les deux patchs de zone interdite (`mz/01`, `planspiel1215/01`) : voir `LISEZ-MOI.md`. Ils s'appliquent sur
  33d5c1707c sans reste. planspiel prouvé (9/9) ; mz non prouvable tant que le chargement est cassé (ci-dessus).
- mz-1218 : chargement cassé sur la tête (`sentinelle.js:253`, `ABZUG_LOHNARTEN` reçu comme fonction).
- post-pose : `paieBouchon` (I164e) doit fournir `weekEinsaetze`, ou le banc revenir à la voie a (sans bouchon).
