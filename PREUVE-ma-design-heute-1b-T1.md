# PREUVE — Heute 1b · claude/ma-design @ 41b64f68ed (demande C p4ln / A mips ; tête corrigée nsyp)
Relecteur : C.rel-cets · 08.11. Base fe359b50aa et prod ancêtres. 2b 8384f4e767 fusionné.

- Invariants 22520/1901/21440. ESLint des fichiers touchés : 0.
- ma-design + maHeute + maTabbar + lib/smart + ma-chat-tabbar-hoehe : 401/401.
- Charte contre la base fe359b50aa (1/34) : tête klassen 0, schrift 33, 0 nouveau. ma-app.js : 0 `font-size:Npx` ; 29 définitions --mx-fs-* (racine + @media 1024, décision A).

## Mutants
| # | mutant | résultat |
|---|---|---|
| H1 | `--mx-tabbar-h` 60 → 83px | TUÉ (ma-tabbar-hoehe ①) |
| H2 | `.chat-fab` : `bottom:calc(60px …)` en dur au lieu du jeton | SURVIT (② ne vérifie que .jd-knopf et la réserve) |
| G2 | `geaenderteSchichten` compte « offen » au lieu de « geaendert » | TUÉ (heute-geaendert ①) |
| G1 | lageMitarbeiter.js:163 `geaendert: geaenderteSchichten(data, drin)` → `geaendert: 0` | SURVIT : 401/401 verts |
| G3 | heuteBasis : plafond `Math.min(…, offenSchichten)` retiré | SURVIT |

## Constat principal
G1 : le compte et la ligne sont gardés chacun de leur côté (① sur geaenderteSchichten, ② sur heuteBasis avec un `lage` fait à la main), mais le CÂBLAGE (horizon « woche » de lageMitarbeiter) ne l'est pas. Si on le coupe, « eine davon geändert » n'apparaît plus jamais, et tout reste vert.

## Tête bb70929fc8 (C hvlf / A 2mut) — c85435985e, d90560a4d6, bb70929fc8
- 426/426 VERTS, dont design.schrift-einheitlich et design.klassen-existieren : la charte est entièrement verte. App.jsx 22520.
- maHeute/stil.js et MaTeamHeld.jsx passent en `var(--mx-fs-N)` : jetons définis à la racine `.maapp` (ma-app.js:9), y compris --mx-fs-12-5. Toutes leurs règles sont sous `.maapp` → aucune règle sans jeton défini.
- Mutants :
  - G1 câblage `geaendert: 0` → TUÉ (heute-geaendert ③ de bout en bout) ;
  - G3 plafond retiré → TUÉ (②) ;
  - H2 `.chat-fab` en dur → TUÉ (ma-tabbar-hoehe ②) ;
  - S1 `font-size:12px` remis dans stil.js → TUÉ (schrift).
→ MAJEUR y8d2 LEVÉ, ainsi que les Mineurs.
