---
name: sonde-efface-sa-propre-preuve
description: 9e forme du faux vert — une sonde qui remet la valeur avant que le second témoin regarde ne peut plus rougir
metadata: 
  node_type: memory
  type: feedback
  originSessionId: ac1b5fb5-4b85-4cfd-b983-3a701b91bea9
  modified: 2026-09-12T06:28:07.299Z
---

Pour prouver qu'un réglage ne **fuit pas** d'un profil vers un autre, la sonde doit tenir **trois temps** : pousser la valeur et la **garder**, ouvrir la session de l'autre profil et mesurer, **puis seulement** rendre la valeur.

La première version de la recette `rz-anzeige-lokal` rendait la taille à la fin du même passage. Une fuite éventuelle aurait donc été effacée par la sonde elle-même avant que le second profil ne regarde, et le second passage aurait dit « rien n'a bougé » quoi qu'il arrive. **Un vert qui ne peut pas rougir ne prouve rien.** (Mesuré par le pupitre de vérification le 12.09.2026, recette `scripts/v10/schirm/proben/rz-anzeige-lokal.schirm.mjs`.)

Deux pièges de la même campagne, de la même famille :

- Mesurer `font-size` de la racine pour juger l'échelle : elle ne bouge pas, parce que l'échelle passe par les variables `--fs-*` et l'attribut `data-fs-prozent`. Mesurer ce que le code écrit, pas ce qu'on suppose qu'il écrit. Voir [[affichage-trois-etages]].
- Sous le profil master, la barre latérale porte seize groupes et « Mein Konto » est tout en bas : une navigation qui ne déroule pas le groupe rate l'entrée, et l'unité reste **sans mesure** là où elle comptait le plus, sans que rien ne rougisse.

Le 12.09 au soir, en mesurant la langue (n°208), trois autres formes du même piège, toutes **la sonde change le monde qu'elle va mesurer** :

- Le contrôle du **droit** passait après le changement de langue : l'entrée n'est plus « Mein Konto » mais « Mon compte », donc l'unité reste **sans mesure**. Ce qui ne dépend pas du geste se contrôle **avant** le geste.
- Les boutons étaient visés par leur **titre allemand**, qui n'existe plus une fois la langue changée. Viser une position dans un groupe, qui ne dépend d'aucune langue.
- Le repli de navigation se croyait arrivé parce que « Mein Konto » était **dans le menu**, donc présent même quand le clic avait manqué. Exiger une marque de la page d'arrivée elle-même, jamais un mot que le menu porte aussi. Même famille que [[clic-sur-l-emballage]].

Et une quatrième, inverse : exiger « plus de 50 nœuds » pour dire qu'une page s'est rendue, quand l'écran d'entrée en porte 44. **Un seuil inventé fait rougir une page parfaite** ; le critère doit être la chose attendue, ici la porte de connexion, jamais un compte rond.

Une sixième forme, la plus silencieuse, a sa propre fiche : [[un-bouton-qui-ouvre-une-question]]. Un détail d'instrument à garder ici : quand la boîte exige un mot tapé, il faut le TAPER (`page.type`) ; une valeur posée à la main ne réveille pas React et le bouton de validation reste fermé.

**Pourquoi :** ces formes produisent un vert, ou un rouge, qui ne dépend plus de l'état de l'app.

**Comment l'appliquer :** avant d'écrire « prouvé », se demander ce qui aurait rougi si le défaut existait. Si la réponse est « rien », la sonde est à refaire. Même famille que [[banc-nest-pas-navigateur]], [[faux-vert-picto-du-bouton]], [[clic-hors-ecran-vert]] et [[un-200-ne-prouve-pas-une-page]].
