# Wirtschaft — redessin de la clause 311

Écran : `src/modules/statistik/components/Wirtschaft.jsx`, né le 30.09.2026 et donc bien dans la portée de la clause. Habillé par le bloc `REDESIGN-311-WIS` de `src/styles.js`. Mesuré au navigateur le 01.10.2026, page rechargée à chaque largeur.

## Cet écran a été mesuré avant d'être touché, et il a bien tenu

Les dix fautes de l'étalon, aux deux largeurs, sur cent quatre-vingt-trois éléments : aucun défilement horizontal de la page, aucun conteneur dont le contenu déborde au bureau, aucune pastille fendue, aucun mot coupé en son milieu, aucune cible sous 44 px, aucun texte à la verticale, aucun double défilement imbriqué.

Le seul débordement relevé est celui du tableau des mois au téléphone, 361 px de contenu pour 303 de cadre. Il a sa sortie horizontale, `overflow-x:auto`, qui est le patron que la maison a décidé pour les tableaux et que son propre banc de charte vérifie. Ce n'est donc pas une faute. Pour mémoire, les quatre colonnes à leur largeur minimale valent 71, 118, 83 et 91 px, et le rembourrage des cellules fait 8 px de chaque côté : le réduire à zéro ne rendrait que 64 px sur les 60 manquants, au prix de cellules collées. Le remède de la faute numéro quatre de l'étalon ne s'applique pas ici, et c'est mesuré, pas supposé.

## Un seul changement

| Mesure | Avant | Après | Largeur |
| --- | --- | --- | --- |
| Boîte du verdict | 144 px, 7 lignes | 169 px | 375 |
| Mot du verdict | en ligne dans le paragraphe | sur sa ligne | 375 et 1440 |
| Boîte du verdict | — | 81 px | 1440 |

Au téléphone, la boîte du verdict faisait sept lignes et son mot de tête, « Defizit vermutet », était noyé en ligne dans le paragraphe qui le nuance. Le lecteur recevait sept lignes de prose avant de savoir ce qu'on lui dit. Le mot prend sa ligne ; le paragraphe reste dessous, entier.

Cela coûte 25 px de hauteur au téléphone. C'est le prix d'un verdict qui se lit d'un coup d'œil, et il est payé exprès.

## Ce que je n'ai pas fait, et pourquoi

La phrase « 936,00 € Kosten sind nur pauschal umgelegt, nicht direkt zugeordnet » est rendue deux fois sur le même écran — compte vérifié dans le texte de la page, pas estimé à l'œil : une fois comme manque dans la bande rouge, une fois à l'intérieur de la phrase du verdict. C'est bavard, et au téléphone cela coûte trois lignes.

Je ne l'ai pas coupée. Cette seconde occurrence fait partie de la garde que la clause 249 a posée, « la complétude avant le mot déficit » : le verdict ne dit « déficit » qu'en nommant ce qui manque pour en être sûr. Retirer un mot d'une garde est une décision, pas une retouche. La mesure est portée à Wilfrid ; la phrase reste.

Aucun `data-anker` déplacé ni renommé : ce lot ne touche aucun composant.
