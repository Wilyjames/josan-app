PRÊT · socle 5 · c4/zwilling-neu-socle-1223 @ 5671be67b37 · retours de S5, Z1 et Z2 · clé éteinte

**Changé** : les « Später » se lisent là où le Kompass les garde (par compte si `smart.auftragsbuch_server` est allumé) et la liste se refait quand ils arrivent ; dix événements du serveur ont leurs mots (« Schicht ohne Besetzung », panne, Sperrpause…), et une Schicht vide passe devant une signature à heure égale ; « Bis » et « pourquoi toi » sur deux lignes ; `onClick` écrit sur le bouton (garde audit-gesten vert).
**Tests** : kern 53/53 en UTC et en Europe/Berlin. Pas refait depuis : la mesure et les images dans l'app construite.
**Reste possible** : une même Schicht vide peut donner deux lignes, l'événement du serveur et le cas calculé ; la référence du serveur est brouillée et ne dit pas laquelle.

---

PRÊT · socle 4 · c4/zwilling-neu-socle-1223 @ 3efb0a2df91 · FAELLE et DRAN hors du Planspiel · clé éteinte

**Pour un écran** : `const liste = useListe(profil, { personId, dazu })` (`kern/useListe.js`). `dazu` doit rester le même objet d'un rendu à l'autre. Nouveau dans la liste : `stand` (« Stand 08:52 »), `hinweis` (« Heute vertritt dich … »), `andere` (« Eilig bei anderen », direction seulement), `einheit` d'un groupe (« offene Punkte »), `meins`.
**Pour Z5, deux fonctions attendues** (absentes : 404, l'écran attend simplement le calcul) :
- `zwilling_neu_berechnet_lesen()` → `{ inhalt: { FAELLE, DRAN }, gelesen: timestamptz }` ou null ; seulement la ligne du compte connecté, sous ses droits d'aujourd'hui (comme planspiel_fassung_platz) ;
- `zwilling_neu_berechnet_ablegen(p_gelesen timestamptz, p_inhalt jsonb)` ; au plus un envoi toutes les 5 minutes par écran ouvert. L'app ne montre rien de plus vieux que 24 heures.

**Mesuré dans l'app montée** (banc PGlite, monde inventé, clés h96 de la prod, 360 × 780, processeur ×4, sans rien de gardé) : direction 8 à 9 s et environ 90 demandes, Einsatzleitung environ 6 s et 60 à 65, Fuhrpark 4,5 s et 54. La file de la Lage n'attend pas ce calcul.
**PAS TENU : « aucun blocage de plus de 200 ms »**. 3 à 6 blocages par calcul, le plus long 691 ms ; 0 dans les 5 s d'avant. Les deux gros viennent du moteur, dans `eingang` (570 à 775 ms) et `faelle_a` (320 à 625 ms), que je n'ai pas changés. Remède proposé : ces deux calculs dans le Worker du Planspiel, ou le moteur par tranches.
**PAS TENU : « une lecture par écran »** pour ce calcul d'arrière-plan.

**Correction** : au premier envoi (e8165aba67e), cette fiche disait « vert » alors que le banc de useListe ne démarrait pas. Corrigé ici, prendre ce sha et pas l'autre.
**Vu dans l'app construite** (3efb0a2df91, vrai `useListe` et vraies cartes montés dans un cadre d'essai, même banc) : liste visible en 0,03 à 0,12 s ; calcul fini après 8,9 s et 87 demandes (direction), 6,5 s et 60 (Einsatzleitung), 4,9 s et 54 (Fuhrpark) ; plus long blocage 665 ms ; rien ne déborde à 360. La direction voit « Eilig bei anderen ». Les 404 des deux fonctions de Z5 ne gênent pas l'écran.
**Tests** : kern 50/50 en UTC et en Europe/Berlin, dont useListe dans Chromium ; planspielFassung 910/910 et style du dépôt 137/137, joués avant ce sha. Suite complète : en cours. Pas vu : un vrai écran Zwilling branché dessus, le direct entre deux appareils, le rangement de Z5, de vraies données.
**Correction chez un voisin** : `direkt/teile/faelle_b.js`, une sorte illisible disait « T » ou « E » dans l'app construite. À reprendre par COORD2 : le défaut est dans le code de h96.

---
Lots d'avant :

PRÊT · socle 3 · c4/zwilling-neu-socle-1223 @ ad7ab93f362 · « Später » (teile.SPAETER, vertagt), ziel.text, échéance courte · kern 34/34 en UTC et Europe/Berlin ; suite complète et app montée non jouées

PRÊT · socle 1 et 2 · c4/zwilling-neu-socle-1223 @ 4c7e87b72e8 · base c8df5beecde · clé `zwilling:nach_planspiel_1223` éteinte, encore lue par aucun écran

**Dedans** (`src/modules/zwillingNeu/kern/`) : `schalter.js`, `liste.js` (wasLiegtBei), `teile.js` (listeAusApp : la liste depuis ce que l'app tient déjà, aucune lecture de plus), `worte.js` (une phrase, une conséquence et un bouton par sujet), `listeMitarbeiter.js`, `stil.css`, `Karten.jsx`, `beispiel.js` (monde inventé).
**Touché ailleurs** : `planspielFassung/direkt/teile/profil.js`, le comptage est sorti vers `direkt/profile/zaehlen.js`, même résultat voulu.

**Tests joués** : le dossier kern 31/31 en UTC et en Europe/Berlin, dont 15 profils où la liste = la Lage (kompassFuerProfil) = le comptage du Planspiel sur la même file inventée ; profile, nichts-festes et ich du direct, verts en UTC ; contrôles de style du dépôt 137/137 sur le socle 1.
**Pas joué** : la suite complète, le banc PGlite, l'app montée, les vraies données. Les captures montrent les pièces seules, sur le monde inventé, pas un écran de l'app.
**Captures** : `compte4/captures/zwilling-1223/Z0-karten-*.png` (360 clair et sombre, 768, 1440 sombre) ; aucun débordement, aucun bouton sous 44.

**À savoir**
- L'ordre n'est pas celui du Planspiel mot pour mot : une Schicht d'un jour passé compte comme un retard et ne passe plus devant celle de ce soir.
- `offen + lohn` = la Lage. L'écran doit dire que la paie est comptée à part.
- Sans FAELLE et DRAN, la liste ne contient que la file de la Lage et nomme le reste dans `nichtGelesen`. « Niemand eingeteilt » n'existe que dans FAELLE : il manque tant que personne ne le fournit aux écrans hors du Planspiel. À régler avec Z5 et COORD2.
- Le titre d'un cas du Planspiel et le groupe du même sujet peuvent porter deux nombres (Schichten à venir d'un côté, faits ouverts de l'autre). Pas encore réglé.
- La direction ne voit pas les cas « Niemand eingeteilt » des autres profils dans sa liste.
