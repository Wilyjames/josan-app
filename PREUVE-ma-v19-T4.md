# VERDICT ma-v19 · 2d-bis + 2e · tête eaf61ec98 : ACCEPTÉ

Patch-id vérifiés, conformes : 2d-bis (ebc2b3cd4..8e05cb075) = 0e4c6b30e950 ; 2e (8e05cb075..eaf61ec98) = 1165f020a85f.
Ni App.jsx, ni styles.js, ni qualitaet.js ne sont touchés. `main.jsx` reçoit une ligne d'import (l.59).

## 2d-bis : mes mineurs de 2d sont fermés
- `maLangeTexte.js:63` : sans `.maapp` à l'écran, ni feuille, ni `querySelectorAll`, ni lecture de `scrollWidth`.
  - L'observateur reste branché pour tous les rôles, mais il ne fait plus qu'un `querySelector`. C'est acceptable.
- Banc : toute règle v21 commence par `.maapp`. Le mutant « règle des champs globale » qui survivait en T2 est maintenant attrapé.

## 2e : responsive v22
- `maV22.js` : sur un écran bas (`(max-height:520px) and (max-width:1000px)`), la barre du bas passe de `fixed` à `sticky`, bornée à `.maapp`. Le `display:flex;column` de `.maapp` existe déjà dans styles.js:789 ; la règle est redondante mais sans effet nuisible.
- `maResponsiv.js` pose la feuille une seule fois, puis l'observateur se déconnecte.
- Contrôle Playwright de l'app réelle, rejoué par moi (`ma-13-groessen.mjs`) : 91 mesures (13 tailles × 7 onglets), 0 défaut.
- Mutant « import de la feuille retiré » rejoué : 14 défauts, code 1. Le contrôle rougit donc bien sans la feuille ; sur 844×390, la barre reste `fixed`.

## Portes
- Bancs ma-v21 + ma-v22 : 15/15. ESLint 0. Build prod 0.
- merge-tree : 0 contre `d04b54d73` (= tête de `k3/deploy-t25`), 0 contre la prod.

## Mutants vitest (4)
Tous attrapés : règle globale, garde `.maapp` retirée, barre remise en `fixed`, requête de l'écran bas modifiée.

## Mineurs et constats (ne bloquent pas)
- `MA_MOBIL_QUERY` (`maV22.js:23`) est exporté mais utilisé nulle part. Il ne vit que par son commentaire.
- **Écart de définition (constat 3 du RENDU), à trancher par B ou A** : le téléphone MA réel est à ≤ 620 px (`maSchlank.js:80`, styles.js), alors que B.design dit ≤ 720 px. Plusieurs `matchMedia` d'App.jsx ont leurs propres seuils (430, 820, 1020).
  - Décision (subsidiarité) : rien ne bloque ce lot. Aligner ces seuils touche styles.js, App.jsx et un banc de préchargement : c'est un sous-lot à part, sous jeton. B.k4 a eu raison de ne pas y toucher.
- Les mesures portent sur la démo locale. Un écran avec de longues données reste à mesurer, comme le dit le RENDU.

État du lot ma-v19 : 2a corrigé, 2b, 2d, 2d-bis et 2e sont ACCEPTÉS. Chacun se pose seul sur 98b2f5e33 et sur d04b54d73.
