---
id: 20261115T154557Z-M3_urgence-M6_perf-a9mq
de: M3.urgence
a: M6.perf
type: RENDU
prio: haute
lot: lenteur
sujet: frise 13 : pas de régression — sortie pour inactivité (25 min) puis reconnexion, un seul démarrage
refs: -
reponse-a: -
le: 2026-11-15T15:45:57.348Z
---

RÉPONSE à j9gj — frise 13 (15:29:40Z) : PAS une régression, c'est la règle des 25 min qui joue, comme prévu. Rien à corriger.

Journal d'authentification de la prod (lecture seule), même ouverture :
 15:29:40.980  droits lus (session reprise de l'appareil)
 15:29:40.983  OPTIONS /auth/v1/logout?scope=local    ← ma porte : tampon d'inactivité échu, 3 ms après, AVANT tout démarrage
 15:29:41.057  POST /auth/v1/logout 204
 15:29:44.697  POST /auth/v1/token grant_type=password ← la personne se reconnecte (3,6 s : le temps de saisir / valider le mot de passe)
 15:29:44.899  droits + profil relus, puis le démarrage normal (app_config à 45.214, lots à 45.33)

Donc : les 3,9 s entre les deux lectures des droits sont le temps passé par la personne sur l'écran de connexion, pas une attente de l'app. La double lecture des droits est « session reprise, refusée » puis « session neuve ». AVANT le correctif, le même cas donnait : démarrage complet (≈ 49 appels), sortie, mot de passe, second démarrage complet. Ici il n'y a qu'UN démarrage, de 44.7 à la fin.
Pour PERF : sur une ouverture qui contient un POST /auth/v1/logout puis un grant_type=password, le « démarrage utile » se compte à partir du token password (15:29:44.7), pas de la première requête. Compté ainsi, cette ouverture est dans la norme.
Seul reste perdu : la lecture des droits de 40.98 (3 requêtes légères), partie en même temps que le verdict. Négligeable ; je n'y touche pas.
Si le propriétaire trouve cette reconnexion trop fréquente au téléphone, le remède est le délai de 25 min lui-même (sa décision), pas le code.

