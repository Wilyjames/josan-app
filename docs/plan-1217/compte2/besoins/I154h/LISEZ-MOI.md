# I154h — garde de paie : `scripts/messung-schalter-manifest.mjs` ne lit plus la paie (patch pour le compte 1)

**Défaut (signalé par I154g).** À la tête (d24d0bda6f) :
- l.40-41 : `dateien(src, …)` puis `readFileSync` de **chaque** .js/.jsx/.mjs de `src`, paie comprise ;
- l.50 : `readFileSync` de **chaque** fiche `docs/schalter/*.md`, `lohn-*` comprises.

Le banc `src/modules/zwillingRegler/messung/__tests__/messung-alles-1213.test.jsx` (l.207-209) appelle `manifestBauen()` à
chaque passage : il lisait donc la paie, lui aussi.

**Correctif (`manifest-lohn.patch`).**
- `PAIE_PFAD` reprend exactement la liste des règles : lohn*, lohnsaetze*, src/lib/lohn*, src/modules/lohn/**,
  AbwesenheitenView.jsx, src/lib/woche.js, vertretungQuelle.js, lohnPruefung.js, maLohnSicht.js, docs/schalter/lohn-*.
- Un chemin de paie est sauté **avant** toute lecture : ni lu ni parcouru, côté src (`dateien`) comme côté fiches (l.50).
- **La part de la paie est consommée.** Sans elle, on passerait de 1253 à 1185 clés, et de 31 à 57 « ohne Fiche ». Or
  `messung/laden.js` l.66-73 (`schalterFicheMessen`) montre chaque entrée à l'écran Admin, et `planspiel.gen.js` affiche le compte.
  Cette part vient donc d'un **instantané figé**, `scripts/messung-schalter-manifest.gesperrt.json`. Il a été tiré **une fois** du
  manifeste committé, par différence avec la sortie sans paie ; aucun fichier de paie n'a été ouvert pour le faire. Il contient :
  - `schalterPlus` = 68 clés lues seulement dans la paie ;
  - `ohneFicheDazu` = 3 empreintes sans fiche, chacune avec l'empreinte qui la précède, pour garder l'ordre ;
  - `ohneFicheWeg` = 29 clés dont la seule fiche est une fiche lohn-* ;
  - Rückweg : 0 et 0 ;
  - `paieNamen` = les 203 NOMS de chemins de paie, sans aucun contenu.
- Si la liste des noms de paie change, le script s'arrête : l'instantané est à renouveler par le compte 1.
- Appel avec une autre racine (`manifestBauen(autre)`) : l'instantané n'est pas appliqué, et la paie reste sautée.
- Limite : un changement **dans** un fichier de paie (sans changer son nom) n'est plus suivi par le manifeste. C'est voulu : on ne le lit pas.

La garde est renforcée ; aucune n'est affaiblie. Aucun fichier de l'app n'est touché.

**Preuves** (arbre jetable, git worktree détaché, têtes 47933126e6 puis d24d0bda6f) :
- `git apply --check` : OK.
- Surveillant `fs.readFileSync` (`node --import`, il lève une erreur sur tout chemin de la liste des règles) :
  - avec le patch : 7383 fichiers lus, **0 fichier de paie** ;
  - script de la tête : « PAIE LUE ».
- `node scripts/messung-schalter-manifest.mjs` : `schalterManifest.json` **identique à l'octet** (`cmp`) sur les deux têtes ;
  `--pruefen` : « aktuell ».
- `messung-alles-1213` : **25/25 UTC, 25/25 Europe/Berlin** (fichier seul, `--maxWorkers=1`, grep `failed|skipped` vide).
- Contre-épreuve 1 : un nom de paie factice `src/lib/lohnZzFaux.js` (vide) → le script s'arrête (203 → 204).
- Contre-épreuve 2 : sans l'instantané → erreur (ENOENT) ; le manifeste n'est jamais faux en silence.

**Appliquer (compte 1) :** `git apply docs/plan-1217/compte2/besoins/I154h/manifest-lohn.patch`, puis
`node scripts/messung-schalter-manifest.mjs --pruefen` (doit dire « aktuell » sans régénérer).
