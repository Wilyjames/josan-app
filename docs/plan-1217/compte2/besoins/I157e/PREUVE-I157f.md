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
2. Tous lèvent au **chargement transitif** de l'app (vite lit `styles/refonte/lohn.js` ou `lib/lohnKontoProfile.js` en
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

## Résultats (sha fusionné 74b746ef67 ; post-pose sur 73daaf74f3)
| Banc | Surveillant (UTC = Berlin ; deux processus) | Espion UTC | Espion Berlin |
|---|---|---|---|
| namen-releve-1219 | lève : lohnKontoProfile.js (roles.js) · [wache] 332 + 355 lectures, 0 paie | 1/1 · 673 lectures, 4 paie transitif, 0 paie banc | 1/1 · idem |
| c2-recette-an-1219-chromium | lève : lohn.js (styles/refonte) · [wache] 247 + 324 lectures, 0 paie | 24/24 · 340, 1 transitif, 0 banc | 24/24 · idem |
| post-pose.chromium | lève : lohn.js · [wache] 248 + 325 lectures, 0 paie | 10/11 (1 HÉRITÉ) · 350, 1 transitif, 0 banc | 10/11 (1 HÉRITÉ) · idem |
| sicht-ma-hors-v2.chromium | lève : lohn.js · [wache] 248 + 325 lectures, 0 paie | 24/24 · 341, 1 transitif, 0 banc | 24/24 · idem |
| sicht-ma-tete.chromium | lève : lohn.js · [wache] 248 + 325 lectures, 0 paie | 11/11 · 341, 1 transitif, 0 banc | 11/11 · idem |
| c2-maquette-nachweis | lève : lohn.js · [wache] 248 + 325 lectures, 0 paie | 5/5 · 340, 1 transitif, 0 banc | 5/5 · idem |
| c2-maquette-nutzen | lève : lohnKontoProfile.js · [wache] 208 + 287 lectures, 0 paie | 10/10 · 417, 4 transitif, 0 banc | 10/10 · idem |
| c2-maquette-pilot | lève : lohnKontoProfile.js · [wache] 208 + 287 lectures, 0 paie | 6/6 · 417, 4 transitif, 0 banc | 6/6 · idem |
| c2-maquette-tafel | lève : lohn.js · [wache] 248 + 325 lectures, 0 paie | 5/5 · 340, 1 transitif, 0 banc | 5/5 · idem |
| aus-octet-global-1219 | lève : lohn.js · [wache] 247 + 324 lectures, 0 paie | 5/11 (6 HÉRITÉS) · 374, 1 transitif, 0 banc ; parcours de src : 4713 lectures, 0 paie | idem |
| mz-1218-chromium (patch mz/01, arbre jetable) | lève : lohn.js · [wache] 256 + 328 lectures, 0 paie | 5/5 · 1888, 48 transitif, 0 banc | 5/5 · idem |
| planspiel-1215-sicherheit (patch planspiel1215/01, arbre jetable) | lève (serveur vite) : 7 fichiers de paie, noms seuls · [wache] 320 lectures, 0 paie | 9/9 · 265, 0 transitif (fil principal), 0 banc | 9/9 · 265, 0 transitif (fil principal), 0 banc |

Une seule ligne `[espion]` par processus : les fils de travail ne l'écrivent pas. Leur preuve est le test lui-même : une
lecture du banc y lèverait `PaieGelesen` et ferait tomber le fichier (comme sur la base, ci-dessus).

## Rouges HÉRITÉS (sans rapport avec la porte)
- post-pose : « Disposition et GF : chaque clé AN = la page AUS, à l'octet (la règle ne touche que le compte Mitarbeiter) »
  → même rouge sur la base 7f29601cca non modifiée (UTC et Berlin), comme sur f5f6772766 (I157e).
- aus-octet-global : les 6 « clés c2 absentes / à « aus » / à « AUS » / à « » / à « false » : même empreinte… (scènes A et B) »
  et « contre-épreuve prod 3da90656fb : seuls les écarts nommés (PROD_ABWEICHUNGEN), clés c2 absentes ». Mêmes 6 sur la base 7f29601cca avec
  le seul correctif paie (`/i` et dossier non parcouru), **sans** la porte (UTC et Berlin) ; mêmes 6 sur f5f6772766 (I157e).
- sicht-ma-tete : le rouge hérité de I157e (« écrans Büro vides : stadt ») a disparu avec la tête 7f29601cca : 11/11.

## BESOIN C1
- Appliquer les deux patchs de zone interdite (`mz/01`, `planspiel1215/01`) : voir `LISEZ-MOI.md`. Ils s'appliquent sur
  74b746ef67 sans reste.
