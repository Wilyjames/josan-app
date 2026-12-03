# LN-STRUKTUR 1203 — captures avant / après (M9, 03.12)

Données factices : monde local `?dev=dispo` (Vite + Chromium, aucune requête hors 127.0.0.1), écran réel Administrator › Leistungsnachweise.

- `vor-<zone>-<largeur>-<thème>.jpg` : AUS (l'écran d'aujourd'hui), l'onglet d'hier qui correspond à la zone
  (pruefen = Nach Tag, fehlend = Ohne LN (Zeitraum), abrechnung = Rechnungen, woche = Ausgabe · Rückgabe, archiv = Postfach).
- `nach-<zone>-<largeur>-<thème>.jpg` : AN de `ln:struktur_1203` (forcée dans la page par `lnStrukturSetzen(true)`), la zone ouverte ;
  « Zu prüfen » avec sa première ligne ouverte, « Fehlend » avec la première puce de jour ouverte.
- 5 zones × 390 / 1280 px × clair / sombre × avant / après = 40 captures (1280 réduites à 75 %).
- `mess.json` : par capture, débordement horizontal (`quer`) et cibles < 44 px parmi les éléments neufs (`klein`).
  Résultat : 0 débordement, 0 cible sous 44 px, aucune zone manquante.

Au téléphone, la feuille de la maison efface les tuiles de chiffres (décision du 09.11, refonte/ln.js) : sous AN les quatre
chiffres ne s'y voient donc pas — les mêmes compteurs sont sur les pilules des zones ; « Fehlende anmahnen » a sa propre
ligne, visible partout (l'en-tête `.ln-kopf` est effacé partout par szene.js).
