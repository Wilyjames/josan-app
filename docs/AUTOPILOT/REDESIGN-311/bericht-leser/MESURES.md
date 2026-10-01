# Bericht-Leser — redessin de la clause 311

Composant : `src/modules/koordination/components/BerichtLeser.jsx`, habillé par le bloc `REDESIGN-311-BLR` de `src/styles.js`. Mesuré au navigateur le 01.10.2026 sur le Wochenbericht Kraftstoff, page rechargée à chaque largeur, données de démonstration masquées avant chaque cliché.

## Ce que les chiffres disent

| Mesure | Avant | Après | Largeur |
| --- | --- | --- | --- |
| Bouton « Senden » | 648 px | 84 px | 1440 |
| Rembourrage du bouton | 9 px 0 | 10 px 18 px | 1440 |
| Bord gauche du bouton | centré, 356 px de marge | 292 px, aligné sur le sélecteur de fichier | 1440 |
| Bouton « Senden » | 304 px | 303 px | 375 |

Les boutons voisins du même panneau, inchangés : Dateien wählen 151 px, Als Aufgabe übernehmen 152 px, Verknüpfen 71 px, Zurück zur Liste 110 px.

## Un seul changement, et sa raison

Dans le panneau des pièces jointes, le bouton d'envoi faisait 648 px pour un libellé qui en demande 48, treize fois et demie, et il était désactivé tant qu'aucun fichier n'est choisi. Le plus gros contrôle du panneau était celui qu'on ne peut pas presser, et ses voisins immédiats tenaient leur largeur naturelle : l'écart se voyait d'autant mieux qu'ils étaient côte à côte.

La cause est la même que dans le Kompass, et c'est la troisième fois qu'elle se présente. La classe `.btn-prim` porte `width:100%` parce qu'elle a été dessinée pour le bouton unique d'un formulaire ; partout où elle sert de bouton parmi d'autres, elle écrase ses voisins. La classe de la maison n'est pas touchée : quinze écrans s'en servent à bon droit, et la changer à la racine demanderait de relire ces quinze écrans un par un, ce qui est une décision et pas un geste d'atelier. Elle est bornée ici, comme dans la file.

## Ce que j'ai cassé en réparant, et qui est réparé

Rendu à sa largeur naturelle, le bouton s'est retrouvé centré et sans rembourrage horizontal : mesuré, `margin` de 356 px de chaque côté et `padding` de 9 px 0. Les deux défauts vivaient déjà là, invisibles tant que `width:100%` les écrasait. Un remède qui découvre une faute doit la fermer aussi, sinon il déplace le problème au lieu de le résoudre. La maison a déjà son idiome pour cela — `kfs-weiter`, `kf-beleg-send` — et je l'ai suivi : largeur libre, rembourrage rendu, bouton rangé à gauche sous le sélecteur de fichier auquel il répond. Vérifié : son bord gauche et celui du sélecteur tombent au même pixel, 292.

## Le téléphone ne change pas, et c'est mesuré

À 375 px, tous les boutons de cet écran font déjà toute la largeur et 44 px de haut : c'est la règle du pouce, et elle est juste. Le bouton d'envoi mesure 304 px avant et 303 après. Les deux clichés du téléphone sont donc presque identiques, exprès, et ils sont fournis quand même pour que la comparaison soit complète au lieu d'être promise.

## Le reste de l'écran a été mesuré et n'a rien donné

Aux deux largeurs, avant comme après : aucun défilement horizontal de la page, aucun conteneur dont le contenu déborde, aucun mot coupé en son milieu, aucune pastille fendue, aucune cible sous 44 px. On ne redessine pas ce qui n'a pas de faute.

Aucun `data-anker` déplacé ni renommé : ce lot ne touche aucun composant.
