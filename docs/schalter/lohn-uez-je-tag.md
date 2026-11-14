# Interrupteur `lohn:uez_je_tag` — ÜZ 25 % par jour civil

**Position par défaut : AUS.** Règle de PAIE : A bascule seul, après preuve (PROTOCOLE §5). Staging avant prod.
Origine : lot lohn-mineurs, ACCEPTÉ 14af4c53c (07.11.2026, ordre « traite tt ce qui est ouvert ») ; repris au train 39 (D1, branche `m3/d1-lohn-mineurs-39-1113`). Lecture : `src/lib/lohnMineurs.js` (`lohnMineurAn`).

## Ce qu'il change (`src/modules/lohn/logic.js` (Lohn-Monat), `nachweis.js` (Nachweis), `src/lib/geld.js` (Statistik) ; App.jsx (bulletin, « Lohn ≈ ») au rang du jeton)
| | AUS (aujourd'hui, inchangé) | AN |
|---|---|---|
| Comportement | Chaque Einsatz est jugé seul : 6 h + 6 h le même jour = 0 h d'ÜZ. | Les Einsätze payés d'une personne le même jour civil s'additionnent : l'ÜZ tombe sur les dernières heures du jour, une seule fois (12 h → 4 h d'ÜZ). |

Aucune migration, aucun SQL autre que l'interrupteur, aucune donnée écrite à la bascule. Les mois clos et les instantanés ne bougent pas.

## Bascule et retour arrière (A seul)
```sql
-- AN
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"lohn:uez_je_tag":"an"}'::jsonb where key = 'read_from';
-- AUS (retour) : la clé tombe ; le calcul redevient celui d'aujourd'hui
update public.app_config set value = value - 'lohn:uez_je_tag' where key = 'read_from';
```
Absent, toute autre valeur que `"an"`, carte illisible : AUS. La carte se relit toutes les 5 minutes, sans redéploiement.

## Bancs
- AN : `src/modules/lohn/__tests__/mineurs/m6-uez-je-tag.test.js` et src/lib/__tests__/m6-geld-uez-je-tag.test.js (clés forcées sur AN par `lohnMineureAlleSetzen(true)`).
- AUS : `src/modules/lohn/__tests__/mineurs/d1-aus-identique.test.js` — l'empreinte des cas du lot est celle de la base du train (a/train38-1113 + paie 3), au caractère près.

## Avant de basculer (preuve)
1. En comptages seulement (aucun nom), combien de fiches sont touchées dans le mois ouvert.
2. L'écart de paie avant/après pour le mois ouvert, lu PAR L'APP en local (`?demo=…`), jamais sur un mois clos.
