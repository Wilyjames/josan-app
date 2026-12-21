# I157e · preuve (19.12.2026, compte 2)

Base : essai f5f6772766. Chaque fichier est joué seul, `--maxWorkers=1`, en UTC puis en Europe/Berlin.

| Banc | UTC | Berlin | Note |
|---|---|---|---|
| post-pose.chromium (modifié) | 10/11 | 10/11 | 1 rouge **préexistant** : « Disposition et GF … à l'octet » rougit aussi sans modification, sur f5f6772766. L'assertion A61 est verte. |
| sicht-ma-hors-v2.chromium | 24/24 | 24/24 | |
| sicht-ma-tete.chromium (non modifié) | 9/10 | 9/10 | 1 rouge **préexistant** : ③ « écrans Büro vides : stadt ». |
| aus-octet-global-1219 (modifié) | 4/10 | 4/10 | 6 rouges **préexistants** (empreintes A/B, contre-épreuve prod) : ce sont les mêmes tests sans modification. La scène C (porte, avec la nouvelle assertion) est verte. |
| c2-maquette-nachweis / nutzen / pilot / tafel | 5/5, 10/10, 6/6, 5/5 | idem | |
| c2-recette-an-1219-chromium (modifié) | 24/24 | 24/24 | Était « no tests » dans l'audit. |
| namen-releve-1219 (modifié) | 1/1 | 1/1 | Faux vert révélé (voir LISEZ-MOI). |
| mz-1218-chromium + patch `mz/01` | 5/5 | 5/5 | Nouveau test « A61 ». |
| planspiel-1215-sicherheit + patch `planspiel1215/01` | 9/9 (1207 s) | 9/9 | Audit : délai de 900 s dépassé. Ici, délai de 3300 s par fuseau. |

Pour les 3 rouges préexistants, la liste des tests en échec (×) est identique avec et sans modification, en UTC et en Berlin.

Contre-épreuves par mutation (la porte remplie avec null) :
- namen-releve : rouge (`['object','object','object']`) ;
- mz-1218 : rouge, ce qui confirme l'alerte I149 : dans l'iife, le dépôt en effet de bord ne s'exécute pas, et sans remplissage
  explicite la porte reste vide.

`git apply --check` des deux patchs : OK sur la branche. Aucun CSS, aucun écran, aucune paie touchés. Grep sans lookbehind.

## Règle C1 07:44Z (PAIE_NAME, paie-garde.wache.mjs @ 6389f71fe3, copié dans le scratchpad, non commité)
Trois bancs parcouraient `src/` ou `docs/schalter` eux-mêmes. Ils écartent maintenant la paie **par le nom, avant de lire** :
- **aus-octet-global** (`c2Schluessel`) : le filtre `LOHN` était **sensible à la casse**. Sous le surveillant, le parcours
  lisait `LohnAusgleichHinweis.jsx`, une **vraie lecture de paie**. Le filtre est maintenant `/i`, comme PAIE_REGEL, et le
  dossier `src/modules/lohn` n'est plus parcouru ;
- **post-pose** (`git grep -- src`) : pathspecs `:(exclude,glob,icase)` des 7 motifs de paie, passés par `execFileSync` (le
  surveillant refuse une exclusion entre apostrophes dans `execSync`) ;
- **recette-an** (`git ls-files docs/schalter`) : une fiche `lohn*` est écartée par son nom (aucune aujourd'hui ; garde).

Preuve sous le surveillant : `wache-sonde.mjs.txt` rejoue exactement ces trois lectures propres (git grep : 4 fichiers ;
parcours : 4364 fichiers lus, 126 clés ; 105 fiches c2) → **« [wache] 4366 lectures, 0 paie »**. Rejeu normal UTC + Berlin des
trois bancs : recette-an 24/24 ; post-pose et aus-octet : seulement leurs rouges HÉRITÉS (identiques sans modification).

**Limite, BESOIN COMPTE 1 / C** : lancés EN ENTIER sous `node --import paie-garde.wache.mjs`, les 12 bancs, y compris ceux que je
n'ai pas touchés (sicht-ma-hors-v2, sicht-ma-tete), tombent **au chargement**, avant tout test, dans le graphe d'import de l'APP, et
non dans le code du banc :
- `src/styles/refonte/index.js` l. 18 importe `./lohn.js` : c'est un **CSS** (REFONTE_LOHN_CSS), un faux positif probable du motif `lohn*` ;
- `src/data/backendFlag.js` → `src/lib/roles.js` l. 1 importe `lohnKontoProfile.js`.
Sans les hooks `paie-garde.hooks.mjs` (importOhnePaie) pour vitest, aucun banc qui monte l'app ne peut passer sous le surveillant.
