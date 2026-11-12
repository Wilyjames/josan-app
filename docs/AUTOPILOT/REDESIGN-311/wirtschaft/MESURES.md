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

## La phrase qui se disait deux fois (Wortlaut 318)

La phrase « 936,00 € Kosten sind nur pauschal umgelegt, nicht direkt zugeordnet » était rendue deux fois sur le même écran — compte vérifié dans le texte de la page, pas estimé à l'œil : une fois comme manque dans la bande rouge, une fois à l'intérieur de la phrase du verdict. Au téléphone cela coûtait trois lignes sur les sept de la boîte.

Je ne l'avais pas coupée de moi-même, parce que cette seconde occurrence appartenait à la garde de la clause 249, « la complétude avant le mot déficit », et que retirer un mot d'une garde est une décision. La mesure a été portée à le propriétaire, qui a répondu « corrige » (Wortlaut 318).

C'est fait. La phrase vit maintenant dans la bande des manques, une seule fois, et le verdict y renvoie sans la réciter ni répéter son montant. La garde n'a pas bougé d'un mot : le verrou reste fermé, le mot reste « vermutet », et la condition de sa levée est toujours écrite.

| Mesure | Avant | Après | Largeur |
| --- | --- | --- | --- |
| Boîte du verdict | 169 px | 127 px | 375 |
| Boîte du verdict | 81 px | 61 px | 1440 |
| La phrase de la lacune, dans le texte de la page | 2 fois | 1 fois | les deux |

Une précision pour qui relira ces chiffres. Le montant de la lacune, lui, apparaît six fois sur l'écran de démonstration, et les cinq autres fois disent autre chose : une ligne de coût, la comparaison au médian, la part de la répartition. Bannir un nombre n'était pas l'ordre ; ne pas réciter deux fois la même phrase l'était. Le banc compte donc la phrase, pas le montant.

Aucun `data-anker` déplacé ni renommé. Le premier lot ne touchait aucun composant ; la correction de la clause 318 touche une phrase de `modules/statistik/wirtschaft.js`, et aucune ancre.

Les captures « après » de ce dossier ont été refaites après cette correction : les premières montraient le verdict d'avant, et une capture qui ne dit plus vrai ne prouve rien.
