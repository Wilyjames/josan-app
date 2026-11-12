---
name: text-an-fester-stelle-ohne-mass
description: "24.09.2026, n°452 : un texte posé à une FRACTION fixe de la largeur, sans jamais être mesuré, finit par entrer dans la colonne voisine. L'en-tête du Stundenzettel PDF ; et comment lire un PDF sans pdftoppm."
metadata:
  node_type: memory
  type: feedback
  originSessionId: d1678267-1496-49d3-9ff0-e83c928c7f91
  modified: 2026-09-24T10:24:55.396Z
---

le propriétaire ouvre un Stundenzettel PDF sorti de l'application et voit une bouillie
de lettres en haut de page. Mesuré sur son fichier : le titre part à x=155,3 et
fait 198,5 pt, la case « Monat: » commence à x=325. Vingt-neuf points de
chevauchement. L'en-tête pose ses quatre textes à des fractions fixes de la
largeur utile (0 · 0,24 · 0,55 · droite) et n'a jamais mesuré ce qu'il écrit.
Le titre de base tenait ; c'est le suffixe « · Baustelle » (ou « · Büro »),
ajouté pour séparer les deux paies, qui débordait — et les cinq langues n'ont
pas la même longueur. Corrigé par 9 puis 8,5 pt sur une ligne, sinon coupe au
« · » et la marque descend sur la deuxième ligne du titre (ece0b2f1, banc n°452).

**Why:** une position fixe est une PROMESSE sur la largeur du texte. Tant que
personne ne mesure, la promesse tient par chance, et le premier mot ajouté (une
marque, une traduction plus longue, un nom composé) la casse en silence : rien
ne lève, rien ne rougit, le document sort simplement illisible.

**How to apply:** quand un texte se pose à une coordonnée fixe et qu'un VOISIN
occupe la suivante, mesurer avant d'écrire (`doc.getTextWidth` pour jsPDF) et
décider : réduire le corps dans une plage LISIBLE (jamais plus petit que ses
voisins, sinon cela se lit comme un défaut d'impression), ou passer à deux
lignes, jamais tronquer ce qui distingue le document. Et le banc doit MESURER,
pas supposer : instancier jsPDF avec la même police et le même corps.

**Lire un PDF ici :** `pdftoppm` n'est pas installé, donc pas de rendu d'image.
Mais `pdfjs-dist` est dans node_modules : un petit script lancé DEPUIS le dépôt
(sinon l'import ne résout pas) rend chaque morceau de texte avec son x, son y
et sa largeur — c'est ce qui a donné le chiffre exact du chevauchement. Voir
[[un-format-qui-ne-colle-pas-se-lit-comme-une-absence]] et
[[un-rembourrage-qui-sajoute-a-la-hauteur]], même famille : la mise en page
ment quand on ne la mesure pas.

**24.09 au soir — LA PREUVE SUR LE DOCUMENT, pas sur le code.** Le correctif a
eu une SUITE : en tenant dans sa colonne, le titre passe à deux lignes, et la
deuxième, posée à y=44, mordait de 0,46 point sur les hampes de
« Mitarbeiter: Yves Fabrice Ngassom Tchoukouassi », le nom le plus large des 86
du registre. Remontée à y=41, corps de la marque à partir de 8,5 pt (e9974d17,
banc n°452 ⑤). Mesuré ensuite sur un VRAI document produit par le code que la
production sert : titre 155,3 … 298,0, case « Monat: » à 325 (27 pt de marge,
contre 28,8 pt DANS la case avant), marque 155,3 … 193,1 à la ligne 41, nom à
la ligne 50 ; 1,14 pt d'air au-dessus de la marque, 2,54 pt en dessous, aucun
contact.

**COMMENT PRODUIRE CE DOCUMENT SANS RIEN TOUCHER, et pourquoi node ne suffit
pas.** Télécharger le morceau servi et l'exécuter dans node ÉCHOUE : son graphe
remonte au fichier d'entrée de l'app, qui touche `document` dès sa deuxième
ligne. Il faut donc un navigateur, mais PAS l'application : un Chrome sans
tête, profil jetable, aucune session, on charge la page puis on fait
`import("/assets/nachweisPdf-<hash>.js")` et on appelle `nachweisPdfErzeugen`
avec un objet fabriqué par le moteur du dépôt (`nachweisMonat`, recette du banc
nachweisVorlage.test.js). `Page.setDownloadBehavior` via CDP récupère le PDF.
Aucune trace au Verlauf, aucune cloche : on ne CLIQUE pas le bouton de l'app,
qui lui appelle `lohnRepository.nachweisErzeugt` et prévient le salarié.
Voir [[banc-nest-pas-navigateur]] et [[tout-en-fonction-de-la-ram]].
