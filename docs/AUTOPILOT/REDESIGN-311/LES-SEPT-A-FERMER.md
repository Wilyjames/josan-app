# Les sept cas confiés, lus avant d'être touchés

Fenêtre 3, le 02.10.2026. La fenêtre 1 me confie les sept cas du registre qui ont un objet. Voici ce que chacun demande, lu dans le code, **avant toute mesure et avant toute règle**. Les mesures viennent après la fin de sa chaîne.

La méthode est la même pour tous : mesurer le texte le plus long des six langues, poser `min-width:min(100%,Nch)`, régénérer le registre dans le même commit. La borne à 100 % n'est pas un détail : quand le texte est plus large que la rangée, elle fait passer la colonne à **sa propre ligne** au lieu de pousser la rangée hors de l'écran.

## ① `mainbar > mainbar-t` — JE NE TOUCHE PAS, ET JE DEMANDE L'ARBITRAGE

`src/legacy/App.jsx`, le titre de l'écran dans la barre haute.

Mon instrument l'accuse parce que la colonne pousse et porte un `min-width:0`. Mais **une autre fenêtre a déjà traité ce cas, et sa décision est écrite au-dessus de la ligne** : le titre porte `overflow-x:hidden`, `text-overflow:ellipsis` et `white-space:nowrap` au téléphone, le nom de l'écran était donc coupé sans moyen de le lire, et « la réparation est UN attribut », c'est-à-dire le `title` qui rend le nom entier accessible.

Poser un plancher ici reviendrait à défaire cette décision sans la discuter. Et il y a une tension à trancher, qui n'est pas la mienne :

· la clause 270 ③, citée par l'étalon en faute n°10, dit qu'un **nom de vue ne se coupe pas et ne reçoit pas d'ellipse** ;
· la décision écrite dans `App.jsx` dit que l'ellipse reste et que le `title` la rachète.

Les deux ne peuvent pas être vraies en même temps. Cela se tranche entre la fenêtre qui a écrit la décision, celle qui tient l'étalon et le propriétaire. Je laisse le cas dans le registre, nommé, et je n'y touche pas.

## ② `k2-strip > fns` — une phrase qui doit prendre sa ligne

`src/legacy/App.jsx`, la cellule du Wochenplan : « Keine Zusatz-Angaben — Kontakte, … ».

Phrase longue. Le remède est une règle de feuille, donc de mon côté. Avec `min(100%,Nch)` et un N à la mesure de la phrase, la borne à 100 % jouera presque toujours : la phrase prendra sa rangée au lieu d'être réduite à une colonne étroite. C'est le résultat voulu.

**À mesurer** : la phrase dans les six langues.

## ③ `k2-rech > k2-feld` — un champ et son étiquette

`src/legacy/App.jsx`, l'enveloppe d'un champ du Kasten, avec `data-l={tt("Projekt-Nr.")}`.

Famille CHAMP : le texte vit dans un attribut, et un champ ne passe pas à la ligne, il tronque. Règle de feuille.

**À mesurer** : « Projekt-Nr. » dans les six langues, plus le rembourrage.

## ④ `an-form-row > inp` — le troisième « Grund (Pflicht) »

`src/modules/anschlaege/components/SchwarzesBrett.jsx:373`.

C'est la même invite que les deux champs des Mitteilungen que j'ai fermés hier : **117,5 px de texte plus 26 px de rembourrage, soit 144 px, 13,4 ch**, mesuré à 375 px. Le texte n'a **aucune traduction** dans les deux dictionnaires : l'allemand s'affiche dans les six langues, donc ce chiffre vaut pour les six aujourd'hui. Le jour où la clé entre au dictionnaire, ce plancher sera à remesurer, et je l'ai déjà signalé à la fenêtre 1.

## ⑤ `wis-rang-z > wis-rang-t` — un libellé qui vient d'une table

`src/modules/statistik/Wirtschaft.jsx:369`, `{tt(b.label)}`.

Les libellés possibles vivent dans `src/modules/statistik/logic.js` et ce sont des phrases : « Pauschal auf alle Baustellen (nach Einsatztagen) » fait 48 caractères. Aucune n'est traduite.

Un plancher à 48 caractères dépasserait la largeur d'un téléphone. C'est précisément le cas où la borne à 100 % fait le travail : le libellé prend sa rangée et s'enveloppe, au lieu de s'écrire à la verticale dans une colonne étroite.

**À mesurer** : le plus long libellé de la table, pas seulement celui que la démonstration affiche.

## ⑥ et ⑦ `ze-zeit > inp` — DEUX CHAMPS D'HEURE, ET LE TEXTE N'EST PAS CELUI QU'ON CROIT

`src/modules/zeitbefund/components/Zeiterfassung.jsx`, deux `<input type="time">` côte à côte dans une rangée qui enveloppe.

Mon instrument les a rangés en CHAMP parce que leur seul texte littéral est un `aria-label` (« Ist von », « Ist bis »). **Mais ce n'est pas ce que l'œil voit.** Un `input[type=time]` affiche un contrôle natif : des chiffres, des séparateurs, et selon le navigateur une flèche de réglage. L'étiquette accessible, elle, ne s'affiche jamais.

Le plancher doit donc tenir le **contrôle natif**, pas le libellé. C'est la seule mesure de la série qui ne se lit pas dans le dictionnaire : elle se prend à l'écran, sur un `input[type=time]` réel, et elle dépend du moteur. Je la prendrai telle quelle, et je dirai sur quel moteur.

## Ce que ce document ne fait pas

Il ne pose aucune règle et ne fixe aucun chiffre. Il dit, pour chacun des sept, ce qu'il faut mesurer et pourquoi, et il isole celui que je refuse de traiter seul.
