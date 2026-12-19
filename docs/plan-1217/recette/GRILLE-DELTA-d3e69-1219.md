# Grille delta sur l'essai d3e69bbf24, avec garde PAIE (RECETTE, compte 2, 19.12.2026, 10:45–11:24Z)

L'essai d3e69bbf24 contient RECETTE d90b6e3b87 (fusion 0b9b88213a) et rollen-recht3 851bcfdac6.

## Montage
- 446 fichiers par fuseau :
  - grille v2 et ZUSATZ ;
  - les 45 bancs de d90b ;
  - les bancs de rollen-recht3 : rollen-recht-1219, rollen-inventar-wache, rahmen-audit08, ziel/reinheit, tagesbericht/vertretung-pglite.
- Chaque fichier est joué seul, avec `--maxWorkers=1`, en UTC et en Berlin.
- Wache de C dans chaque processus, avec les 3 vi.mock autorisés (setup scratchpad).
- **0 refus de la wache** : le setup-paie-wache de C est dans l'essai.

## Résultat sur d3e69bbf24
- 380 verts et 66 rouges par fuseau, avec les mêmes fichiers dans les deux fuseaux.

## Introduits par RECETTE (d90b), corrigés : `reprise/recette-contre-epreuve-1219` @ f9f5254ad0, base d3e69bbf24
- **37 bancs.** La contre-épreuve « readdir voit > 0 fichier lohn » tombait à 0, parce que le setup de C cache désormais les noms de paie.
  - Nouvelle contre-épreuve : `existsSync` par NOM (le fichier n'est jamais ouvert) montre que LohnAusgleichHinweis.jsx existe, et le
    parcours ne le voit pas. Elle est vraie avec le setup de C comme sans lui. Rien n'est affaibli.
  - Banc saboté (le fichier ajouté au parcours) : rouge sur ce seul test.
- **gedaechtnis/voreinstellung-1219.**
  - Il importait PAIE_NAME depuis docs/, ce que la règle vague 2 de gedaechtnis/reinheit refuse. Il le prend maintenant de
    `v2/__tests__/_paieSpur.js`.
  - Son git grep passait des pathspecs entre guillemets, que la garde de C refusait. Il passe maintenant par argv.
- **preuves-lignes-1219.** zeit.test.js a gagné 9 lignes. Les références sont recalées à 176/181/211/222 dans AUDIT-13.md,
  AUDIT-18-20.md et dans le banc.
- Les 66 fichiers rouges ont été rejoués sur f9f5254ad0 : **34 deviennent verts, 32 restent rouges** (mêmes fichiers en UTC et en Berlin).
- Sur la tête corrigée, cela donne **414 verts et 32 rouges sur 446**.

## 32 rouges restants (ni RECETTE, ni montage : mêmes rouges sans mes 3 mocks, vérifié sur speicher-r6 et r-c-lesen)
Le propriétaire indiqué est le dernier commit du banc (f9f5254ad0 = mon commit d'une ligne ; dans ce cas, la cause est dans le source).

| banc | dernier commit | première erreur |
|---|---|---|
| fahrer-echt-r09-1219.test.js | 32300e1ecc | AssertionError: expected '// B1 (17.12) · pour chaque ancien Ab…' to contain 'export const PAIE_NAME =  |
| keine-paie.test.js | dfb92faa45 | AssertionError: expected 'src/modules/v2/ansicht/zwilling/echtZ…' to be '' // Object.is equality |
| gesamt-1218.test.js | c05092edce | Error: banc : appel de paie refusé (src/lib/woche.js · zeileUnvollstaendig) |
| c2-zugang-1219-chromium.test.jsx | a010c3965f | Error: Transform failed with 1 error: |
| sicht-1218.test.js | 0b9b88213a | AssertionError: expected [ Array(1) ] to deeply equal [] |
| datum-anzeige-1219.test.jsx | 67337da604 | AssertionError: src/modules/v2/ansicht/tafel/V2Tafel.jsx: expected 114 to be 112 // Object.is equality |
| paie-garde-graphe-1219.test.js | 3b9d270484 | AssertionError: expected '(^ |
| rang-aus-empreinte-1219.test.jsx | 518f694e9f | AssertionError: expected { …(14) } to deeply equal { …(14) } |
| ecrans-172-1217.test.jsx | 4f17863d3c | TypeError: function is not iterable (cannot read property Symbol(Symbol.iterator)) |
| ausfuehrung-e.test.jsx | 3ed11ec067 | TypeError: function is not iterable (cannot read property Symbol(Symbol.iterator)) |
| a61-porte-dossier-1219.test.jsx | f7ce901c0b | TypeError: function is not iterable (cannot read property Symbol(Symbol.iterator)) |
| ergebnis-1218.test.jsx | 93fc57a3b6 | AssertionError: expected false to be true // Object.is equality |
| entscheidung-anlegen-a2.test.jsx | 31f5500351 | TypeError: function is not iterable (cannot read property Symbol(Symbol.iterator)) |
| ma-optionen-1219.test.jsx | d56bd2b41f | AssertionError: src/modules/ma-design/MaHeute.jsx: expected '// ==================================…' to  |
| nutzen-bilanz-1219.test.jsx | cf08a6bb0d | AssertionError: expected '23cf20fb66b9f6589d829fb010de2aed53686…' to be '29cb74a30b6dd225677ca18b495aed9 |
| prognose-host-1219.test.jsx | 32300e1ecc | AssertionError: expected '// B1 (17.12) · pour chaque ancien Ab…' to contain 'export const PAIE_NAME =  |
| libellen-1218.test.jsx | af4d503d68 | TypeError: function is not iterable (cannot read property Symbol(Symbol.iterator)) |
| am-datum-1219.test.jsx | ffc01dad39 | TypeError: Cannot read properties of undefined (reading 'titles') |
| mz-1218-chromium.test.js | 4f17863d3c | TypeError: function is not iterable (cannot read property Symbol(Symbol.iterator)) |
| warum-kachel-1218.test.jsx | 34cb5c4695 | TypeError: alle is not iterable |
| nachweis-1219.test.js | f9f5254ad0 | AssertionError: expected '// ==================================…' not to match /^\s*import\s/m |
| zulaessigkeit.test.js | f9f5254ad0 | AssertionError: expected [ Array(1) ] to deeply equal [] |
| rollen-inventar-wache.test.js | 0e08969e85 | AssertionError: NEUE Stelle(n), an denen ein Recht an einem Rollennamen hängt — bitte ein Recht aus rol |
| heute-zuerst-host-1219-chromium.test.js | 464e3d9d0d | TypeError: function is not iterable (cannot read property Symbol(Symbol.iterator)) |
| speicher-r6.test.js | f9f5254ad0 | TypeError: function is not iterable (cannot read property Symbol(Symbol.iterator)) |
| audit06-1219.test.js | f9f5254ad0 | AssertionError: expected '// ==================================…' to contain 'tafelBild(quelle, umfang54 |
| sechs-versuche.test.js | c876547e3e | TypeError: Cannot set properties of undefined (setting 'titles') |
| r-c-ressourcen.test.js | 706bc5338d | AssertionError: expected 'zu_bestaetigen' to be 'bereit' // Object.is equality |
| r-c-lesen.test.js | 706bc5338d | AssertionError: expected 'nicht gelesen' to be 'gelesen' // Object.is equality |
| versprechen-1219.test.js | f9f5254ad0 | AssertionError: expected [ Array(1) ] to deeply equal [] |
| vergleich-r11-1219.test.js | f9f5254ad0 | AssertionError: expected 'nicht gemessen' to be 'gemessen' // Object.is equality |
| zugang-c1-planspiel-1219-chromium.test.js | 91c7ea6d83 | Error: locator.waitFor: Timeout 30000ms exceeded. |

## Regroupement
- **Bouchon vite de C** (exécution transitive remplacée, constante rendue en fonction) — 8 bancs en « function is not iterable »,
  2 en « titles » undefined, et r-c-lesen, r-c-ressourcen, vergleich-r11, gesamt-1218 (woche.js · zeileUnvollstaendig) : ce sont des
  rouges-garde, à classer avec la liste SCRIPTS-SANS-PAIE §5 (propriétaire C).
- **PAIE_NAME divergente** : paie-garde-graphe-1219 (keine-paie et C n'ont pas la même expression), fahrer-echt-r09 et prognose-host
  (« PAIE_NAME = celle de C » : le texte attendu n'est plus dans le fichier lu). Propriétaire : C, ou compte 2 (32300e1ecc).
- **Source changée par d'autres lots** :
  - keine-paie : ansicht/zwilling/echtZugang.jsx atteint la paie (5ebeff53c7, I167b, compte 2) ;
  - sicht-1218 : nouveau lecteur exposition/expositionEcht.js ;
  - rollen-inventar-wache : 2 nouvelles listes de rôles (anschluss/namenSicht.js:26, prognose134/prognoseEcht.js:31) ;
  - nachweis.js a un import ;
  - versprechen.js sort de v2 ;
  - autonomie est importé hors de v2 ;
  - audit06 : V2Tafel ;
  - datum-anzeige : V2Tafel fait 114 lignes au lieu de 112 ;
  - ma-optionen : MaHeute.jsx ;
  - empreintes AUS : rang-aus-empreinte, nutzen-bilanz.
- **Navigateur** : c2-zugang-1219-chromium (Transform failed), zugang-c1-planspiel (délai dépassé).
- **ergebnis-1218** : la contre-épreuve A8 (la recherche « n'ouvre aucun fichier de paie », lecture espionnée) renvoie false.
  C'est la même famille que mes 37 bancs, mais le banc appartient à MZ (93fc57a3b6).
- L'essai d'avant d90b (3bacf4b2ad) n'a pas le setup de C : 52 des 66 bancs y sont refusés par la wache et ne se comparent pas.
  Rouges introduits depuis 3bacf4b2ad : keine-paie (echtZugang), et les 3 de RECETTE qui sont corrigés.

## Incident
Dans le log de dossier/speicher-r6 (scratchpad, jamais committé ni envoyé), vitest a imprimé le cadre d'erreur d'un fichier de paie :
5 lignes de code (une liste exportée et le début d’une fonction), sans aucun montant, venues de l'exécution transitive. Je l'ai vu à l'écran. Depuis, je n'extrais plus que la
ligne d'erreur, sans contexte.
