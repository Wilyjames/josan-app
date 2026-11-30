# `lohn:austritt_urlaubsabgeltung_1130` — Austritt : « Urlaubsabgeltung prüfen »

**Lot** vague 3 F4 (30.11.2026) · branche `m3/v3-f4` · `src/modules/stammdaten/austrittLohnGlocke.js` · client seul, aucune migration
**État livré** ÉTEINT (clé absente).

| | AUS | AN |
|---|---|---|
| Cloche `austritt-lohn:<maId>:<jour>` (`austritt_lohn_schluss`, `dispo:lohn`) | la cloche d'hier | la même cloche, avec en plus la phrase « Urlaubsabgeltung prüfen. » et `daten.urlaubsabgeltungPruefen = true` |

La cloche elle-même reste sous `lohn:austritt_glocke_1130` : si celle-ci est AUS, rien ne part.
**Aucun calcul** : aucun solde de congé lu, aucun montant, aucune écriture de paie. La Lohnbuchhaltung vérifie dans son outil.

**Allumer** : `update public.app_config set value = value || '{"lohn:austritt_urlaubsabgeltung_1130":"an"}'::jsonb where key = 'read_from';`
**Banc** : `src/__tests__/v3-f4/c50-urlaubsabgeltung-hinweis.test.js`.
