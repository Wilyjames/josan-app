# fix:ausfuehrung_anzeige_1219 — V2 · Ausführung: Datum mit Jahr, „Ergebnis nicht gelesen“ (RACCORD I158c, §19.3)

**Clé** : `read_from["fix:ausfuehrung_anzeige_1219"] = "an"` — AUS par défaut (absente), client seulement. Aucune migration.
Lue par `src/modules/v2/ansicht/ausfuehrung/anzeige1219.js` (`ausfuehrungAnzeigeAn`, `anzeigeOptionen`).
Effet seulement avec l'écran d'exécution (`concept:v2_ausfuehrung_1218`) ; « Ergebnis nicht gelesen » seulement avec G3
(`v2audit:g3_messung_1218`) et les trois questions (§19.3).

**Constat (I158c, compte 2)** : `stand.js` `zeitBerlin` affichait « 18.12. 21:05 » sans l'année (règle TT.MM.JJJJ) ; une lecture
des mesures en échec s'affichait « Ergebnis nicht gemessen », comme si la lecture avait réussi sans mesure.

**Clé AN** :
- « Entschieden am », « Ausgeführt am », « Einspruch bis » et « Getan: Ausgeführt am … » : « 18.12.2026 21:05 » (heure de Berlin).
- lecture des mesures en échec (`messungenLesen` → `lief: false`) : « Getan: … · Ergebnis nicht gelesen ».
- lecture réussie, aucune mesure : « Ergebnis nicht gemessen » (inchangé, c'est vrai).

**Rückweg** : clé absente ou ≠ "an" → `anzeigeOptionen()` rend `undefined`, `stand.js` reçoit ses défauts : l'écran est identique
à l'octet. `stand.js` reste sans import (banc ausfuehrung-e). Hôte `V2Ausfuehrung.jsx` : 0 ligne ajoutée (import replié).
Banc : `src/modules/v2/ansicht/ausfuehrung/__tests__/i158c-anzeige-1219.test.jsx`. L'app est identique à l'octet ; rien n'est écrit, aucune migration, rien ne reste en base.

## Pose N — Empfehlung (V2-RACCORD, 19.12.2026, ordre COORD 08:46Z)

**Profil** : jedes Profil, das den Bildschirm „Ausführung“ der V2 sieht; nur Datum und Ergebnis-Text ändern sich, keine neuen Rechte.
**Empfehlung: an** — dates TT.MM.JJJJ (règle du Chef) et « Ergebnis nicht gelesen » quand la lecture échoue, au lieu d'un faux « nicht gemessen ».
**À allumer avec** : `concept:v2_ausfuehrung_1218` (AN en prod) ; « nicht gelesen » seulement avec `v2audit:g3_messung_1218`.
**Standardwerte** : aucune valeur à poser (Quelle : `src/modules/v2/ansicht/ausfuehrung/anzeige1219.js`, seule la clé compte).
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé ne lit, n'affiche ni n'automatise la paie, les projets, Aufträge ou Nachträge.
