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
