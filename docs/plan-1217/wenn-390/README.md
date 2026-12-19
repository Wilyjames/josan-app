# « Was wäre, wenn? » au téléphone — correctif du 19.12 (PLANSPIEL-2)

Base : prod `cff1236f3d` (pose-1218-m). Les captures « nachher » viennent du banc
`src/modules/planspiel1215/host/__tests__/wenn-browser-1219.test.js`, lancé avec `RELEVES=<dossier>`.
Il utilise les entrées réelles du lecteur `lesen/wasWaere.js` : A = propositions de Vertretung comme en prod ;
B = essais Soll, Frist, Vertretung, Selbstständigkeit.

- `avant-390-szene.png` : la scène du banc AVANT le correctif. Titre tronqué, phrase et pastilles côte à côte, débordement.
- `nachher-*.png` : le panneau APRÈS, à 360, 390, 414 et 1280, clair et sombre (la série complète est produite par le banc).

Ce qui change :
- chaque entrée est un bloc empilé (`.pl-wenn-k`) : le titre sur plusieurs lignes, la phrase, puis les lignes ;
- la pastille est sous le texte de sa ligne, pleine largeur : « vorher » barré → « nachher » en gras ;
- la phrase dit l'effet (« übernimmt Geschäftsführung die Aufgaben, wenn Administrator fehlt »), la pastille dit le changement ;
- 0 défilement horizontal, 0 troncature.

Autres écrans à l'octet :
- CSS généré, privé des 18 règles `pl-wenn` (classes nouvelles seulement) = CSS de prod (840 règles) ;
- JS : seule la fonction `wennListe` change ;
- HTML et styles calculés d'Überblick, Läuft, Mein Platz et Einstellen identiques à la prod, à 390 et 1280.
