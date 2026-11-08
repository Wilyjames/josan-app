# LN — relevé APRÈS à bf52e74c8 (refonte/dom-lohn-ln) contre LN-AVANT (40211a70b)

**Verdict : PROPRE.** 0 ancre perdue, 0 renommée, 0 déplacée ou sous une nouvelle garde, 0 attribut data-* changé, 0 recette cassée sur 41.

## Méthode
Lecture par git uniquement. Relevé `data-anker` et `data-testid` (fichier:ligne:valeur) sur le périmètre de LN-AVANT aux deux révisions : 876 lignes de chaque côté, identiques. Chacune des 390 lignes d'ancre de LN-AVANT a été comparée à bf52e74c8 : 387 sont identiques, et les 3 autres ne diffèrent que par `className`. Les sélecteurs des 41 recettes ont été extraits et confrontés au diff, puis `src/styles/refonte/ln.js` a été passé au crible (display:none, visibility, pointer-events, order, overflow, content).

## Lignes d'ancre touchées (className seulement)
| Ancre | Fichier:ligne | Changement |
|---|---|---|
| ln.zentrale | LnZentrale.jsx:58 | `lnz` → `lnz rf-ln-eingang` |
| ln.zentrale.zeile | LnZentrale.jsx:110 | `ln-card` → `ln-card rf-ln-zeile` (data-id inchangé) |
| ln.zentrale.details | LnZentrale.jsx:118 | `btn-mini` → `btn-mini rf-ln-aktion` (data-id inchangé) |

## Diff 40211a70b..bf52e74c8 du domaine
- `src/modules/ln/components/LnZentrale.jsx` : 11 lignes, toutes des ajouts de classes `rf-ln-*`. Les classes existantes sont conservées et le nombre de lignes ne change pas. Aucun texte, aucune condition, aucun ordre DOM et aucun attribut data-* ne sont modifiés.
- `src/legacy/App.jsx` : 2 lignes du domaine Lohn (13884, 16663), où `<div>` reçoit une className. Les ancres LN de App.jsx (14695, 14739, 19999, 21081) sont intactes et restent aux mêmes lignes.
- `src/styles/refonte/ln.js` (nouvelle feuille), `index.js` et le branchement dans `qualitaet.js` : la feuille est bornée à `.ln-mgmt[data-anker=ln]` et ne style aucune classe partagée nue.
- Hors domaine : LohnBereich.jsx, lohn.js et les feuilles vides des autres domaines.

## Recettes (41)
Toutes trouvent leur cible. Les sélecteurs de classe (`.ln-card`, `b.ln-card-t`, `.ln-card-z`, `.ln-panel`, `.btn-mini.red/.green`, `.linkbtn`, `.ln-reiter button[data-gruppe]`, `.frage-box .frage-voll`, `.drow[data-ln-management-key]`, `.rg-card`, `.lnp-erwartung`, `details.ln-done>summary`, `canvas.signatur-pad`, `.wp .jw-knopf`, `.kanal`) et les textes des `:has-text` sont inchangés.

## Observations CSS (sans incidence sur les recettes)
- `.ln-card-h>.grow{display:none}` : il s'agit d'un span vide servant d'espacement.
- `.rf-ln-werkzeuge>.inp{order:-1}` et `.wm-head{order:1}` : réordonnancement uniquement visuel de la barre d'outils, le DOM ne change pas.
- `::after` en `content:none` ou `"—"` : décor sans texte DOM.
- `.lnwv{overflow:hidden}` : rognage visuel possible, aucune ancre masquée.

`data-anker="lohnmonat"` n'est pas compté (absent à 40211a70b).
