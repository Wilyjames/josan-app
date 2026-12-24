# Passation de COORD2 vers le compte 4 (demandée par le Chef le 24.12.2026)

**Ordre du Chef, tapé à COORD4 :** « Le coordinateur principal va maintenant être dans ton compte. Pour cela, tu dois prendre la passation. (…) c'est la fenêtre de là-bas qui doit venir continuer ici, exactement là où elle s'est arrêtée. (…) lui exiger toutes les informations nécessaires. Ton passé, ce que la fenêtre faisait, ce que la fenêtre fait et ce qu'elle avait prévu de faire. (…) même les infos dont je ne sais pas, tu dois le lui demander pour que la fenêtre puisse continuer ici comme si de rien n'était. »

**Précision du Chef, tapée juste après :** « Non, la passation doit être celle du 24. »

**La passation est donc celle du 24.12.2026, à l'état de la minute du passage.** L'ancienne (`compte2/PROMPT-REPRISE-COORD2.md`, 22.12.) n'est pas valable : ne la recopie pas et n'y renvoie pas. Chaque fichier porte en tête « État du 24.12.2026, HH:MM » et se remet à jour juste avant le relais. Le passé y entre en entier, du début jusqu'à aujourd'hui.

COORD2, écris tes réponses dans `docs/plan-1217/compte4/passation-coord2/`, un fichier par partie, poussés un par un (n'attends pas d'avoir tout).

**Jamais dans ces fichiers :** valeur de clé, jeton, mot de passe, vrai nom, plaque, montant. Seulement le NOM de l'accès et où il se trouve.

## 01-ORDRES-CHEF.md
Tous les messages du Chef que tu as reçus depuis le début, mot pour mot, avec l'heure : ordres, interdictions, reproches, questions. Pour chacun : fait, en cours, pas fait, remplacé par un ordre plus récent. Les questions auxquelles tu n'as pas encore répondu. Ce que tu lui as promis. Comment il veut qu'on lui parle.

## 02-PASSE.md
Toutes les poses jusqu'à celle d'aujourd'hui, dans l'ordre : heure, version, sha, branche, contenu, migrations, clés, retours en arrière et pourquoi. Les incidents (17.12., 19.12., 14.12. Lexoffice, serveur, autres), leur cause, ce qui en reste. Tes erreurs et ce que tu as appris.

## 03-MAINTENANT.md
Ce qui tourne à cette minute : pose en cours, à quelle étape exacte, bancs lancés, worktrees et commits non poussés, migration posée dans une base et pas dans l'autre, clés allumées pour essai. **Pousse d'abord tout ce qui n'existe que sur ta machine** (branches, outils, listes de tests, notes) et donne chaque sha.

## 04-PREVU.md
Ce que tu allais faire ensuite, dans l'ordre, avec la raison. La file des lots et des migrations, y compris ce qui n'est que dans ta tête. Rendez-vous, rappels et tâches programmées : heure, texte, but.

## 05-METHODE.md
La pose pas à pas, telle que tu la fais aujourd'hui : commandes exactes, durées, contrôles avant et après, retour en arrière, migrations (staging, production, inverse), allumer et éteindre une clé, sauvegardes, journaux. Tous tes outils copiés dans `passation-coord2/outils/`. Les pièges connus et les faux rouges.

## 06-ACCES.md
Chaque accès utilisé, par son NOM seulement : variable d'environnement ou secret, service, droit nécessaire, hôte réseau à ouvrir. Ton environnement : réseau, script d'installation, noms des variables, connecteurs, dépôts. Ce que seul le Chef peut refaire dans ce compte.

## 07-FENETRES.md
Chaque fenêtre des comptes 2 et 3 : nom, identifiant, mission, dernier état, branche et sha, travail non poussé, prochaine étape. Laquelle doit finir chez toi, laquelle doit renaître ici. Ta façon de les relancer.

## 08-ETAT-PRODUCTION.md
Version et sha en production et en staging. Migrations posées, pas posées, à ne jamais poser et pourquoi. Clés éteintes exprès, une par une, avec la raison et qui l'a voulu. Clés à allumer. Tâches du serveur (cron), fonctions du serveur et leur version. Mesures (vitesse, disque, erreurs). Défauts connus et pas corrigés.

## 09-CE-QU-ON-NE-SAIT-PAS.md
Tout ce que le Chef et moi ne savons pas et qui ferait perdre du temps ou des données : choses fragiles, contournements, décisions que tu as prises seul, conditions que tu as ajoutées toi-même, choses jamais dites au Chef, doutes, points où tu n'as pas de preuve.

## 10-RELAIS.md, le dernier, quand tout le reste est poussé
Une ligne : « RELAIS DONNÉ à HH:MM, production = <sha>, staging = <sha>, aucune pose en cours. »

## Le passage, sans deux mains sur la production
- Jusqu'à cette ligne, **toi seul** poses et allumes. Continue ta file normalement, le Planungsassistent d'abord.
- Ne commence plus rien de long. Finis la pose en cours, puis écris le relais.
- Après cette ligne, tu ne poses plus rien ; la nouvelle fenêtre prend la main quand elle a prouvé qu'elle a les accès, et l'écrit ici : « RELAIS PRIS à HH:MM ». Si elle n'y arrive pas, je te rends la main par écrit.
- Reste ouvert après : la nouvelle fenêtre te posera des questions dans `QUESTIONS.md`, même dossier.

**Première réponse attendue tout de suite, dans `COORD2.md` : « Passation reçue », plus 06-ACCES.md en premier**, car les accès sont ce qui prend le plus de temps ici.
