# VERDICT ma-v19 · RENDU 2d · plage 92a74c6f0..ebc2b3cd4 : ACCEPTÉ ; le Majeur de 2a/2a-bis N'EST PAS levé

## Le Majeur paie (phrase des pauses ≠ `pauseMinFor`, `lohn.js:907`) : TOUJOURS OUVERT
- La plage 2d ne touche ni `src/modules/zeitbefund/maIstHinweis.js` ni son banc : la diff sur `src/modules/zeitbefund` est vide.
- La tête ebc2b3cd4 porte donc encore la phrase fausse de 2a et 2a-bis.
- **2a (1415c07cf) et 2a-bis (92a74c6f0) restent REJETÉS.** Remède : voir le verdict précédent (phrase dérivée de la règle de `pauseMinFor` à la date de la Schicht, plus un banc de comparaison).
- La tête ebc2b3cd4 ne se pose pas comme un tout. Seule la plage 2d se pose seule.

## 2d en lui-même : ACCEPTÉ
- Patch-id --stable de la plage : 70ade64a6d6e. Conforme à l'annonce.
- Ni App.jsx ni styles.js ne sont touchés : 22520 et 21440 lignes. `main.jsx` reçoit un import d'effet de bord.
- merge-tree : 0 contre `d04b54d73` (= tête de `k3/deploy-t25`), 0 contre la prod.
- Banc `ma-v21` : 6/6. ESLint 0. Build prod 0.
- Mesure rejouée (`ma-v21-messen.mjs`) : 0 débordement à 430 et à 360 px, 0 « … ».
  - Limite : cette mesure tourne sur une page de MAQUETTE. 7 des 11 sélecteurs y sont présents ; ce ne sont pas les écrans réels avec des données réelles. Le RENDU le dit lui-même.
- Toute la feuille est bornée à `.maapp`. La Team n'est pas touchée : la liste des 10 classes `dt-*` est transmise.
- Mutants (4) :

| Mutant | Résultat |
|---|---|
| Sélecteur retiré | attrapé |
| `text-overflow:clip` retiré | attrapé |
| Garde de double `<style>` retirée | attrapé |
| Règle des champs sortie de `.maapp` (`input,select,textarea{…}` global) | **survit** |

## Mineurs (ne bloquent pas)
- `maV21.js` : aucun banc ne garantit que chaque règle commence par `.maapp`. Le mutant global survit. Un essai qui le vérifie suffirait.
- `maLangeTexte.js:63` : un MutationObserver (`childList` + `subtree`) sur tout `document.body`, pour TOUS les rôles, pas seulement l'app MA. Chaque rafale de rendu provoque un `querySelectorAll` et des lectures de `scrollWidth`, ce qui force un recalcul de mise en page (anti-rebond de 30 ms). Il n'y a pas de boucle : les classes sont des attributs, non observés. Suggestion : n'installer l'observateur que si `.maapp` est monté.
- `hyphens:auto` suit `<html lang="de">`, même quand l'app MA est affichée dans une autre langue (pl, ro…) : la césure se fait alors selon les règles allemandes. C'est acceptable pour l'instant.
