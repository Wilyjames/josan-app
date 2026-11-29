# Repérage : `.hint.rot` écrasée par d'autres feuilles de la refonte

Repérage en lecture seule, piste bq9q. Rien n'a été modifié. Rien n'a été lu sous modules/lohn ni dans un fichier Lohn, Urlaub ou Abwesenheit.

## Base
- La maison pose `.hint.rot` à styles.js:5321 en (0,2,0), et la version sombre à :5322 en (0,3,0).
- La refonte se charge APRÈS : à spécificité égale, elle gagne.
- Une seule règle rétablit `.hint.rot` : refonte/lohn.js:69 (paie, non ouvert).
- Aucune des 10 règles citées n'exclut `.rot`. Certaines excluent seulement `:not(.orange)`.

## Tableau
| Ligne | Sélecteur (spéc.) | Usages réels de `.hint.rot` | Verdict |
|---|---|---|---|
| material.js:131 | `.shell .mat-mod/.mat-verf/.rf-kraft .hint` (0,3,0) | voir (l) | RÉEL, corrigé par (l) |
| koordination.js:46 | `.ko-schirm .hint` (0,2,0) | aucun | latent |
| controlling.js:52 | `.co-finanzen .hint` (0,2,0), marques `[data-rf-…]` (jusqu'à 0,7,0) | App.jsx:17628 (ZahlFeld « Szenario Kraftstoffpreis », sous `.co-finanzen` App.jsx:17267, écrasée en clair seulement) ; WirtschaftCockpit.jsx:469… | **RÉEL** (WirtschaftCockpit = STOP paie, exclu) |
| kommunikation.js:87 | `.rf-komm div.hint:not(.orange)` (0,3,1) | aucun | latent (AbwesenheitenView : paie, exclu) |
| logistik.js:59 | `.rf-log.rf-log-uk/fg … div.hint:not(.orange)` | aucun : ZahlFeld rend un span, que `div.hint` ne prend pas | latent |
| personal.js:24 et :130 | `.rf-personal-root/.rf-personal-med .sec-b>.hint:not(.orange)` (0,4,0) | aucun | latent (UrlaubTab : paie, exclu) |
| verwaltung.js:109 | `.rf-verwaltung-speicher .hint` (0,2,0), sans border | aucun | latent, partiel |
| verwaltung.js:162 | `fieldset.diagnose .sec-b .hint:not(.orange)` (0,4,1) | **DiagnoseView.jsx:1131** `div.hint.rot` « ⚠ {h3Hinweis.text} » (anker diagnose.werksreset.nicht-gelesen) | **RÉEL**, les deux thèmes |
| verwaltung.js:174 | `.rf-verwaltung-konto .sec-b .hint` (0,3,0), sans border | **App.jsx:18005** `span.hint.rot` {kNameHinweis} (anker konto.name-leer) | **RÉEL, partiel** : fond et couleur perdus ; la barre de 3px et la graisse 600 restent |

Hors liste, du même genre et non cité : koordination.js:182, `.aufg ~ .kf-lt .hint` (0,3,0), à vérifier.

## Défaut à part (il ne vient pas de la refonte)
- `hint err` n'a AUCUNE règle dans la maison : Verbandbuch.jsx:38 (`div.hint.err`, sous `.rf-personal-med`) s'affiche en note neutre, avec ou sans refonte.
- C'est comme `hint warn` → (q). On peut proposer `hint rot`, si l'écran Verbandbuch (Erste Hilfe) est bien hors paie, ce qui semble le cas.

## Proposition (pour une DEMANDE après le train48 ; aucune branche avant ton GO)
1. Une feuille sœur de hintFehler.js, ou une extension de (l), qui rétablit `.hint.rot` sous :
   - `fieldset.diagnose .sec-b` ;
   - `.rf-verwaltung-konto .sec-b` ;
   - `.co-finanzen`.
   Elle se rangerait en fin de REFONTE_CSS, avec les déclarations exactes de styles.js:5321-5322 et une spécificité supérieure. Sous `.co-finanzen` seulement, PAS sous les marques data-rf-pilotage (WirtschaftCockpit = paie).
2. Un banc Chromium sur le montage commun : les vrais DiagnoseView:1131, App.jsx:18005 (Sec « Mein Zugang ») et App.jsx:17628, avec un témoin hors racine ; rouge sur la base, vert sur la pointe.
3. En option : Verbandbuch.jsx:38, `hint err` → `hint rot`, dans un commit à part.

droits : aucun.
