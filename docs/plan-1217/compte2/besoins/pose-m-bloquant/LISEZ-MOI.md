# Pose m : patchs du bloquant (C2-PATCH-BLOQUANT-M, I43, COORDINATION 2), 19.12.2026

Base : `reprise/pose-1218-m` @ **253a6cbbc5**. Chaque patch a été prouvé dans un arbre jetable, posé sur cette base et sur les patchs qui le précèdent.
La série `git am 01 02 03 04` s'applique aussi sur la tête suivante, **e1543740a3** (vérifié) : même contenu, seul `recette.test.js` (§18.3) diffère, et il n'a aucun lien avec les patchs.
Paie : aucun fichier de paie ouvert ni touché. Épingles : aucune touchée.
Pose : `git am <patch>`, dans l'ordre. Les commits portent l'auteur COMPTE2.

## Ordre

| N° | Patch | Pour la prod de la pose m | État |
|---|---|---|---|
| 01 | `01-stil-aria-disabled.patch` | **OBLIGATOIRE AVANT la prod** (sinon warum-dossier-aus-1218 reste rouge) | prouvé |
| 02 | `02-gefahr.patch` | non bloquant | prouvé |
| 03 | `03-gen-lookbehind.patch` (2,6 Mo : fiche.gen.json tient sur une ligne) | non bloquant (R1) | prouvé |
| 04 | `04-garde-json.patch` | non bloquant (R1, garde). **Après 03** : sans 03, la garde étendue est rouge, comme voulu | prouvé |

Le dossier `src/__tests__/c2-relecture-pose-m-final-1219/` est créé par les patchs (01, puis 02), avec des bancs en `it` (verts).
Si la branche F51 `reprise/c2-relecture-pose-m-final-1219` a déjà été fusionnée, ses deux fichiers `it.fails` existent déjà. Supprime-les avant `git am`, sinon le patch échoue (« already exists »).

## 01 : V2E_CSS sans règle hors clé (BLOQUANT)

- Ce qui change :
  - `src/modules/v2/ansicht/stil.js` : la ligne 34 revient à `.v2e-knopf:disabled{opacity:.55;cursor:not-allowed}`. Le fichier est **identique à l'octet** à celui de cea0b203ea.
  - `src/modules/v2/ansicht/zwilling/stil.js` : `V2Z_CSS` reçoit une ligne, `.v2e-knopf[aria-disabled="true"]{opacity:.55;cursor:not-allowed}`.
- Pourquoi `V2Z_CSS` plutôt qu'une clé « suite » : le `<span aria-disabled>` (V2Zwilling.jsx:95) est rendu dès que la clé `concept:v2_ecran_steuerung_1218` est AN, même quand la suite est AUS (`ergebnisLink` ne joue que sous la suite, et `link.verfuegbar` vaut `false` par défaut).
  - Une feuille réservée à la suite AN laisserait le span non grisé quand la suite est AUS.
  - `V2Z_CSS` n'est rendue que par les écrans Zwilling, donc rien n'est rendu quand leurs clés sont AUS. Le span et sa règle apparaissent toujours ensemble.
- Bancs, chaque fichier lancé seul, `--maxWorkers=1`, en UTC et en Europe/Berlin, tous à code 0, `grep -E 'failed|skipped|:: *$'` vide :
  - warum-dossier-aus-1218 : 4/4 ;
  - stil-ohne-schluessel (F51, passé en `it` et complété) : 5/5 ;
  - audit-gesten-und-gardes : 6/6 ;
  - zwilling-d2-1218 : 21/21 ;
  - zwilling-suite-1218 : 14/14 ;
  - zwilling-audit-1218 : 14/14 ;
  - zwilling-d2/suite/audit-1218-chromium : 4/4 chacun ;
  - keine-paie : 224/224 ;
  - hf-ios/garde-statique : 3/3.
- Rendu clé AN identique, vérifié dans Chromium : HTML de `V2Steuerung` avant et après le patch, avec la suite AUS puis AN. L'`outerHTML` des 2 boutons et **toutes** les propriétés de `getComputedStyle` sont identiques (span : opacity 0.55, cursor not-allowed).
- Build factice (toutes les `VITE_SUPABASE_*` = `https://faux.supabase.co`) : 187 assets, 0 hôte réel. `bank.supabase.co` est le nom factice de la liste de blocage, déjà présent avant le patch.

## 02 : InnenAnsicht « gefahr » exactement égale (QUELLEN 1118ecc255)

- `InnenAnsicht.jsx:90` (ZUSTAND_TON « gefahr ») ne passe plus par l'effacement de « teilweise gestoppt », qui mangeait le « t » d'un mot collé.
  - Les autres mots sont testés sur la chaîne d'origine.
  - Chaque « gestoppt » est trouvé par `matchAll(/gestoppt/gi)`. Il compte sauf si les 10 caractères d'avant valent `teilweise ` sous `/i` (même casse que l'ancien lookbehind).
  - Aucun `(?<` dans le fichier.
- Fuzz de 300 000 chaînes (morceaux « teilweise », « gestoppt », casse, İ, K, ſ, \u0000) : **0 écart** avec l'ancien motif à lookbehind. Contre-épreuve : la réécriture d'avant donne 7 466 écarts au même fuzz.
- Banc F51 `gefahr-gleich-angeklebt.test.js` passé en `it`, avec un fuzz de 60 000 chaînes : 2/2.
- Autres bancs : lookbehind-gleich-1218 5/5, innen-ansicht 37/37, garde-statique 3/3, en UTC et en Berlin.
- `src/modules/planspiel1215/**` n'est modifié que dans ce patch, jamais sur la branche.

## 03 : motifs générés sans lookbehind (R1)

- Constat : `host/planspiel.gen.js` n'a déjà **plus aucun** lookbehind. `app-bauen.mjs` sort chaque « (?<!X) » de tête en `{ m, nicht }`. Seul `lesen/fiche.gen.json#verboten` en avait 2, compilés par `ficheSaeubern.js#verbotenSetzen`, qui les avalait en silence sur iOS < 16.4.
- `scripts/planspiel-1215/ohne-lookbehind.cjs` (nouveau) : chaque « (?<!X) » de tête, avec X littéral, devient un préfixe qui consomme les caractères d'avant. Il est construit sur le trie des X renversés : `^`, ou un caractère hors des fils, ou un fils suivi du reste.
  - Le verdict de `.test` est égal ; c'est le seul usage.
  - Tout autre lookbehind lève une erreur : rien n'est deviné.
  - Exemple : `(?:^|[^ ]|(?:^|[^«]) )ohne Hebel(?!\s+wird kein Ziel gesetzt)`.
- `scripts/planspiel-1215/fiche-auszug.cjs` applique ce convertisseur au champ `verboten`. Le mode `--nur-verboten <verboten-1215.json>` sert sans la maquette : il réécrit **seulement** ce champ, le reste du fichier à l'octet. Une 2e exécution donne « inchangé ».
  - Pour régénérer : `node scripts/planspiel-1215/fiche-auszug.cjs --nur-verboten docs/planspiel-1215/audit/verboten-1215.json`.
  - Résultat attendu : sha256 de `fiche.gen.json` = `1e784413c00504b0…`.
- Preuves :
  - 2 motifs sur 75 changés, le reste du JSON identique ;
  - fuzz de 746 000 chaînes sur les 75 motifs : **0 écart** ;
  - contre-épreuves : retirer le lookbehind → 103 écarts ; retirer `^` du préfixe → 827 écarts.
- Nouveau banc `gen-ohne-lookbehind.test.js` (5/5) :
  - 0 lookbehind ;
  - fichier = source passée par le script ;
  - planspiel.gen.js propre ;
  - fuzz ;
  - cas nommés ;
  - erreurs sur un lookbehind non convertible.
- Autres bancs : fiche 25/25 et fiche-ohne-maquette 3/3, en UTC et en Berlin. Le reste est sous « Bancs 03, suite ».

## 04 : garde hf-ios étendue (R1)

- `src/__tests__/hf-ios/garde-statique.test.js` :
  - la recherche ① voit aussi les `*.gen.json` de src (hors bancs) ;
  - elle joint d'abord les littéraux concaténés (`"(?<" + "!x)"`) ;
  - elle lit un `<` écrit `\u003c`, `\x3c` ou `\u{3c}`.
- Nouveau cas ①bis, qui prouve la détection et l'absence de faux positifs : groupe nommé `(?<name>`, `a + b`, `"<" + "!--"`.
- Limite assumée : deux variables jointes ailleurs ne sont pas suivies.
- Pourquoi `*.gen.json` seulement : `src/diagnose/gate-sweep.json` contient des `(?<!ge)` dans un texte de critères, que l'app ne compile jamais (registerLaden.js n'a aucun `RegExp`). Tout scanner donnerait un faux positif.
- Sur 01 à 03 : 4/4 en UTC et en Berlin, 0 trouvaille sur 4 336 fichiers.
- Contre-épreuves :
  - sans 03 → rouge, `fiche.gen.json:1` ;
  - `new RegExp("(?<" + "!a)b")` dans src → rouge, `kompat2.js:1` ;
  - l'**ancienne** garde restait verte dans ces deux cas.
- Build factice sur 01 à 04 : 187 assets, 0 hôte réel, **0 lookbehind dans dist** (F51 en comptait 1).

## Bancs 03, suite

Sur 01 à 03, chaque fichier lancé seul, `--maxWorkers=1`, `grep -E 'failed|skipped|:: *$'` vide :
- planspiel-1215-sicherheit (Chromium, texte rendu de chaque profil, sans aucun motif « maquette ≠ prod ») : UTC 9/9 (1 102 s), Berlin 9/9 (1 130 s) ;
- garde-lecteurs 6/6, zwilling-innen 8/8 et paie-ohne-innen 3/3, en UTC et en Berlin.

## BESOIN COMPTE 1

1. Appliquer **01 avant la prod** de la pose m (`git am`). Puis jouer warum-dossier-aus-1218 et stil-ohne-schluessel.
2. Puis 02, 03, 04, dans cet ordre (04 après 03).
