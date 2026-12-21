# I146f · rechte-matrix-1215 rouge : le banc est PÉRIMÉ, la porte n'est PAS affaiblie (clé AUS)

Base : `reprise/pose-1218-n-essai` @ 345b7076f0 (au-dessus d'ed033a29a9). Zone planspiel1215 interdite à c2 → patch seulement. Aucune migration touchée.

## Cause
`20261219650000_selbst_recht_1219.sql` (REPRISE 8bcd67b81f, AUDIT-SELBST D1, arbitrage COORD 05:36Z) redéfinit `zwilling_selbststaendigkeit_setzen` (l.91) et `zwilling_selbststaendigkeit_lesen` (l.59). Le banc cite encore les définitions de `20261214120200_autopilot_autonomie.sql:286/255`, d'où le rouge sur « dernière définition ».

## Porte : équivalente avec clé AUS (preuve exacte)
- Corps de `_setzen` : `diff` des deux corps → **une seule ligne change**, la garde :
  - avant (1214:295) : `if public.zwilling_regler_leitung(ich) is distinct from 'chefin' then raise … '42501'`
  - après (650000:100) : `if not public.zwilling_selbst_darf(ich) then raise … '42501'`
- `zwilling_selbst_darf` (650000:46-51), branche AUS (`fix:selbst_recht_1219` ≠ « an », valeur par défaut) : `coalesce(public.zwilling_regler_leitung(p_uid) = 'chefin', false)`. `not coalesce(x = 'chefin', false)` lève exactement quand `x is distinct from 'chefin'` (y compris x NULL) → **identique**.
- `_lesen` : `'darf'` passe de `coalesce(zwilling_regler_leitung(ich) = 'chefin', false)` à `zwilling_selbst_darf(ich)` → identique avec AUS.
- Garde de paie conservée à l'octet : `if v_b in ('lohn', 'paie') then raise exception 'Lohn bleibt immer Stufe 1'` (650000:106).
- Grants : `create or replace` garde les droits d'exécution ; `zwilling_selbst_darf` et `_recht_an` révoqués de public/anon/authenticated, service_role seul (650000:54-57).

## Avec la clé AN (à savoir, pas une alerte)
La porte devient le droit nommé `sonder.zwilling_selbst_einstellen` (compte du bureau ET `hat_recht_fuer`), semé sur Geschäftsführung + Administrator (master unentziehbar). C'est un ÉLARGISSEMENT voulu (« master hat immer alles », D1), réglable par role_permissions. La matrice (« Selbstständigkeit : chefin seule ») décrit l'état AUS ; si la clé passe AN, la matrice et ce banc devront dire chefin + master.
Remarque (non bloquante) : `zwilling_regler_verlauf.von_profil` reste écrit `'chefin'` en dur (650000:117), même quand un Administrator agit sous AN — trace inexacte.

## Patch (`rechte-matrix-650000.patch`)
- `serverRechte.json` : `_setzen` → 650000:91, garde 650000:100, lohn 650000:106, helfer `zwilling_selbst_darf` (nur chefin) ; `_lesen` → 650000:59, garde 650000:86 ; nouveau helfer `zwilling_selbst_darf` (650000:46, garde = branche AUS l.51, garde2 = droit nommé l.50, weiter → `zwilling_regler_leitung`).
- `docs/planspiel-1215/RECHTE-MATRIX.md` régénéré par son script (`node src/modules/planspiel1215/__tests__/rechte-matrix/generieren.mjs`).

## Bancs (patch appliqué)
rechte-matrix-1215 : 16/16 en UTC et en Europe/Berlin, grep `failed|skipped|:: *$` vide. Sous `paie-garde.wache.mjs` le banc ne charge pas (`lohnKontoProfile.js` par roles.js, import transitif — toléré voie a 08:00Z ; identique sans le patch).

## Appliquer (COMPTE 1 / REPRISE)
`git apply docs/plan-1217/compte2/besoins/I146f/rechte-matrix-650000/rechte-matrix-650000.patch`
