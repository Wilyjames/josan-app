# Smart + Wily dans la ville : le panneau, prêt à prendre (MAQUETTE, 25.12.2026)

C'est un dessin posé dans la vraie ville du banc (sha 97499a6fa85). Les données sont inventées et les boutons n'agissent pas encore. La ville n'a qu'un habit sombre : il n'y a pas de version claire.

- `smart-wily.css` : la feuille. Tout est sous `.sw`, avec les variables de la ville (`--p1`, `--mint`, `--gold` …).
- `html/<état>.html` : le HTML de chaque état. `smart-wily.mjs` le fabrique. `index.html` montre tous les états côte à côte.
- `panel.mjs` : la scène du banc qui pose le panneau et prend les images. Elle attend `sw/smart-wily.css` et `sw/smart-wily.mjs` à côté d'elle.
- `bilder/` : 1440 et 390.

## Où
Dans `#seite`, à la place de `#tafelR` (et de `#ruheSuche` au téléphone). `#griff` reste. Pas de balise `header`, `nav` ou `footer` : la ville leur donne déjà un style, qui déborderait ici.

## États
| État | Ce qu'on voit |
|---|---|
| offen | « Smart Noch N », trois cas. Le premier est ouvert avec le bouton vert, les deux suivants sur une ligne avec leur bouton |
| andere | « Andere Lösung » ouvre les autres chemins dans la même carte |
| getan | la preuve en une ligne (« geprüft » seulement après relecture), « Rückgängig », et le cas suivant passe devant |
| haus | un bâtiment touché : seulement ses cas, puis « Ganze Stadt, noch N » |
| leer | rien d'ouvert, seulement si tout est lu |
| ungelesen | la source qui manque, « Neu lesen », et « Es können mehr sein ». Jamais « Nichts offen » dans ce cas |
| motoren | les neuf moteurs en trois groupes, repliés par défaut |
| wily | la réponse sur place, au-dessus du champ ; les questions reviennent quand on la ferme |

## Téléphone
`data-blatt="halb"` : 400 px, la ville reste visible, le premier cas, son bouton et Wily tiennent sans défiler. `data-blatt="ganz"` : 640 px.
Le champ sert aussi à chercher (« Suchen oder Wily fragen »).

## À brancher, rien n'est à inventer
- Nombre, titres, solutions, effets et mots des boutons viennent du registre commun des solutions. Les mots du dessin sont des exemples.
- « Fälle », « Betrieb », « Woche » et « Neu » gardent leurs écrans d'aujourd'hui.
- L'état de chaque moteur vient de la bande du haut ; « läuft », « du bist dran » et « nicht gemessen » sont mes mots.
- Questions : « Wer arbeitet morgen? », « Wer ist heute im Einsatz? » et « Welche Tankbelege fehlen? » ont été posées à Wily dans l'app. Celles du Fuhrpark sont des exemples, à essayer.
