# C4-LOTS-VILLE : la page unique et la maison Lohn (24.12.)

| À prendre | Tête | Contient |
|---|---|---|
| Page : `c4/seite-1223` | `c5c1ebc40b7` | la page que COORD2 a déjà posée (d03e5a31cac), puis tout ce qui suit |
| App : `c4/seite-app-1223` | `737af3e7174` | la tête B (`c4/next-tout-1223` @ c7af9f9dafa), la page déjà rebâtie par S2 avec la source ci-dessus (`c4/seite-eins-1224` @ ba963bcfc7c), et `c4/zwilling-lohn-1223` @ c785c57b130 |

Prendre les deux ensemble : les deux boutons Lohn en ont besoin pour ouvrir le bon mois. Aucune migration à moi. Cette app contient la tête B : ses migrations et ses clés sont dans `TETE-B-1224.md`.

Deux conflits avec la tête B, tous deux dans l'écran Lohn (`LohnBereich.jsx`, `PruefassistentPanel.jsx`) : les deux corrections sont gardées, comme Z4 l'a fait dans `c4/zwilling-lohn-1224`. Son dernier commit 23e5743e235 (« un Ja dont la page se ferme ») n'est pas dedans : il va avec `c4/h98-paie-alles-1224`.

**Branches qui ne servent plus** : `seite-erst-1223`, `seite-klar-1224`, `seite-epreuves-s5-1224`, `lots-restes-seite-1223`, `leitwerk-schnell-seite-1223`, `s2-seite-eins-1223`, `s2-kalender-1223`, `s2-karte-1223`, `s2-tafeln-1223`, `s2-tankbeleg-1223`, `qm-ville-1223`, `k11-qm-schnell-1223`, `erstes-oeffnen-1223`, `lots-ville-1223`, `lots-ville-h97b-1223`, `ville-h98-1223`, `ville-und-app-1223`. Lignes comparées une par une : il ne manque que « Ausgesetzt », retiré exprès, et des formes d'avant. Attention : sans la tête B, l'app perdait la « première ouverture » (une lecture tombée fermait la ville).

## Ce qui est neuf

| Ce qu'on voit | Clé |
|---|---|
| **Maison Lohn** : les dix étapes du mois, leur état, ce qui bloque et qui est dran ; les personnes concernées, avec les montants que l'écran Lohn montre déjà ; « Durchspielen » ; un bouton vers l'endroit exact de l'écran ; un intérieur à quatre pièces. Première page du profil Lohn. | `zwilling:lohn_kette_1223` |
| **Wege** : la recommandation prend d'abord un chemin sans obstacle, puis les minutes gagnées, puis le rang ; elle dit l'obstacle. L'ordre et les lettres de la liste ne changent pas. | `zwilling:wege_folge_1223` |
| **Josan** répond aussitôt, puis complète de lui-même quand la lecture est finie. « Welche Schichten sind unbesetzt? » : le nombre, puis la liste. | aucune |
| Plus de « 0 von 0 » à l'ouverture. Après 40 secondes sans réponse : « nicht gelesen » et « Erneut lesen ». « Neu » dit depuis quand. | aucune |
| « vom Büro » à la place de « von das Büro ». | aucune |
| **Téléphone** (S2) : panneaux courts, une ligne par thème ; « Alles finden », « Im Einzelnen » et les bâtiments aussi. | aucune |
| **Noms** : la ville s'appelle « Digitaler Zwilling » (patch de COORD2). | aucune |
| **« Neuer Auftrag »** ouvre le projet (A1), nomme toujours le Fuhrpark, dit « 4 von 5 » quand la carte n'en montre que quatre, et sous « Mehr dazu » : qui voit le cas, et comment les autres l'apprennent aujourd'hui (`direkt/faelle/auftrag.js`). | `planspiel:neuer_auftrag_1223` |
| « Was kommt? » dit « Jetzt », plus « -1 Tage » (S2). Dans « Gelernt », une semaine à venir dit « kommt noch », plus « läuft ». | aucune |
| Retiré : « Wieder selbst machen lassen », avec la clé `zwilling:aussetzen_1222`. | |
| **QM** : deuxième lot, et la maison QM dans la ville. | clés QM déjà connues |

## Réponse à COORD2 : `zwilling:wege_folge_1223`

Oui, la page suit « sans obstacle d'abord ». L'app doit être celle ci-dessus : c'est elle qui dit à la page que la clé est allumée. Clé éteinte : même recommandation qu'avant. Épreuve : `test-59-folge`.

## La paie

- Ordre du Chef, 23.12., 22:43 (`CHEF-2243-LOHN-UND-ALLES.md`). La maison lit `lohn/kette1223` de Z4 et ne calcule aucun salaire elle-même.
- Un profil n'y voit que ce que l'écran Lohn lui montre déjà. Sans ce droit, rien n'arrive dans la page.
- Le mois de paie n'est jamais rangé avec la Fassung (`planspiel_fassung`). Sans Stundensatz, la page l'écrit et ne montre pas « 0,00 € ».
- Les personnes gesperrt pour leurs documents sont les mêmes que dans l'écran Lohn-Monat. Qui n'a ni Stundensatz ni documents en ordre voit les deux raisons (`lohn/kette1223/kette.js`, un test de plus).
- Le bouton ouvre l'écran sur le mois montré. Avant, la maison disait novembre et l'écran s'ouvrait sur décembre.
- **Garde changée** : `direkt/__tests__/rechte.test.js` interdisait à tout Teil de lire la paie. Elle a maintenant une seule exception, le Teil `lohn` et quatre fichiers nommés, à cause de cet ordre. Pour tous les autres, elle est entière.

## Pas fait

- Dans la maison Lohn, Josan dit encore « Zum Lohn beantwortet Josan hier keine Fragen ».
- Sur la carte, la chaîne du Lohn n'a pas de chemin dessiné.
- QM : comparaison avec la semaine d'avant (deuxième partie), « Wochenbericht erstellen », « Kontrolle jetzt machen ».
- Moins de 150 ms par clic : pas prouvé.

## Restes de C2-SPERRE-129

- 9.2 : fait, dans la page.
- I.15b et I.15c : le code est là ; COORD2 n'a qu'à allumer `concept:v2_lesejournal_1222` et `planspiel:konzept_auftrag_daten_1222`.
- L'exercice sur l'app d'essai a été fait par C2-UEBUNG.

## Preuves

Avec des données inventées, rien dans la vraie base.

| Quoi | Résultat |
|---|---|
| Page c5c1ebc40b7, série complète à 390 et 1440 | 190 épreuves vertes sur 190 |
| App 737af3e7174 construite, avec la page de S2 : huit essais (Lohn, QM, chiffres vers les écrans, gestes QM, barre, Josan, toute la page, Neuer Auftrag) | 430 constats verts sur 430 |
| Ordinateur, téléphone (360 ou 390), et 768 pour toute la page ; clair et sombre ; chefin, einsatzleiter et mitarbeiter | dans ces essais |
| Tests voisins (ville, Lohn, QM, état du jumeau) | 10 989 joués ; 12 rouges parce que la machine manquait de mémoire ; leurs 8 fichiers rejoués seuls : 136 sur 136 |

Pas vu : le staging, un vrai téléphone. L'historique du Lohn n'a été vu que vide : le monde inventé n'a pas d'événement de paie. La suite « Neue Baustelle aus dem Auftrag » est lue dans le code, pas cliquée ; le Fuhrpark n'y a pas encore d'étape.
