# VERDICT ma-v19 · 2a corrigé + 2b · tête d162ffdef : ACCEPTÉ (Majeur paie FERMÉ)

Patch-id vérifiés, conformes : 2a corrigé (patch par chemins sur 98b2f5e33..f705adaa3) = 830221f1dfe3 ; 2b (f705adaa3..d162ffdef) = dc98a2a91a8f ; 2d inchangé = 70ade64a6d6e.

## Le Majeur paie est FERMÉ
- `maIstHinweis.js` : `pausenStufen` interroge `pauseMinFor` (`lohn.js:907`) minute par minute, pour le jour de la Schicht. App.jsx passe `dd`.
- Sondé de façon indépendante sur la tête :
  - `dd` comme objet Date (le cas réel, `dayDate`) et comme chaîne ISO donnent la même phrase : « mehr als 6 Std. → 30, mehr als 9 Std. → 45, ab 10 Std. → 60 » ;
  - pour le 15.08.2026 et sans date : « ab 5 / ab 9 / ab 10 » ;
  - avec une règle des Stammdaten (`setPausenregel` 5,5/9) : « ab 5,5 Std. → 30, ab 9 Std. → 45 », identique à `pauseMinFor`.
- Le banc compare la phrase relue et `pauseMinFor` sur 5 / 5,5 / 6 / 6,5 / 9 / 9,5 / 10 h, en novembre et en août.
- L'affirmation sur les traductions est retirée. Le calcul de paie n'est pas touché.

## 2b
- `MaAnschlaege` est aussi monté dans Heute (App.jsx:19991, en modification sur place).
- Il a la même garde de vue empruntée que le montage du Chat : `maAnsichtLesequittung(viewAs).quittiert`, celui du Chat étant à l'App.jsx:21415/21430.
- Le retrait de la confirmation, avec motif obligatoire, existe déjà. Aucune porte, aucun droit, aucune migration.
- Effet à la pose : la table ANCRES-PAR-VUE est à régénérer, comme annoncé.

## Portes
- App.jsx 22520. Bancs ma-v19 ×4 + ma-v21 : 19/19. ESLint 0. Build prod 0.
- `liens.mjs --plan --controle` 0. `refus-motif-leer` 0.
- merge-tree : 0 contre `d04b54d73` (= tête de `k3/deploy-t25`), 0 contre la prod.

## Mutants (4)
| Mutant | Résultat |
|---|---|
| `dd` non passé dans App.jsx | attrapé |
| date ignorée dans la sonde | attrapé (2 rouges) |
| `strikt` toujours faux | **survit** |
| montage dans Heute retiré | attrapé (clause textuelle) |

Pourquoi le mutant `strikt` survit : la phrase devient « ab 6,02 Std. », qui annonce encore 0 pour 6 h. La paie n'est donc pas trahie aux durées sondées ; seul le libellé est moins net.

## Mineurs (ne bloquent pas)
- Le banc n'épingle pas le libellé « mehr als 6 Std. » : ajouter `expect(satz).toContain("mehr als 6 Std. → 30 Min.")`.
- `strikt = m % 60 === 1` ne reconnaît un seuil « > » qu'à l'heure pleine. Un seuil « > 5,5 h » donnerait « ab 5,52 Std. ». Plus général : `strikt = pause(m - 1) === pause(m - 2)` et `std = (m - 1) / 60` quand le seuil réel est atteint à m-1.
- Rappel des mineurs précédents : la tolérance 0 contre App.jsx:2573 (constat pour B) ; dans 2d, pas de banc qui vérifie la portée `.maapp`, et un observateur installé pour tous les rôles.

Les trois sous-lots 2a corrigé, 2b et 2d sont posables. Ce sont des patchs par chemins : chacun s'applique seul sur 98b2f5e33 et sur d04b54d73.
