# zwilling:material_warum_1213

**Clé** : `read_from["zwilling:material_warum_1213"] = "an"` (AUS par défaut). Lot N4, 13.12.2026, ligne 208 du tableau
final (M4.6 « Warum? remonte au premier événement », part Material : MaterialVorschlaege avait un texte statique).

**AN** : chaque carte du radar Material porte un « Warum? — die Kette bis zum ersten Ereignis », replié. À l'ouverture, la
chaîne est rebâtie depuis les données réelles, dans cet ordre :
- le constat ;
- les mouvements réels de l'article sur ce chantier (Ausgabe, Rückgabe, Verbrauch…), datés et vieillis (« vor 3 Tagen ») ;
- « Seitdem draußen » ;
- le motif du radar ;
- le maillon daté le plus ancien, marqué « erstes Ereignis ».

Rien de daté : la chaîne le dit (« nichts wird angenommen »). La forme et l'âge relatif sont ceux du « Warum? » vivant du
Zwilling (`conceptReste/warum.js`).

**AUS** : la carte d'hier.

**Code** : `src/modules/material/vorschlagWarum.js`, `material/components/MaterialWarumKette.jsx`,
`MaterialVorschlaege.jsx`. **Banc** : `d-konzept-zeilen.test.jsx` (208). **Retour** : `read_from` sans la clé.
