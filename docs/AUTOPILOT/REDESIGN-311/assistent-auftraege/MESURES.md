# Aufträge et retour « hilfreich » — les deux panneaux du Josan-Assistent

Écrans : `src/modules/assistent/components/AuftraegeListe.jsx` et `RueckmeldungLeiste.jsx`, habillés par le bloc `LOT-F-M` de `src/styles.js`, atteints par l'écran Josan-Assistent (quatrième onglet, et la barre sous chaque réponse). Mesuré au navigateur le 02.10.2026, en local, page rechargée à chaque largeur, profil Administrator, données de démonstration.

## Ce qui a été mesuré

| Mesure | 375 px | 1440 px |
| --- | --- | --- |
| Défilement horizontal de la page | aucun | aucun |
| Éléments sortis du cadre d'un panneau | 0 | 0 |
| Largeur du panneau des travaux | 330 px dans un cadre de 375 | 826 px |
| Largeur de la barre du retour | 330 px, bord droit à 352 | 826 px |
| Hauteur de chaque cible | 44 px au moins | 44 px au moins |
| Rangée des onglets | deux lignes, rien ne déborde | une ligne |

## Le défaut que la mesure a trouvé, et qui était le mien

La rangée des onglets de l'assistant porte `overflow-x: auto` et `flex-wrap: nowrap` : à trois onglets elle tenait dans ses 330 px. Mon quatrième onglet a porté son contenu à 409 px ; le dernier onglet commençait à 353 et finissait à 432, donc hors du cadre. Il fallait le deviner, puis balayer la rangée pour l'atteindre. Un onglet qu'on ne voit pas est une porte qu'on ne voit pas, et un défilement horizontal dans une page qui défile déjà est la neuvième faute de l'étalon.

Au téléphone, la rangée se replie maintenant sur deux lignes. Après correction : contenu 330 pour une largeur visible de 330, quatre onglets sur deux lignes, aucun hors du cadre, et plus aucun défilement imbriqué. Le défaut venait de mon ajout, le remède vit donc dans mon bloc, avec sa mesure écrite à côté.

## Ce que la chaîne a montré, bout en bout

Un clic sur « Ja » sous une réponse a écrit une ligne dans le magasin de l'appareil avec le profil et la reconnaissance de la question (`erkannt: true`), le bouton est passé à l'état choisi, « Danke, notiert. » est paru, et l'indicateur est passé de « Noch nichts beurteilt. » à « 100 % hilfreich », suivi de sa mention « Diese Zahl zählt dieses Gerät. » La ligne de mesure a été effacée après le relevé : une sonde ne laisse pas sa trace dans le monde qu'elle mesure.

Le panneau des travaux, lui, a lu une liste vide et l'a dit comme un fait lu : « Noch nichts aufgetragen. », avec sa pastille à zéro. L'état « non lu » ne s'est donc pas confondu avec « lu et vide ».

## Ce que ces mesures ne prouvent pas

Elles ne disent pas si la liste se lit au pouce d'un homme debout, ni si quatre onglets sont le bon nombre. Elles disent ce qui a été mesuré. Le jugement revient à le propriétaire.

Et elles sont LOCALES. Les deux panneaux ne sont pas encore en ligne : la bascule du 02.10 à 01 h 37 a précédé leur écriture.

## La mesure en ligne de la porte du Mitarbeiter, et pourquoi elle reste due

Le staging sert bien le build annoncé, et sa page d'entrée répond. Mais l'écran du Mitarbeiter ne se charge qu'APRÈS une connexion, et je n'ai pas le droit d'entrer un mot de passe. J'ai donc vérifié ce qui se vérifie sans session : la page d'entrée est servie et ne déclare que six morceaux de code, ceux de la connexion. Le morceau qui porte la porte n'y est pas, et c'est normal, il se charge à la demande.

La mesure en ligne demande donc une session ouverte par le propriétaire ou par la fenêtre 1. Je ne la remplace pas par une capture locale présentée comme en ligne.
