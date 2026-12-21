# praesenz:checkin_abgleich_1130

- **Clé** : `app_config.read_from["praesenz:checkin_abgleich_1130"]` — allumée : `"an"`. Absente ou autre valeur : AUS.
- **Lecteurs** : `src/modules/durchfuehrung/checkinAbgleich.js`, appelé par `components/PraesenzKontrolle.jsx`. Aucune migration.
- **État à la livraison** : AUS (M3 lot L2, vague 2, 30.11.2026).
- **Manque comblé (C06)** : le check-in du MA (`ma_checkin_status`, téléphone) et la Präsenz du Sakra (`state:anwesen`) ne se
  voyaient jamais au même endroit.

## AUS (défaut)
La Präsenz-Kontrolle d'aujourd'hui, à l'identique ; le check-in n'est pas lu.

## AN
- La Präsenz-Kontrolle lit `ma_status_lesen` depuis le lundi de la semaine (profils `schreiben.plan`, comme les Anträge) et
  montre, en lecture, le dernier geste du téléphone à côté de la Präsenz du Sakra (📱 Unterwegs / Vor Ort / Feierabend).
- « MA vor Ort / Sakra abwesend » : marque rouge « Abweichung gemeldet » sur la ligne, et la carte passe « Abweichung gemeldet »
  (les décisions bestätigt / abgeschlossen et une Klärung en cours gardent leur rang).

## Ce qui ne change pas
Pas de fusion : ni `state:anwesen`, ni l'Ist, ni le check-in ne sont écrits ; seule la Präsenz du Sakra va au Zeitbefund.

## Preuve
`src/__tests__/m3-l2-v2-1130/praesenz-checkin-abgleich.test.js`.

## Retour arrière
Retirer la valeur.
