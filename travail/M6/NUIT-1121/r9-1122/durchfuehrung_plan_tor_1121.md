# R9 · durchfuehrung:plan_tor_1121 — staging seul, 22.11.2026

**Verdict : IMPOSSIBLE** pour l'exigence demandée (geste de masse refusé, aucune écriture partielle) — ni OUI ni NON.

- Valeur avant : absente (AUS). Valeur après : `"an"` (laissée allumée).
- Version servie : début `index-BLOZHjo2.js` (11:17Z) ; fin `index-Cs82zpVv.js` (11:52Z).

## Ce qui a été fait
- Board Durchführung KW47 (`/?ort=/durchfuehrung/kw47-2026`), compte de test administrateur, 1280 px, sans aucun geste :
  - AUS : écran chargé, geste de masse « ✓ Alle offenen als durchgeführt bestätigen (65) » présent.
  - AN : même bouton, même nombre (65) ; 0 écriture ; HTTP ≥ 400 : 0 ; exceptions : 0 ; console : 0.

## Pourquoi c'est impossible
- Le geste de masse du board vise **65 Schichten ouvertes de la semaine, presque toutes non fictives**. Le cliquer écrirait des constats (paie) sur des Schichten réelles du staging, ce que les règles interdisent. Je n'ai pas trouvé de geste de masse limité à un Kasten de test.
- Pour obtenir le refus, il faut aussi modifier le plan entre le chargement du board et le geste (rangée effacée au-dessus sur un second poste). Cela demande un montage dédié : une semaine fictive (2027) avec des Schichten passées ou constatables et le compte de test dedans. Hors du temps imparti.

## Pour le refaire
Une semaine fictive où le board ne montre QUE des Schichten de test ; poste A ouvre le board, poste B efface une rangée au-dessus, poste A clique le geste de masse ; compter les écritures `state:durchfuehrung` / `durchfuehrung_befunde` (attendu sous AN : 0 et le texte « Der Plan wurde geändert — bitte neu ansehen »).
