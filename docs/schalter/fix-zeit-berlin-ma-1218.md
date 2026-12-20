# fix:zeit_berlin_ma_1218 — l'heure de Berlin, explicite, pour la Durchführung et Heute (V2-MZ LOT 2, 18.12)

**Clé** : `read_from["fix:zeit_berlin_ma_1218"] = "an"` — AUS par défaut, client seulement. Lue par `src/lib/zeitBerlinMa1218.js` (`zeitBerlinMaAn`).
**Rückweg** : AUS → `istFaellig` (durchfuehrung/logic.js) MaHeute (`uhr`, `kurzTag`, « Ab morgen ») et `wocheMoSo` rendent ce qu'ils rendaient : l'expression d'hier est gardée telle quelle derrière la clé.

**Profil** : Einsatzplaner (Präsenzkontrolle, Arbeitsliste de la Durchführung) et Mitarbeiter (Heute) — lecture seule.

## Ce que fait la clé
Constats de la lecture D1 : la fin d'une Schicht se posait par `setHours` (heure du poste) et Heute affichait l'heure et le jour sans
fuseau, « Ab morgen » décidé par `getDay()` du poste. Clé AN :
- `istFaellig` → `istFaelligBerlin` : la fin murale de Berlin (`berlinInstant`), lundi lu comme jour de Berlin (jour nu ou instant), service de nuit le lendemain, sans heure de fin 23:59:59.999 de Berlin ;
- MaHeute : `uhr` et `kurzTag` formatés en `Europe/Berlin` ; « Ab morgen » si l'on est dimanche à Berlin, la semaine prise au lendemain de Berlin.
- « Diese Woche » (`maHeute/logic.js` `wocheMoSo`, aussi lu par LageMitarbeiter) : la semaine lundi–dimanche de Berlin — semaine du Plan, jour « heute » et jour de chaque Schicht comptés au jour de Berlin.
Aucune lecture, aucune écriture, aucune migration ; paie : rien lu.

**Banc** : `src/__tests__/v2-mz-zeit-1218/zeit-berlin-ma.test.js` (mêmes valeurs attendues en TZ=UTC, Europe/Berlin, America/Los_Angeles et Asia/Tokyo ; clé AUS = la règle d'hier).
