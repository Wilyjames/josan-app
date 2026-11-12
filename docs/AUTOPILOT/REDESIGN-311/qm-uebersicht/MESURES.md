# QM-Übersicht — l'écran d'accueil du Qualitätsmanager

Écran : `src/modules/audit/components/QmUebersicht.jsx`, rangé par `src/modules/audit/qmLage.js`, habillé par le bloc `QM3-QMU` de `src/styles.js`, atteint par le menu QUALITÄT, vue `qmcockpit`. Mesuré au navigateur le 01.10.2026, page rechargée à chaque largeur, serveur de développement de cette fenêtre.

## Ce que le propriétaire a demandé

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

## Les six faits qui n'arrivaient nulle part, et où ils arrivent maintenant

Pour le profil `qm`, la file retirait toutes les règles de deux de ses six espaces, parce qu'une règle n'est montrée qu'à qui peut atteindre l'écran où elle arrive. Quatre règles arrivaient sur `dokumente`, le rapport critique sur `berichte`, la Schicht non confirmée sur `unbest`, et il n'a aucune de ces trois vues.

Je ne lui ai ouvert aucune des trois. Ouvrir une vue donne tout l'écran, dont les pièces du personnel, alors que le besoin porte sur six faits. La clause 287 dit elle-même où est la réponse, en parlant des règles qui le nomment propriétaire : leur cible est prise dans sa liste de vues. Le fait garde donc son identifiant et change d'adresse pour lui seul.

| Fait | Son espace | Où il arrive pour le Qualitätsmanager |
| --- | --- | --- |
| Mitarbeiter nicht planbar | Qualifikationen und Entwicklung | `plan`, la vacation que le manque empêche |
| Nachweis läuft ab | Qualifikationen und Entwicklung | `plan` |
| Pflicht nicht gedeckt | Qualifikationen und Entwicklung | `plan` |
| Schicht nicht bestätigt | Einsatzbereitschaft | `plan` |
| Kontrolle zu vervollständigen | Baustellenkontrollen | `entscheidungen`, la file unique |
| Kritischer Bericht | Audits und Wirksamkeit | `entscheidungen` |

C'est le choix déjà fait pour le Teamleiter et l'Einsatzleitung sur la prévision d'une échéance, et il ne donne aucun pouvoir nouveau : il propose et il signale, il n'ordonne pas.

## Son écran d'atterrissage reste le Baustellen-Postfach

J'avais mis l'Übersicht comme écran d'entrée du profil. C'était passer par dessus une décision écrite. La clause 287 tranche en toutes lettres que l'atterrissage est `postfach`, et la clause 286 donne au concept force de loi. le propriétaire a demandé un module qui le guide, il n'a pas demandé à changer la porte par laquelle il entre. L'Übersicht est donc en tête de son groupe de menu, à un clic, et l'atterrissage est revenu où la clause le met.

## Ce que ces mesures ne prouvent pas

Elles ne disent pas si l'écran guide vraiment un homme dans son analyse, ni si l'ordre des six espaces est celui dans lequel il travaille. Elles disent ce qui a été mesuré. Le jugement revient à le propriétaire.
