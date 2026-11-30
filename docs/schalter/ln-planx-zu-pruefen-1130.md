# Interrupteur `ln:planx_zu_pruefen_1130` — la croix LN du plan sans document est « zu prüfen »

Nuit du 30.11.2026, lot L3 vague 2 (C10-LN, étape 5). Client seul. `"an"` = allumé ; sinon AUS.

- Défaut : `mapStatus(rec, planX)` rend « akzeptiert » pour un jour coché au plan sans aucun rec ; la liste du LN-Management le reprenait, et le contrôle du lnb était sauté.
- AN :
  - dans la liste du LN-Management seulement (`management.js` : jours et boxes), un jour coché sans rec ni Zuordnung confirmée de sa box se lit « eingereicht » (zu prüfen) ;
  - une box toute cochée sans rec accepté aussi.
  - `mapStatus` ne change pas pour ses autres lecteurs.
- Effet attendu : ces jours comptent dans « zu prüfen ». La contre-vérification client R9-b de la Rechnung attend la décision du lnb. La porte serveur R9 (croix LN) ne change pas.
- Code : `src/modules/ln/planxZuPruefen.js`, `management.js`.
- Banc : `src/__tests__/nuit-1130-l3/v2-2-planx-zu-pruefen.test.js` (rouge 2/4 → vert 4/4).
