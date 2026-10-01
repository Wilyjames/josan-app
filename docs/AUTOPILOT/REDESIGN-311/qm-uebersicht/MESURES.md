# QM-Übersicht — l'écran d'accueil du Qualitätsmanager

Écran : `src/modules/audit/components/QmUebersicht.jsx`, rangé par `src/modules/audit/qmLage.js`, habillé par le bloc `QM3-QMU` de `src/styles.js`, atteint par le menu QUALITÄT, vue `qmcockpit`. Mesuré au navigateur le 01.10.2026, page rechargée à chaque largeur, serveur de développement de cette fenêtre.

## Ce que Wilfrid a demandé

Le 01.10.2026 : « Il manque un module dans ce profil qui guide le Qualitatsmanager a avoir un übersicht general de tt ce qu il a a faire…il doit avoir en quelque sorte un Qm assistant ..qui le guide dans son analyse ».

L'écran ne calcule rien de neuf et ne relit aucune source. Il prend la file de décision, la même que celle du Kompass et du champ des décisions, et il la range dans les six espaces fonctionnels du paragraphe 8 du concept, dans l'ordre du concept. Le Kompass dit ce qui presse ; celui-ci dit où on en est.

## Ce qui a été mesuré, et ce que la mesure a corrigé

| Mesure | 1440 px | 375 px avant | 375 px après |
| --- | --- | --- | --- |
| Défilement horizontal de la page | aucun | aucun | aucun |
| Éléments sortis du cadre de l'écran | 0 | 28 | 0 |
| Colonnes des six espaces | 3 de 352 px | 1 | 1 |
| Hauteur minimale des boutons | 44 px | 44 px | 44 px |
| Bord droit du bouton le plus avancé | dans le cadre | 502 px pour un cadre fini à 365 | 357 px |

Le défaut de 375 px est le mien, et il vient d'une règle que j'ai laissée en place. La carte d'un fait porte `flex-wrap: wrap`, ce qui est juste tant qu'elle se lit en ligne ; en passant en colonne pour le téléphone, ce renvoi n'a pas descendu le contenu, il a ouvert une deuxième colonne à côté. Le nom du chantier et le bouton d'ouverture se posaient à 502 px dans une carte qui finit à 365. Ils étaient hors du cadre, hors d'atteinte du pouce, et sans même une barre de défilement pour le dire. En colonne, le renvoi se coupe maintenant, et la base d'un enfant ne commande plus sa hauteur.

## Deux phrases que l'écran disait et qui n'étaient pas vraies

La première a été vue au premier chargement. L'espace « Baustellenkontrollen » affichait zéro et la phrase « Gelesen: in diesem Raum steht nichts offen. » alors que sa seule règle, `kontrolle_offen`, n'avait pas été mesurée. L'écran déclarait une lecture qui n'avait pas eu lieu. Chaque espace connaît désormais celles de ses propres sources qui se sont tues, les montre dans sa pastille pointillée et les nomme sous lui. Un zéro et un inconnu ne se disent plus avec la même phrase.

La seconde est venue en écrivant le banc, et elle appelle une décision qui n'est pas la mienne. Pour le profil `qm`, la file retire toutes les règles de deux de ses six espaces. `kontrolle_offen` pour « Baustellenkontrollen », puis `ma_nicht_planbar`, `nachweis_laeuft_ab` et `pflicht_vor_einsatz` pour « Qualifikationen und Entwicklung », arrivent sur la vue `dokumente`, qui n'est pas dans la liste du Qualitätsmanager. Deux espaces du concept restaient donc vides quoi qu'il arrive, et l'écran les montrait comme des journées calmes. Il les nomme maintenant pour ce qu'ils sont, une absence de source visible pour ce profil.

## Ce qui reste à trancher, et c'est à Wilfrid

Trois vues manquent au Qualitätsmanager pour que ses six espaces portent ce que le concept leur donne.

| Vue | Ce qu'elle lui rendrait | Aufgabe du concept |
| --- | --- | --- |
| `dokumente` | les contrôles de chantier inachevés, et les trois règles de qualification, échéance et obligation avant mission | 2 et 3 |
| `berichte` | le rapport critique, qui est une entrée de son espace des audits | 6 |
| `unbest` | la Schicht non confirmée, qui manque à sa disponibilité opérationnelle | 2 |

Je n'ai ouvert aucune de ces trois vues. Donner un droit est une décision de conception, et elle est à Wilfrid. Le jour où elle sera prise, la mention d'absence tombera d'elle-même et le banc suivra sans retouche.

## Ce que ces mesures ne prouvent pas

Elles ne disent pas si l'écran guide vraiment un homme dans son analyse, ni si l'ordre des six espaces est celui dans lequel il travaille. Elles disent ce qui a été mesuré. Le jugement revient à Wilfrid.
