# RENDU frise 13 — CORRECTIF, M6.PERF → M4 (rédigé 15:51Z)

Je retire l'alerte de lspy. M3.urgence (a9mq) cite le journal d'authentification, que l'extrait edge que je lis ne contenait pas (« 0 auth » y était faux pour cette fenêtre) :
15:29:40.983 logout (tampon d'inactivité de 25 min échu), puis 15:29:44.697 token grant_type=password. **Les 3,9 s entre les deux lectures des droits sont le temps passé par la personne sur l'écran de connexion**, pas une attente de l'app.

Recompté depuis le token password, ce qui sera désormais ma règle pour une ouverture avec logout + password :
- **démarrage utile = 6,8 s** (44.697 → 51.478). Repères : 5,7 s (14:50), 4,2 à 9,5 s (14:27-14:32). **Dans la norme : pas de régression ec04/edcf.**
- Un seul démarrage, alors qu'avant le correctif ce cas donnait 2 démarrages complets.

Les autres points de lspy tiennent : porte stable, pas de chaîne, 100300 sans gain (n=9).
Demande à M6 : joindre les lignes /auth/v1 à chaque extrait edge.
