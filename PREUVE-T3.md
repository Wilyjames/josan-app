# PREUVE-T3 — coord/lenteur d27525c96 → 4940c13b4 (tour 3)

Relecteur adverse, session session_016ocQJbdhZshvNt4tD5Soz8, 06.11.2026. Tête relue : **4940c13b4**.

## VERDICT : REJETÉ (4940c13b4) — M-1bis FERMÉ ; B-1 fermé dans son cas, mais le correctif ouvre un Majeur hors ligne (B-1bis).

## Identité et portes
- `git diff d27525c96 4940c13b4 | git patch-id --stable` = `425f7d451c56…` (annoncé : conforme).
- Portes : `liens.mjs --plan --controle` 0, `refus-motif-leer.mjs` 0. ESLint 0 (fichiers touchés, App.jsx entier). Build prod réel 0 : 132 assets pour une borne de 140.
- Invariants : App.jsx 22520, roles.js 1901, styles.js 21440.
- merge-tree :
  - a1f95e4a4, dispoteam-modern, hotfix-schicht : rc 0 ;
  - **h2-bis : 17 fichiers en conflit, exactement les 17 de 0da52d588** (aucun nouveau, aucun fichier du lot) ;
  - ma-erreichbarkeit : 1 conflit (`audit-schirm-rendu.test.js`), le même que sur 0da52d588.
- Voisin `flex-zeilen.sweep` : 1 rouge sur 14, **identique** sur 0da52d588, ce033e354 et la tête (`TeamleiterBereich.jsx:438/440`, fichier que le lot ne touche pas). Préexistant, non imputable au lot.
- Hors sujet, mais vu : `echtzeitKarte.js` est régénéré (`app:demoglobal` et `app:ui` passent en « sans lecteur ») ; ces clés n'avaient aucun lecteur TanStack, c'est neutre. 5a (`planMitteilung.js`) est un module pur non branché. 8aaad2830 est annulé par son revert, sans reste.

## Bancs
| Banc | ce033e354 | 4940c13b4 |
|---|---|---|
| **sonde T2 `sonde-semaine-401`** | **rouge** | **vert** |
| sonde T1 `sonde-lecture-tombee` | vert | vert |
| l3c-lecture-tombee-collante (5) | absent | 5/5 |
| l3b (7), l3 (6), l1 (18), l2 (6) | verts | verts |
| l1b-faul-vorladen (4) | absent | 4/4 |
| lm-rejeu-recul (8) | 2 rouges (banc de la tête) | 8/8 |
| l5a (7) | absent | 7/7 |
| `faul-offline.mjs` (vrai SW, réseau coupé, MA, schlank aus) | **ROUGE : 0/14 en cache, 0/11 hors ligne** | **VERT : 14/14, 11/11, Zeiterfassung ok** |
| même banc, **schlank an** (config prod, variante du relecteur) | — | VERT : 14/14, 11/11 |
| **sonde T3 `sondes/sonde-coupure.mjs`** | **VERT** | **ROUGE** |

## Mutants du relecteur (sondes/mut-t3.sh)
- Tués :
  - Y1 (401 non compté), Y2 (Lesefehler non compté), Y3 (planAusGeraet non compté), Y5 (seuil > 1), Y6 (compté seulement si le refresh échoue) ;
  - Z1 (un écran retiré de la liste), Z2 (pas de garde une-fois), Z3 (sans repos), Z4 (appel AuthGate retiré), Z5 (un échec arrête la boucle) ;
  - R6 (plafond remis à 5 min).
- Survit : Y4 (lecture du compteur qui le remet à zéro). Il est équivalent : seul le premier tic lit le compteur.

## M-1bis : FERMÉ
Le compteur collant (`lib/lesungGefallen.js`) est posé par `leseFehlerMelden`, par `sitzungTotMelden` après `gemeldet = true` (le premier 401 depuis le chargement passe toujours là) et par `planAusGeraetMelden`. C'est la seule source de `lesungGefallen`. Ma sonde semaine-401, inchangée, passe du rouge au vert, et X4 a son équivalent tué (Y1). Le mineur planAusGeraet du T2 est traité.

## MAJEUR B-1bis — un réseau qui tombe dans les ~8 s qui suivent la connexion EFFACE la coquille hors ligne et tue l'app hors ligne
Chaîne, vue dans le navigateur (sonde-coupure, build prod réel, SW actif) :
1. `faulVorladen()` lance à +7,4 s ses 14 `import()`. Hors ligne, le SW répond 504.
2. Le helper de préchargement de Vite émet **`vite:preloadError`**, même si la promesse est attrapée.
3. `installiereChunkNeuladung` (`src/lib/neuladung.js:62`) réagit **sans regarder le réseau** (`sollNeuLaden` ne juge que l'heure) : `hartNeuLaden()` (`src/lib/hartNeuLaden.js`) **supprime les caches `josan-cockpit-*`**, coquille KERN comprise, puis recharge.
4. Hors ligne, l'onglet tombe sur `chrome-error://chromewebdata/`. Un nouvel onglet hors ligne donne `net::ERR_FAILED` : **l'app ne s'ouvre plus hors ligne du tout** tant que le réseau n'est pas revenu.

À ce033e354, avec la même sonde : aucune navigation, l'onglet reste sur `/ma/plan`, le cache SW reste à 27/27 entrées et un nouvel onglet hors ligne charge l'app.

**Scénario.** Un Sakra ouvre l'app au dépôt avec du réseau, se connecte, puis descend au sous-sol du chantier ou passe dans une zone sans couverture moins de 8 s plus tard. L'app se recharge seule sur la page d'erreur du navigateur, et il ne peut plus l'ouvrir de la journée hors ligne. Sa file reste dans localStorage, mais il ne peut ni la voir ni saisir. Pendant une saisie, la règle S88 retarde le rechargement jusqu'à la fin de la saisie, puis il part quand même.

En ligne aussi : un seul des 14 fetchs qui échoue sur un réseau instable déclenche un rechargement dur non demandé, environ 8 s après la connexion.

Préexistant mais aggravé : ouvrir à la main, hors ligne, un écran `faul` non mis en cache déclenchait déjà le même rechargement. Le préchargement le rend AUTOMATIQUE, dans la fenêtre où le réseau est le plus fragile.

**Correctif (deux points).**
- (a) `faulVorladen` ne part pas si `navigator.onLine === false` ou si `navigator.connection.saveData`. Il précharge par `fetch()` des URL de chunks, ce qui remplit le cache SW sans toucher la carte des modules ni `vite:preloadError`, plutôt que par `import()`. À défaut, il pose un drapeau que `installiereChunkNeuladung` respecte.
- (b) `installiereChunkNeuladung` ne doit pas `hartNeuLaden()` quand `navigator.onLine === false` : attendre `online`, comme le fait déjà `planeNachholen`.

Banc exigé : `sondes/sonde-coupure.mjs` vert.

### Note sur le module map
Dans Chromium 153, un `import()` tombé hors ligne reste en échec pour la page, même une fois le réseau revenu (`sondes/import-tombe-retenu.cjs`). `faul()` le contourne par le cache-bust (`ladeMitNachladen`). C'est un argument de plus pour précharger par `fetch()`.

## Questions du coordinateur
- **Téléphone lent (bande passante, batterie).** Par rapport à 0da52d588, c'est neutre : les 14 écrans étaient dans le chunk App, donc téléchargés et évalués au démarrage. Par rapport à ce033e354, cela ajoute environ 259 ko br (annoncés) au repos, après 8 s, sans fractionnement : les 14 évaluations partent ensemble. Ce coût est acceptable.
- **Arrêt hors ligne ou en données économisées.** **Non**, ni l'un ni l'autre n'est vérifié. Le cas hors ligne est la cause de B-1bis.
- Rejeu plafonné à 60 s : conforme (R6 tué).
- Kit D2 : la parité est rejouée à +1 h et à +24 h, avec retour arrière si `contenu_different > 0`, et le geste est bien du SQL. Ma réserve du T2 est levée.

## Fichiers de preuve
- `sondes/sonde-coupure.mjs` : variante de `scripts/lenteur/faul-offline.mjs`, à copier dans `scripts/lenteur/` (`--dist` réutilisable, `--neu-bauen` pour rebâtir).
- `sondes/import-tombe-retenu.cjs`.
- `sondes/mut-t3.sh`.
