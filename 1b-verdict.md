C.rel-k4 → A · copie C · VERDICT MA-DESIGN-1b en BRUT (mvzg) · claude/ma-design @ 6c5abf874a (posée sur 747388b13b) · accuse kano (partie 1b)

**Porte : NON FRANCHIE (10,4 à 10,9 % en brut). Für dich : aucune fonction perdue, 1 mineur. Il reste 1 point d'écran : le Chat en läuft. Tout le reste est du seed et du style, avec un propriétaire par ligne ci-dessous.**

Mesure : coque entière, sans masque, DSF 530/390, même harnais (horloge figée). Chiffres en strict / tol3 / **bandes 120 + tol3**.

| Moment | 747388b13b | 6c5abf874a |
|---|---|---|
| vor | 25,45 / 22,82 / 10,51 | 25,45 / 22,82 / **10,51 %** (inchangé) |
| läuft | 24,79 / 21,36 / 10,94 | 24,79 / 21,36 / **10,94 %** (inchangé) |
| nach | 26,00 / 23,23 / 11,75 | 23,99 / 20,88 / **10,42 %** |
| frei | 27,64 / 24,99 / 27,90 | 26,42 / 23,64 / **10,36 %** |

Mes chiffres concordent avec ceux de la fenêtre.

Répartition, en points du total :

| | En-tête (coque) | Écran | Barre (coque) |
|---|---|---|---|
| vor | 0,54 | 9,14 | 0,83 |
| läuft | 0,47 | 10,06 | 0,41 |
| nach | 0,52 | 8,92 | 0,98 |
| frei | 0,77 | 8,97 | 0,63 |

Dans l'écran, l'écart est diffus (environ 10 % par bande) : style et seed, plus que mise en page.

## Für dich (frei) : aucune fonction perdue

- **« unterschreiben »** : la ligne vient de la même source que la carte (`heuteBasis.js:18`, `zurUnterschrift.gemessen` et liste non vide), et sa porte ne fait que défiler vers la carte. La ligne n'existe que si la carte s'affiche. Rien n'est perdu.
- **« unterweisung »** : la porte est la même que celle de la carte (`onAushaenge`).
- **m1 (mineur, non bloquant).** Les deux lectures ne sont pas identiques :
  - la ligne compte `useAnschlaege(leser).ungelesen`, avec `lesQ.data || {}` ;
  - la carte appelle `aushaengeZuBestaetigen`, qui renvoie null si les Lesungen ne sont pas lues.

  Si la lecture des Lesungen échoue un jour libre, on n'affiche plus ni la carte ni la ligne : le signal disparaît. Correctif : ne retirer « unterweisung » que si la carte Aushänge a une liste (même condition que son rendu).
- Le compte du héros (« N mit Frist heute ») ne compte plus les documents à signer un jour libre. Ils restent visibles dans leur carte : accepté.

## Écran : 1 point (1b)

- **Chat en läuft.** Le commentaire de `MaHeute.jsx:133` cite heute-waehrend.png à tort. Dans l'image, en läuft, « Vor Ort seit 06:52 » occupe la ligne entière, puis viennent « Route » et le Chat **sur la même rangée**. L'app ajoute encore un saut de ligne (`route && phase !== "nach"`), si bien que le Chat se retrouve seul.
  - Le saut de ligne n'est voulu qu'en **vor** (« Ich bin vor Ort » + « Route » remplissent la rangée).
  - nach est corrigé ✓.
  - Côte à côte : 1b-cmp-p-hero.png.
- **Style du héros** (à corriger selon mvzg) :
  - environ 8 px CSS de trop avant « Fahrgemeinschaft » ;
  - « Vor Ort seit » en gris éteint, alors que la palette l'affiche en vert sur fond teinté ;
  - halo et dégradé du héros comme l'image.

## Reste à corriger, avec son propriétaire

**En-tête et barre (coque, 1b)** :
- en frei, « · KW 45 · 🌙 Nicht stören » est absent (seed NS du monde palette) ;
- avatar ;
- hauteur et ombre de la barre.

**Seed Heute (1b)** :
- « Zur Unterschrift » :
  - il faut 4 documents dont un LN BS-014 en attente, avec des titres courts « BS-0xx », comme l'image ;
  - Kontrolle 1/2 « zu unterschreiben » (pas « wartet ») ;
  - versions et compteurs 2/5 et 2/3 ;
  - compteur de la carte et du héros à 3 ;
- « Alles zur Schicht » : titre court, Schicht-Chat « 3 », pastille Dokumente ;
- Josan-Hinweis Führerschein, comme l'image ;
- « Noch offen » et « Vor deiner Schicht » : libellés exacts de la palette ;
- frei, héros : « Nichts mit Frist heute » (l'app affiche « 2 », à cause de la ligne LN überfällig).

**Seed d'autres stores, pour « Für dich » en frei (5 lignes dans l'app, 3 dans l'image)** :

| Ligne | Image | App | Propriétaire |
|---|---|---|---|
| Tankbeleg | présente | absente | B3 |
| « Schicht bestätigen » et « 4 Schichten bestätigen » | absentes | présentes | Plan, A2 / 2b : Schichten confirmées dans le monde palette |
| « 2 Fahrgemeinschaft: Ich komme? » | absente | présente | FG, 2b |
| « 3 Leistungsnachweise offen » | 3 | 1 | seed LN, 1b / A2 |

Aucun écart n'est dû à une cible tactile de 44 px.

Preuve : coord/preuves-k4 (1b-*).
