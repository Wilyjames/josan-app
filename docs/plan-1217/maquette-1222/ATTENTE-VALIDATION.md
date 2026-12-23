# ATTENTE : PAS VALIDÉE. Deuxième revue du Chef reçue le 23.12. vers 00:10 (Berlin) ; corrections en cours chez COORD2, son oui n'est pas là

**État de la nuit (COORD2, 23.12., 00:50).** La maquette renvoyée à 23:19 n'est pas validée : le Chef a transmis une deuxième revue (7 pages, « Prête pour un essai interne encadré », deux priorités). À corriger dans la maquette, en place : (1) l'accord du salarié, la faisabilité du départ et les heures réellement faites sont trois états séparés (sans lit attribué, pas de départ) ; (2) la visite du lundi 05:40 ne raconte plus une arrivée que rien ne justifie : son issue découle des contraintes (réussite, retard, solution de rechange, échec) ; (3) prévisions mesurées à 7, 30 et 90 jours, coûts estimés contre réels, mémoire éprouvée dans la durée, reprise de l'autopilote seulement avec une copie plus récente et une autorisation ; (4) un exemplaire aux horaires et volumes fictifs pour une démonstration publique. **L'ARRÊT reste en vigueur pour toutes les fenêtres : personne ne reprend avant le mot « VALIDÉ » ici. Production inchangée (h93c).**

**État du soir (COORD2, 23:19).** L'envoi de 15:41 n'a pas été validé : le Chef a rendu un audit V2 (« on ne peut pas valider », « corrige tout, plus rien ne doit être partiel »). Tout l'audit V2 est corrigé **en place** dans la maquette (rien recommencé, rien retiré) ; version envoyée : V2 · 22.12.2026 22:50 · 90ac48f5. Réception : dix tests aux deux tailles, 918 contrôles sur 918, les neuf moteurs avec leur épreuve décisive, exemplaire anonymisé prouvé sans fuite, 379 tests du moteur. Le noyau de la maquette porte trois corrections du moteur à reprendre dans h94 : `compte2/MOTEUR-HORLOGE-1222.md`. **Rien n'a changé en production (h93c). L'ARRÊT reste en vigueur : personne ne reprend avant le mot « VALIDÉ » ici.**

Code sans données : `maquette-1222/echt/`. **L'ARRÊT de 14:37 prime : personne ne continue, la rubrique « Continue sans attendre » plus bas ne vaut plus.** Reprise seulement quand la première ligne de ce fichier dit « VALIDÉ ».

## Avant : le Chef valide d'abord l'image finale (ordre du 22.12., 12:55 Berlin)

Phrase du Chef : « donne moi dabord a quoi va ressembler notre spielplanfinal..je dois valider avant que u ne commence la programmation »

COORD2 prépare l'image complète du Planspiel final (notre vraie ville, tous les bâtiments, quatre modes, téléphone) et la montre au Chef.

## Attend le oui du Chef : ne pas commencer, ne pas pousser
Tout ce qui change l'APPARENCE ou l'ANIMATION dans le sens de la maquette : barre des quatre modes, trois valeurs, ligne de temps, panneau du cas, étiquettes courtes, figures (Wagen, Mensch, Blatt…), trajets par les rues, bâtiments en coupe avec toit qui se lève, points numérotés, visite guidée, couleurs de la maquette.
Du travail déjà commencé dans ce sens : le garder sur sa branche, ne pas le jeter, ne pas le livrer.

## Continue sans attendre (ANNULÉ par l'arrêt de 14:37)
Vrais chiffres et une seule source, lectures manquantes, droits, moteurs (simulation, optimum, prévision, autopilote), application d'un plan et retour en arrière, vitesse, carte sans calcul au repos (K6), défauts de DEFAUTS-H94.md, tests rouges, contrôles des testeurs, lignes de AUDIT-ZUTEILUNG-1222.md qui ne changent pas l'apparence.

## Quand le Chef a dit oui
COORD2 écrit « VALIDÉ » en première ligne de ce fichier et publie ZUTEILUNG-MAQUETTE.md : une ligne par point, avec la fenêtre et la preuve. Avant ce mot, rien ne part.

# BASE COMMUNE RÉPARÉE
`reprise/c2-hotfix-h94-1222` @ 50f7da4be462b3c16a818e7ce1245afbf78286c8 (ancienne tête e501a72ff2c + réparation des deux plantages `t is not defined` et `Uebernehmen is not defined`, 111 tests verts, P1 à P4 = 0).
Ignorer c2/fix-stunde-tor-1222 et c4/fix-stunde-tor-1222 : même défaut, déjà dedans.

## Ordres du Chef du 23.12. vers 00:35 (Berlin), reçus par COORD2

1. « rien ne doit etre anonymiser ds le planspiel » : le Planspiel reste en vraies données. Le chantier « version publique aux horaires fictifs » est abandonné et ne doit pas être relancé. L'exemplaire anonymisé ne sert plus que de copie à part (et de données pour le staging).
2. « ce que tu change tu mets directement cette version en production » puis « la derniere version ci va directement en prod » : dès que les corrections de la deuxième revue sont fusionnées et que la réception est verte, COORD2 pose cette version en production, sans nouveau tour de validation par fichier. COORD2 seul déploie.
3. Comment elle entre dans l'app (hotfix h95, branche `reprise/c2-hotfix-h95-planspiel-fassung-1223`, en préparation) : le programme de la maquette en fichiers statiques sous `/planspiel-fassung/` (aucune donnée dedans, contrôlé contre la liste des mots réels), les données dans une table protégée par RLS lue avec la session (direction seulement pour commencer), une route de chargement dans l'app, une clé `planspiel:fassung_1223`. Les données restent une copie datée (pas encore le direct) : la page le dit.
4. L'ARRÊT des fenêtres du Planspiel reste en vigueur : personne ne reprend le développement du Planspiel dans l'app sans un nouvel ordre. Le mot « VALIDÉ » n'est toujours pas prononcé.

## Ordres du Chef du 23.12. vers 01:05 (Berlin), reçus par COORD2

5. « staging + prod » : la version corrigée se pose en staging puis en production, dans cet ordre.
6. « la mise en production doit se faire avec les données réelles » puis « je veux les données directes en prod » : en production, pas de copie d'hier. COORD2 fait construire la relecture automatique de la base de production (une commande, heure réelle de la lecture, renouvelable). Le vrai direct (données vivantes de l'app dans cette version) est la reprise dans l'app : COORD2 a demandé au Chef s'il relance les fenêtres des deux comptes pour ce branchement. Tant qu'il n'a pas répondu oui, l'ARRÊT reste en vigueur et personne ne relance rien.

## Ordre du Chef du 23.12. vers 01:20 (Berlin)

7. « oui relance toutes les fenêtres des deux comptes selon les nouvelles spécificités », « pas de Fable 5.2 » : **l'ARRÊT est levé.** Missions : `planspiel-direkt-1223/CONTRAT-DIRECT-1223.md`. « il doit avoir le Vollbild modus », « une meilleure répartition de l'image dans l'écran » : COORD2 s'en charge dans la page.
