# HOTFIX-LOHN-PA-1111 — Prüfassistent, Kachelreihe (affichage seulement)

- 11.11.2026 · LIVRÉ sur a/hotfix-lohn-pa-1111 (base origin/coord/train-ecrans-5).
  ① mois en cours : « — / gegenüber Vormonat: Monat läuft — Vergleich am Monatsende », sans chiffre ;
     mois clos : écart d'avant ; couleur neutre (encre). `src/modules/lohn/vormonatVergleich.js` (lecture pure).
  ② Stunden : chiffre / « Stunden » / « + 48 h bezahlte Abwesenheit » en casse normale
     (règle majuscule de refonte/lohn.js bornée hors de la tuile Stunden).
  ③ ≤ 620 px : grille 2 colonnes régulières ; règle `:has(>small){order:1;flex-basis:100%}` de qualitaet.js retirée.
  ④ Null-Euro-Schicht et « Kein Stundensatz hinterlegt » lisent tous deux Σ rows.ohneSatz : concordants.
  Banc : src/__tests__/hotfix-lohn-pa-1111/ (rouge avant, 7/7 vert après). Captures : captures/hotfix-lohn-pa-1111/.
