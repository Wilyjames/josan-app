# fix:v2_lage_null_1219 — V2 · Lage : kein « 0 » ohne Quelle (Kennzahl Einsatzbereitschaft, Zeitleiste)

**Clé** : `read_from["fix:v2_lage_null_1219"] = "an"` — AUS par défaut (absente). **Empfehlung: an** (règle « nicht gelesen » au lieu de 0).
Lue par `src/modules/v2/ansicht/lage/lageNull1219.js` (`lageNullAn`), appelée par `lage/modell.js` (`kennzahlen`, `zeitleiste`).
Clé client seulement : aucune migration, aucune écriture, aucun réseau, aucune paie. Hotfix sur la prod 3da90656fb
(concept:v2_ecran_lage_voll_1218 est AN en prod depuis 03:33Z).

**Relevé** (ROUGES 19.12, boot-bank R33, build prod 0cf942c777, sources coupées, chefin et master, 390 et 1280) :
- D1 · « Einsatzbereitschaft 0 % · 8 Std. Teilteams · 16 Std. Quelle unbekannt » : 0 % présenté comme mesuré alors que les
  16 Std. ont toutes une source inconnue.
- D2 · Zeitleiste « Historie / 7 Tage / 30 Tage / 90 Tage : 0 Einsätze » : une étendue lue inconnue comptait comme lue.

**AN** :
- D1 : Einsatzbereitschaft = « nicht gemessen » quand les heures de source inconnue couvrent tout le dénominateur, ou quand
  le numérateur vaut 0 alors qu'une partie des heures a une source inconnue. Sans source inconnue, la mesure reste (0 % vrai).
- D2 : sans étendue lue connue, un horizon dit « nicht gelesen », sauf s'il porte des Einsätze effectivement lus (nombre vrai) ;
  « Historie » n'est lue qu'avec une source d'historique ou des Einsätze lus dans le passé. Étendue connue : comme avant.
- Inchangés (arbitrage COORD 04:25Z) : Bedarfsdeckung, Dokumentdeckung « 0 von 2 Einsätzen bestimmbar ».

**Profil** : Lage (Büro-Profile mit concept:v2_ecran_lage_voll_1218) — Anzeige « nicht gemessen » / « nicht gelesen » statt « 0 ».

**Rückweg** : clé absente ou ≠ "an" → le calcul d'avant, à l'octet (chaque ligne changée garde l'expression de la prod derrière `lageNullAn()`).

**Banc** : `src/modules/v2/ansicht/lage/__tests__/lage-null-1219.test.jsx`.
