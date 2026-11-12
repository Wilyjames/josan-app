# KOMM-11 · captures côte à côte, maquette | app (dev local, 09.11.2026)

Gauche : la maquette `maquettes/kommunikation/p/team-app.html`. Droite : l'app en dev local (jamais staging ni prod).

- `*-reel-*` : monde Dispo de dev (`?dev=dispo`, données de démo du plan). Sans session locale, les lectures serveur
  (Ganzes Team, Alle Mitarbeiter) sont refusées en local (« JWT fehlt ») : ces fils y paraissent vides. En prod, le
  fil « Ganzes Team » est désormais relu à l'ouverture et quand l'annuaire arrive (Vollbild ⑤, 0fdae14b9d).
- `*-komm-*` : monde komm (`?dev=dispo&welt=komm`), les données mêmes de la maquette.
- `1440-app-team-anfragen*.png`, `412-app-team-anfragen.png` : la rubrique « Anfragen » (ex-Mitteilungen, audit de parité d'A) — la file et l'onglet Nachrichten.
- `1440-app-postfach-emoticones.png` : Postfach, un rond de couleur + pictogramme par service (abteilungIkonen.js).

## Premium (ordre de le propriétaire ~00:20Z, relayé par A 02:12Z) — `premium/av-ap-<largeur>-<thème>-<vue>.png`, avant | après

Chats, Anträge, Postfach à 412 et 1440, clair (`hell`) et sombre (`dunkel`), monde komm. Ce qui change (kommRahmen.css, bloc
« BIEN PLUS PREMIUM ») : non-lus = liseré d'accent + fond doré léger + nom et aperçu à l'encre ; couleur du service (liseré du
Postfach, intertitres des Anträge, ronds plus vifs la nuit) ; titres à l'encre serrés, sous-titres légers, chiffres tabulaires ;
fonds de cartes subtils dans les rubriques. Contrastes ≥ 4,5:1 (team-taps VERT 1440/1024/412/390).

Porte palette (mesure officielle, bandes 120/60, tol. 3) après : dk-mitteilungen 6,13 % (seuil 6) → ROUGE consigné
« écart voulu, ordre de le propriétaire 09.11 ~00:20Z » (sans borne montée, sans masque) ; dk-profil 5,99 % ; téléphone ≤ 9,74 % (seuil 11).

## Kopf au bureau (A 09.11 02:31Z)

Au bureau (≥ 1024), sans choix gardé, le bloc du haut est montré à l'ouverture : recherche et puces Alle / Ungelesen / Gruppen /
Aufgaben, comme la maquette. Le bouton le masque, et le choix est gardé par appareil. Au téléphone, il reste masqué. Le toast du
planFolger (« Aus dem Wochenplan abgeleitet … ») n'est pas rendu dans Team.
Captures : `premium/kopf-1440-hell-standard.png`, `premium/kopf-1440-dunkel-standard.png`. team-taps 1440/1024/390 VERT,
mutant kopfbureau ROUGE ; vitest dispoteam 404 VERT après fusion du train.

## Premium 2 (A 09.11 04:05Z, « nettement visible »)

La couleur du fil ou du service porte maintenant l'écran :
- l'en-tête du fil ouvert prend un dégradé de sa couleur, avec un trait bas coloré et un anneau coloré autour de l'avatar ;
- la ligne active de la liste a un fond teinté de sa couleur, un liseré gauche de 4 px et un nom coloré ;
- le rail des rubriques montre chaque rubrique en pastille de sa couleur (Chats or, Benachrichtigungen ambre, Postfach bleu, Aufgaben vert,
  Anträge violet, Ausgang rouge, Anfragen sarcelle), et l'onglet actif en plein ;
- les bulles des autres auteurs portent un liseré gauche et un fond dégradé de la couleur de l'auteur ;
- les intertitres de jour et les puces du compositeur sont soignés : bordure, ombre, dégradé sur la puce active.

Côté code : trois `--c` en ligne dans KommTeam.jsx (884 lignes, à longueur égale) ; tout le reste est en CSS dans kommRahmen.css.
Avant | après (avant = Premium 1, après = Premium 2), à 1440 et 412, en clair et en sombre : `premium2/av-ap-*.png`.
team-taps 1440/1024/412/390 VERT (contrastes ≥ 4,5 sur la ligne active et les intertitres), team-v39 14 tailles VERT,
komm-mitteilungen-team VERT, vitest dispoteam + team-3css + team-gruppen VERT.
Porte palette : non remesurée ; l'écart au-dessus du seuil est voulu et consigné, sur ordre de le propriétaire du 09.11 ~00:20Z.
