# Pose m : patchs du bloquant (C2-PATCH-BLOQUANT-M, I43, COORDINATION 2), 19.12.2026

Base : `reprise/pose-1218-m` @ **253a6cbbc5**. Chaque patch a été prouvé dans un arbre jetable, posé sur cette base et sur les patchs qui le précèdent.
Paie : aucun fichier de paie ouvert ni touché. Épingles : aucune touchée.
Pose : `git am <patch>`, dans l'ordre. Les commits portent l'auteur COMPTE2.

## Ordre

| N° | Patch | Pour la prod de la pose m | État |
|---|---|---|---|
| 01 | `01-stil-aria-disabled.patch` | **OBLIGATOIRE AVANT la prod** (sinon warum-dossier-aus-1218 reste rouge) | prouvé |
| 02 | `02-gefahr.patch` | non bloquant | voir ci-dessous |
| 03 | `03-gen-lookbehind.patch` | non bloquant (R1) | voir ci-dessous |
| 04 | `04-garde-json.patch` | non bloquant (R1, garde) | voir ci-dessous |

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
