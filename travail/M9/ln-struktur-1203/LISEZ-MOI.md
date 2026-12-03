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

## C-2 (03.12, demande M3) — les `nach-*.jpg` sont remplacées par l'état C-2 ; `mess-c2.json` : 0 débordement, 0 cible < 44 px
Hauteur de la zone Fehlend (même monde factice, même geste : la première puce de jour ouverte) :

| | C | C-2 |
|---|---|---|
| 390 px (clair) | 9 682 px | 3 897 px (−60 %) |
| 390 px (sombre) | 9 782 px | 3 897 px |
| 1280 px (clair) | 6 233 px | 2 830 px (−55 %) |
| 1280 px (sombre) | 6 247 px | 2 830 px |

Ce qui fait la différence : (a) l'encart Vorschlag en une ligne, Zuordnen … et ⓘ repliés ; (b) Fehlend ne liste plus que les
boxes SANS LN (5 = le chiffre de la tête) — les 9 dont le LN est zugeordnet sont dans « ✓ Erledigt (9) · diese Woche »,
replié en bas (règle « erledigt » du 03.12) ; (c) l'aide de chaque section sur une ligne + ⓘ.
