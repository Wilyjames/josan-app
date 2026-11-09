# KOMM-11 · captures côte à côte, maquette | app (dev local, 09.11.2026)

Gauche : la maquette `maquettes/kommunikation/p/team-app.html`. Droite : l'app en dev local (jamais staging ni prod).

- `*-reel-*` : monde Dispo de dev (`?dev=dispo`, données de démo du plan). Sans session locale, les lectures serveur
  (Ganzes Team, Alle Mitarbeiter) sont refusées en local (« JWT fehlt ») : ces fils y paraissent vides. En prod, le
  fil « Ganzes Team » est désormais relu à l'ouverture et quand l'annuaire arrive (Vollbild ⑤, 0fdae14b9d).
- `*-komm-*` : monde komm (`?dev=dispo&welt=komm`), les données mêmes de la maquette.
- `1440-app-team-anfragen*.png`, `412-app-team-anfragen.png` : la rubrique « Anfragen » (ex-Mitteilungen, audit de parité d'A) — la file et l'onglet Nachrichten.
- `1440-app-postfach-emoticones.png` : Postfach, un rond de couleur + pictogramme par service (abteilungIkonen.js).
