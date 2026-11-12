# Mission G5 — Compter avant de fermer : la prévisualisation du régime strict (concept DB, réforme R5, phase G ; déclaration du 13.10, point V4)

## Ce qui fait foi
`docs/KONZEPT-DB-VERPFLICHTUNGSERKLAERUNG-2026-09-30.md`, réforme R5 et point V4, à lire en entier. Puis `docs/DB-VERPFLICHTUNGSERKLAERUNG-2026-10-13-ENTWURF.md`, section 3, point V4 : la déclaration promet la mise en service du régime strict, celui qui bloque aussi sur une pièce JAMAIS déposée, une fois le registre des qualifications saisi pour tous. Le concept le dit bien : c'est une tâche d'organisation que l'app rend visible. Cette mission livre cette visibilité, et elle seule.

## Le fait mesuré qui justifie cette mission (01.10.2026)
Le régime se change dans les Stammdaten. La question posée avant le changement avertit, en toutes lettres, que le régime strict « bloque aussitôt tous les collaborateurs dont le dossier est incomplet ». Elle ne dit pas COMBIEN. Le compte n'arrive qu'APRÈS la bascule, par un message qui annonce le nombre de personnes nouvellement bloquées.

C'est exactement la faute que cette maison a fermée partout ailleurs : compter les portes d'abord, et ne jamais demander une confirmation sans dire ce qu'elle coûte. Et le coût est réel, parce que la bascule peut rendre tout un effectif non planifiable en un clic, un dimanche soir, avant une semaine déjà planifiée.

Le calcul, lui, existe déjà et ne demande rien de neuf : `maPlanbar(maDokumente, dokumentTypen, funktionen, now, einstellungen)` (`src/modules/verwaltung/logic.js`) prend les réglages en paramètre, juge par type et non par document, et rend ses motifs avec le type, la date et les fonctions fermées. Il suffit de l'appeler avec le régime que l'on n'a PAS encore activé.

## Ce que tu livres
1. Une lecture pure, `regimeVorschau({ mitarbeiter, maDokumente, dokumentTypen, funktionen, einstellungen, regime })`, à côté de `maPlanbar` et en l'appelant, qui rend ce que le régime demandé produirait : combien de personnes seraient bloquées, lesquelles le sont déjà aujourd'hui, lesquelles le deviendraient, et pour chacune le type de pièce et la fonction qui ferme. Elle ne change aucun réglage et n'écrit rien. Une source absente rend « nicht gemessen » et jamais zéro : un effectif qu'on n'a pas lu n'est pas un effectif sans problème.
2. Le compte DANS la question, avant la bascule : la question qui précède le changement de régime porte le nombre de personnes qui seraient nouvellement bloquées et les trois premières nommées, avec le mot qui dit combien d'autres suivent. Un nombre que le calcul n'a pas pu établir se lit « nicht gemessen » dans la question elle-même, et la bascule reste possible, parce qu'une mesure manquante n'est pas une interdiction. Tu ne retires pas l'avertissement existant : tu le complètes.
3. L'avancement du registre, pour que l'organisation sache quand elle pourra basculer : une lecture pure qui rend, par fonction, combien de personnes ont un dossier complet au sens du régime strict et combien n'en ont pas, avec le type de pièce qui manque le plus souvent. C'est le chiffre que la déclaration appellera pour dire que le système est prêt et que la saisie avance.
4. L'affichage de ces deux lectures dans les Stammdaten, à côté du réglage du régime, sans écran neuf, en six langues, classes existantes.
5. Bancs à deux étages avec témoins : la prévisualisation (une personne sans pièce déposée est comptée sous le régime strict et ne l'est pas sous le régime standard, une personne dont la pièce est périmée est déjà bloquée sous les deux, une personne en règle n'est comptée sous aucun) ; la source absente (« nicht gemessen », jamais zéro, et le témoin positif d'une mesure complète) ; la question (le nombre y paraît, et il correspond exactement à ce que la bascule produit ensuite, ce qui est le seul banc qui prouve que la prévisualisation ne ment pas) ; l'avancement (les comptes par fonction tombent juste sur un effectif inventé). Noms inventés seulement.
6. La vérification au navigateur, à 375 et 1280 px : la question montre son compte, et le compte annoncé est celui que la bascule produit. Tu fais la bascule sur un monde de développement et jamais sur la production.

## Ce que tu ne fais pas
Tu ne touches pas `src/legacy/App.jsx` : la question du changement de régime vit dans l'hôte, donc tu livres la lecture pure, le texte et ses six langues, et la ligne de l'hôte va dans ton rapport, mesurée, avant et après. TU NE BASCULES PAS LE RÉGIME, dans aucun monde : la mise en service du régime strict est une décision d'exploitation qui appartient à le propriétaire, et elle attend que le registre soit saisi. Tu ne saisis aucune pièce et aucune qualification. Tu ne modifies pas `maPlanbar` : tu l'appelles.

## Règles
Arbre séparé, jamais `git push`, jamais `git add -A`, commits fréquents en français, WIP nommé. Aucune donnée personnelle, et c'est une mission où le risque est réel puisqu'elle compte des personnes : les bancs travaillent sur un effectif inventé, et aucun nom réel n'entre dans le dépôt. Gardes jamais affaiblies, `x || {}` interdit, `null` différent de `[]`, six langues, Gate Sweep zéro rouge, bancs ciblés seulement.

## Rapport (structuré, en français)
branche, sha, fichiers, bancs, api, offen (la date de la bascule et qui la décide, le seuil à partir duquel l'avancement du registre est jugé suffisant), resume, plus la ligne de l'hôte et le compte mesuré sur le monde de développement.
