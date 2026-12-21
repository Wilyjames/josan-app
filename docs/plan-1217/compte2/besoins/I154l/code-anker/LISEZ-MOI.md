# I154l (B) — code-anker → kontrollen / leser-anker, sans paie (patch pour le compte 1)

Les outils `scripts/v10/lauf4/{code-anker,kontrollen,basis-tabelle,leser-anker}.mjs` sont au compte 1 : ce dossier ne contient donc qu'un **patch**.
Les instantanés figés et leur script sont sur la branche `reprise/c2-seul-gate-sweep-1219` (à fusionner AVANT d'appliquer le patch).

## Le patch `lauf4-paie-sautee.patch` (47 lignes ajoutées, 3 retirées, dans 4 fichiers)
- **code-anker** : les 3 parcours de `src` sautent la paie **avant lecture** (`istPaie`, `scripts/lib/paie-pfad.mjs`), et `litteral()` ne lit plus un fichier de paie.
  Le lieu des ancres posées dans la paie vient de `scripts/c2-gate-sweep/code-anker.paie-gesperrt.json` :
  `anker` (30, imposés) est tiré des `drehbuch/*.kontrolle.json` versionnés ; `fuellen` (151, seulement si le code hors paie ne porte pas le nom) est tiré de `ANCRES-PAR-VUE-LAUF-4.json`.
- **basis-tabelle** : un fichier de paie n'est plus lu. `PAIE_KONSTANTEN` fige `src/lib/lohnsaetze.js → STAMMDATEN_KEY = "app:stammdaten"`, qu'importent les portes
  hors paie funktionenRepository, mitarbeiterRepository… La valeur est lue dans les drehbuch versionnés (`eq.app:stammdaten`).
- **kontrollen** : `stilleTuer` ne lit plus un fichier de paie. Les **gestes des portes de paie** (le fichier de la porte vient de gate-sweep.json) sont repris
  à l'identique de `scripts/c2-gate-sweep/kontrollen.paie-gesperrt.json` (278 gestes). Si un geste de paie n'a pas d'instantané, `bericht.paieOhneSperre`
  le signale et le code de sortie est 1 : rien n'est deviné.
- **leser-anker** : `leseBaum` saute la paie, et une ancre dont la preuve est dans un fichier de paie est une faute dite, pas une lecture.

## Preuves (arbre jetable, patch appliqué, espion `node --import scripts/c2-gate-sweep/paie-spion.mjs`)
- `kontrollen.mjs --pruefen` donne **« 0 fichier(s) à régénérer »** : la sortie est identique à l'octet aux drehbuch versionnés, code 0, **0 lecture de texte de paie**.
  Mesure sans les instantanés : 242 gestes changeaient, dont 220 de paie et 22 qui perdaient STAMMDATEN_KEY ou une ancre d'AbwesenheitenView.
- Contre-épreuve : un geste retiré de l'instantané donne `paieOhneSperre : 1` et le code 1.
- Le générateur des instantanés tourne sous espion : 0 lecture, 0 import de paie. Banc `src/__tests__/c2-lauf4-paie-gesperrt-1219.test.js` : 3/3 en UTC et à Berlin.

## Ce qui reste (NON PROUVÉ / décision C1)
1. **Imports de module** : kontrollen importe `src/lib/roles.js`, qui importe `lohnKontoProfile.js` ; d'autres modules tirent lohn.js, woche.js,
   modules/lohn/nachweis.js… L'espion compte **177 imports** de paie (le chargeur ESM). Ce ne sont pas des lectures de texte, et l'app elle-même les charge.
   Les retirer demanderait de couper `roles.js` : c'est hors de ce lot.
2. **leser-anker `--pruefen`** (lots K7 par défaut) : il reste **1 faute**, `nom sans décision : vorschuss-summe-abgezogen`. Son lieu (LohnabzuegeTab.jsx:440)
   n'apparaît que dans un texte libre (le motif d'une décision), et pas dans un relevé versionné : il n'est pas figé à la main.
   Il faut soit une décision signée pour ce nom, soit l'ajouter à `fuellen` à la main.
   Le code de sortie de `--pruefen` sur la tête **sans** patch n'est pas connu : le mesurer aurait demandé de lire la paie.
3. app-struktur-4, tore, liens, ecran/* : ils ne sont pas couverts ici (voir PAIE-SCRIPTS.md d'I154j).
