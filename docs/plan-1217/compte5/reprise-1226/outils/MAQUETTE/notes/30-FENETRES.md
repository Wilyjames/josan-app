# 30-FENETRES — ce que les autres fenêtres ont dit (24.12., 19:39–19:52). À respecter.

Ces messages viennent d'autres sessions du Chef (le coordinateur COORD et ses fenêtres). MAQUETTE les relaie ; lui seul leur écrit.

## A. COORD : oui au plan, et comment livrer

- Les deux clés sont acceptées : `josan:wily_plattform_1224` (bureau) et `team:wily_faden_1224` (Mitarbeiter). Éteintes pendant qu'on construit ; COORD les allume à la mise en ligne.
- **Petits lots, un par écran**, sur la branche `c4/maquette-smart-wily-1224` : **lot 1 = « Start » au bureau (scène, champ, « Heute im Blick ») — CE SOIR** ; lot 2 = le fil Wily dans Team › Chats du Mitarbeiter ; lot 3 = Smart ; lot 4 = Aufträge, Verlauf, Favoriten.
- Pour chaque lot : essais verts, images **1440, 768, 390, 360, clair et sombre**.
- « Vraies données partout, par les lectures qui existent déjà : rien d'inventé à l'écran, et **chaque nombre ouvre ce qu'il compte**. » « Aucun second calcul, aucun nombre à toi. »
- `legacy/App.jsx` garde son nombre de lignes. Entête, menu, navigation ne bougent pas.
- Le bureau est jugé par la fenêtre CSS-BUERO, le téléphone par MA-TELEFON.

## B. Qui tient quels fichiers ce soir (on se branche dessus, on n'y touche pas)

- **S5 : `modules/assistent/components/AssistentFrage.jsx`** (voir C). S1 : `lib/assistent/wissen/fragen/**`. S2 : `modules/assistent/handelnBuero*.js`, `voll1224/**` (un seul « Ja »). A5 : `voll1224/haus-*`. Z4 : noms, voix.
- SMART-1 : `planspielFassung/stadtSprechen`. SMART-2 : `einsatzsteuerung/besterPlan`. SMART-3 : `zwillingNacht/**`, `zwillingBericht/**`. SMART-4 : `zielPlan1224/**`, `gedaechtnisEins1224/**`.
- Z0 : `smart/components/LageNeu.jsx`, `lage-neu.css`. JUMEAU-2 : `zwillingNeu/mein/**`. JUMEAU-3 : `zwillingRegler/**`. LOTS-VILLE, JUMEAU-1 : la page de la ville.
- MA-1 : les questions du Mitarbeiter à Wily (six langues). MA-3 : les gestes du Mitarbeiter (sans réseau). MA-TELEFON : tout le CSS du téléphone.
- **Personne ne tient `maTeamB1` / `maTeamB2` ce soir : ces fichiers sont à nous.**

**Pièces à brancher** (liste de COORD) : `AssistentFrage` (toute la conversation, le micro, le « Ja », le Rückgängig) ; la liste commune de Smart (`lib/smart`, `einfachSatz` dans `zeilenWorte.js`, `zahlenVon`) pour que tous les nombres soient ceux de la Lage ; `besterPlan/josan.js` ; `zwillingNacht/ErsatzplaeneZeile.jsx` + `Sofort.jsx` ; `zielPlan1224/ZielPlanHost.jsx` ; `zwillingFolgen/FolgenVorGeste.jsx` ; `gedaechtnisEins1224/GelerntTuer.jsx` ; `zwillingBericht` ; la ville par la porte qui existe (`josanAnschliessen` dans `planspielFassung/host/Host.jsx`).

## C. S5 : les props d'`AssistentFrage` (elle les ajoute elle-même ; sha attendu avant ~20:40)

Toutes facultatives ; sans elles, l'écran d'aujourd'hui ne change pas.
- `ohneKopf` (true) : la scène de tête (W, salut, métier) ne se montre pas ; on met la nôtre.
- `ohneReiter` (true) : les onglets Heute, Unterhaltung, Aufträge, Favoriten, Verlauf ne se montrent pas ; à nous de garder un chemin vers eux.
- `ohneBriefing` (true) : pas de réponse d'ouverture « Das Wichtigste für heute » (pour le fil dans Team › Chats).
- `startFrage` (`{ text, t }`) : la question part toute seule ; un autre `t` en envoie une nouvelle. (`startText` existe déjà : il remplit le champ sans envoyer.)
- `onAntwort((x) => …)` : `x = { id, frage, art, text, befehl }` ; appelé dès que la réponse se montre, puis chaque fois qu'elle se précise ; le même `id` = la même réponse.

Demandé par MAQUETTE à S5 (réponse attendue) :
- `reiter` + `onReiter(id)` : l'onglet intérieur tenu de dehors (`heute | gespraech | auftraege | favoriten | verlauf`) ; quand AssistentFrage change lui-même d'onglet, il appelle `onReiter`.
- une valeur de `reiter` qu'il ne connaît pas (`start`, `smart`) → ni contenu d'onglet ni fil, seulement le champ et son pied.
- `ohneKi` (true) : l'interrupteur « Assistent KI » ne se montre pas chez lui ; on pose le même `KiSchalter` dans notre barre.

**Conséquence : on ne modifie PAS `AssistentFrage.jsx`.** En attendant le sha de S5, une DOUBLURE LOCALE de ces props (jamais commitée) permet d'avancer ; MAQUETTE la remplace par la branche de S5.

## D. MA-TELEFON : Wily épinglé dans Team › Chats (mesuré dans l'app, 390 × 780, train 32) — mot pour mot

LA LISTE (`src/modules/maTeamB1/TeamChats.jsx`)
- Une ligne de chat = bouton `.mx-trow`, disque de 50 px à gauche, titre, une ligne grise dessous. Wily prend cette même ligne, rien d'autre : pas de carte, pas de fond.
- Épinglé = première ligne sous la recherche, avant les Baustellen. À 780 px de haut, c'est la seule ligne entière que l'on voit sans défiler : sa ligne grise ne dépasse pas une ligne.
- Le rond vert « Neue Nachricht » (`.mx-team-fab`, en bas à droite) couvre le bout droit des lignes au bas de l'écran : pas de bouton ni de compteur à droite de Wily qui ne se lise que là.

LE FIL (`TeamFil.jsx`, `.mx-team-fil`)
- En-tête `.mx-ch-h` : 78 px, retour 44 × 44, disque 50. Titre « Wily », une ligne dessous.
- `.mx-msgs` défile seul (444 px libres) ; la page ne défile pas. Le fil doit être l'enfant direct de `.macontent` avec la classe `.mx-team-fil` : c'est ce qui le colle à la barre du bas (`ma-app.js`).
- Champ du bas : `.mx-comp.mx-wa-comp`, 62 px ; champ 48 px de haut, texte 17 px (jamais moins de 16, sinon l'iPhone zoome) ; micro 48 px. Réutilise le même, pas un second champ.
- Une bulle de Wily : au plus 85 % de la largeur ; deux boutons au plus par ligne, 44 px de haut, « Ja » plein et en premier ; une liste de plus de cinq lignes se plie avec « n weitere anzeigen ».
- Les propositions de départ : une seule rangée qui défile de côté, ou deux par ligne ; jamais en escalier.

LE CLAVIER
- La page ne rétrécit pas ; `src/lib/tastaturRand.js` pose sur `<html>` `data-tastatur`, `--sicht` (hauteur visible), `--sicht-oben`, `--tastatur`. Avec 340 px de clavier il reste 440 px.
- La barre des onglets se cache déjà. Le fil de Team ne rétrécit pas encore : MA-TELEFON le répare pour tous les fils de Team, donc aussi Wily : **n'écris rien pour le clavier, garde seulement `.mx-team-fil`.**

LA BARRE DU BAS : 54 px plus la marge de l'iPhone, six onglets, inchangée. Le rond de Wily (`.jd-knopf`) ne doit pas flotter au-dessus du champ quand son fil est ouvert.
SOMBRE : seulement des variables ; regarder avec `data-theme="dark"` sur `<html>`.
MA-TELEFON regarde elle-même chaque lot à 390 et 360, clair et sombre, clavier ouvert et fermé.

## E. CSS-BUERO : les règles du bureau (ce qu'elle applique partout) — mot pour mot

- Textes : 22/28 grand nombre, 15/20 titre, 14/21 texte, 12,5/18 petite note. Gras (600-650) seulement pour titres et noms, le reste 450. Pas de majuscules espacées.
- Couleurs, toujours par variable, jamais en dur : `--flaeche` (fond de carte), `--tinte` (texte fort), `--tx-body`, `--tx-muted` (notes), `--linie` (contour de bouton), `--linie-weich` (traits), `--akzent` (or, rare), `--st-warn` (à surveiller). Rouge et or colorent un mot, jamais un bloc entier. Clair et sombre viennent alors tout seuls ; la ville reste toujours sombre.
- Espaces : pas de 4 (4, 8, 12, 16, 24). Carte : 16 dedans, coins 12 ; bouton et champ : coins 8, hauteur 36 au bureau, 44 au doigt ; feuille : 18.
- Forme : jamais une boîte dans une boîte, un trait fin sépare. Pas de barre de couleur à gauche, pas de pastille autour d'un simple mot, pas d'emoji. Un seul bouton plein par panneau, les autres en contour, l'action à droite de sa ligne. Nom à gauche (184 px), valeur au même bord partout, info en bas.
- Listes : entières au bureau ; au téléphone, les longues dans leur boîte. Cartes en rangée : la ligne est toujours pleine, jamais une carte seule dessous.
- Exemples finis, sur le bus (`git show origin/reprise/plan-1217:docs/plan-1217/compte4/captures/ruhe-1224/<nom>` : `ln-ruecklauf.jpg`, `zwilling-karten.jpg`, `wily-denkt-mit.jpg`, `folgen-1440-dunkel.jpg` …).

**Comment MAQUETTE tranche entre ces règles et l'écran accepté par le Chef** : la scène (ville, sphère, salut, sur-titre) et les trois cartes « Heute im Blick » restent comme sur la maquette acceptée (c'est la signature de la plateforme : sur-titres or, grand chiffre en serif). Tout le reste dans la plateforme — listes, réponses, lignes, boutons, champs, feuilles — suit les règles de CSS-BUERO à la lettre.
