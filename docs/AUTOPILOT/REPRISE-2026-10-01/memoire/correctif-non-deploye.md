---
name: correctif-non-deploye
description: Un défaut corrigé dans le dépôt mais non déployé reste ENTIER pour qui teste sur le staging ; avant toute campagne d'écran, comparer le build servi au commit de la branche, et redéployer dès qu'un correctif d'app est commité
metadata:
  type: feedback
---

11.09.2026, campagne VT2609. J'ai corrigé le 10.09 au soir le défaut le plus grave de la campagne : la file d'écriture (`src/lib/schreibfile.js`) retardait sans sérialiser, et le Wochenplan perdait la moitié d'une saisie. Banc écrit, suite verte, commit poussé. **Et le staging a continué toute la nuit à servir l'ANCIEN build.** Quatorze jours de campagne ont donc été joués contre l'application non corrigée. Un agent a fini par retracer deux échecs qu'il croyait distincts (les Rechnungen qui ne se rattachent pas, les LN qui ne passent pas en « akzeptiert ») jusqu'à cette même cause, sept essais sur sept, sur trois semaines différentes. Des heures de rejeu pour un défaut déjà réparé.

**ORDRE DE LE PROPRIÉTAIRE, 11.09.2026 :** « avant d arriver a l ecran, quand tu as fini avec le banc, tu deploies d abord avant d aller a la prochaine phase ». C est une regle permanente, pas un conseil : banc vert, PUIS deploiement, PUIS la phase suivante. Aucune campagne d ecran ne commence sur un build qui n a pas recu les correctifs deja commites.

**Why:** un correctif vit dans le dépôt ; une campagne vit sur un build. Tant que le build n'est pas republié, le test mesure un passé, et chaque rouge qu'il rend est à instruire deux fois.
**How to apply:** avant de lancer une campagne d'écran, et après CHAQUE correctif d'application, comparer le build servi au commit de la branche (`curl <url> | grep assets/index-`, puis `git diff --name-only <commit déployé>..<branche> -- src/ | grep -v __tests__`). Si la liste n'est pas vide, redéployer AVANT de rejouer quoi que ce soit. Le déploiement staging se fait depuis un arbre propre du commit poussé : voir [[deploiement-arbre-propre]] et [[deploiement-code-sortie]]. La règle du cahier le disait déjà (« défaut corrigé, bancs à l'appui, PUIS redéployé sur le staging avant le lendemain ») : elle ne s'applique pas toute seule.
