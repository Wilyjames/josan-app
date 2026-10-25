# QM-Freigabe — le panneau mesuré, et rien changé

Panneau : `src/modules/projekte/components/KontrolleVorbereiten.jsx`, bloc `.kvb-*` de `src/styles.js`, atteint depuis le Baustellen-Postfach par « Kontrolle vorbereiten », profil Qualitätsmanagement. Mesuré au navigateur le 01.10.2026, page rechargée à chaque largeur, données de démonstration masquées avant chaque cliché.

La fenêtre 4 m'a confirmé que ce bloc est à moi et m'a remis ses propres mesures du jour, pour que je ne les redécouvre pas : le sous-titre fait 254 px sur une ligne à 1280 et à 768 px, 282 px sur deux lignes à 375 ; la garde du motif tient à l'écran, champ vide comme trois espaces ; le Verlauf rend ses deux actes en affichage lisible.

## Rien à redessiner, et voici les chiffres qui le disent

Les dix fautes de l'étalon, aux deux largeurs : aucun défilement horizontal de la page, aucun conteneur dont le contenu déborde, aucune pastille fendue, aucun mot coupé en son milieu, aucune cible sous 44 px, aucun texte à la verticale, aucun double défilement imbriqué.

Le panneau fait 960 px de large et 709 de haut au bureau, 359 sur 1 389 au téléphone. Ses seize ancres sont en place. Les boutons tiennent leur largeur naturelle au pixel près : la libération de modèle 242 px pour 242 de contenu, les deux choix d'étendue 92 et 207, les cinq jours entre 94 et 99.

C'est le premier écran de ma file qui ne porte pas le défaut de `.btn-prim` : sa libération est un `btn-ghost`, donc rien ne s'étire.

## Deux observations portées, pas tranchées

**Le panneau n'a aucun geste principal.** Son acte — libérer le modèle — est rendu en creux, comme les choix d'étendue et les jours. L'étalon demande un bouton principal par panneau et des secondaires en creux ; ici il n'y a que des secondaires. Je ne l'ai pas changé : la fenêtre 4 a travaillé ce panneau aujourd'hui même et ce choix est peut-être le sien, délibérément. Donner le poids principal à une libération est une décision de conception, pas une retouche.

**Le choix d'étendue porte l'or de l'action principale.** Mesuré : `.chip-pick.on` peint `linear-gradient(135deg, rgb(212,188,133), rgb(176,137,60))`, c'est-à-dire les deux mêmes ors que `.btn-prim`, sur 334 px de large au téléphone. Ailleurs dans la maison, un choix actif se marque autrement et plus doucement — le filtre allumé de l'Entscheidungsfeld prend un fond pâle et une bordure, pas le dégradé de l'action. Deux idiomes de sélection coexistent donc, et le plus fort sert au plus petit enjeu : une bascule d'étendue crie plus que la libération d'un modèle, qui est l'acte du panneau.

Ces deux points vont ensemble : si l'or revenait à la libération et le fond pâle au choix d'étendue, le panneau dirait enfin lequel est le geste. C'est une proposition, elle attend un oui.
