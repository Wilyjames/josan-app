# Interrupteur `lohn:urlaub_anteilig` — Urlaub du contrat au prorata (§ 5 BUrlG)

**Position par défaut : AUS.** Règle de PAIE : A bascule seul, après preuve (PROTOCOLE §5). Staging avant prod.
Origine : lot lohn-mineurs, ACCEPTÉ 14af4c53c (07.11.2026, ordre « traite tt ce qui est ouvert ») ; repris au train 39 (D1, branche `m3/d1-lohn-mineurs-39-1113`). Lecture : `src/lib/lohnMineurs.js` (`lohnMineurAn`).

## Ce qu'il change (`src/lib/vertrag.js` `urlaubsAnspruchStandard(ma, jahr)` ; Verwaltung (Konto) passe l'année du Konto)
| | AUS (aujourd'hui, inchangé) | AN |
|---|---|---|
| Comportement | Le droit par défaut est 24 (Vollzeit) ou 12 (Teilzeit), l'année entière. | L'année d'entrée (6 mois non remplis) et l'année de sortie (1er semestre ou avant 6 mois) : 1/12 par mois entier ; une fraction ≥ ½ jour donne 1 jour. Une saisie « Urlaub/J. » reste la décision humaine (n°64). |

Aucune migration, aucun SQL autre que l'interrupteur, aucune donnée écrite à la bascule. Les mois clos et les instantanés ne bougent pas.

## Bascule et retour arrière (A seul)
```sql
-- AN
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"lohn:urlaub_anteilig":"an"}'::jsonb where key = 'read_from';
-- AUS (retour) : la clé tombe ; le calcul redevient celui d'aujourd'hui
update public.app_config set value = value - 'lohn:urlaub_anteilig' where key = 'read_from';
```
Absent, toute autre valeur que `"an"`, carte illisible : AUS. La carte se relit toutes les 5 minutes, sans redéploiement.

## Bancs
- AN : `src/modules/lohn/__tests__/mineurs/m1-urlaub-anteilig.test.js` (clés forcées sur AN par `lohnMineureAlleSetzen(true)`).
- AUS : `src/modules/lohn/__tests__/mineurs/d1-aus-identique.test.js` — l'empreinte des cas du lot est celle de la base du train (a/train38-1113 + paie 3), au caractère près.

## Avant de basculer (preuve)
1. En comptages seulement (aucun nom), combien de fiches sont touchées dans le mois ouvert.
2. L'écart de paie avant/après pour le mois ouvert, lu PAR L'APP en local (`?demo=…`), jamais sur un mois clos.
