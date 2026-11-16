# Interrupteur `lohn:buero_fixgehalt_unbezahlt` — Fixgehalt Büro : les jours non payés se retirent

**Position par défaut : AUS.** Règle de PAIE : A bascule seul, après preuve (PROTOCOLE §5). Staging avant prod.
Origine : lot lohn-mineurs, ACCEPTÉ 14af4c53c (07.11.2026, ordre « traite tt ce qui est ouvert ») ; repris au train 39 (D1, branche `m3/d1-lohn-mineurs-39-1113`). Lecture : `src/lib/lohnMineurs.js` (`lohnMineurAn`).

## Ce qu'il change (`src/modules/lohn/buero.js` (`bueroKategorienJeMa`, `bueroAbwesenheitDazu`, `bueroFixAbzug`), `BueroTab.jsx` (puce des jours retirés))
| | AUS (aujourd'hui, inchangé) | AN |
|---|---|---|
| Comportement | Un Fixgehalt ne bouge jamais : ni Unbezahlt, ni Krank en Wartezeit, ni absence non payée par la grille ne retirent quelque chose. Une fiche sans contrat lit la grille `vollzeit`. | m3/m12 : chaque jour ouvré non payé retire Fixgehalt ÷ jours lun.–ven. du mois. n°5 : un Feiertag DANS un Unbezahlt n'est pas payé (EFZG § 2). n°4 : l'écran Büro montre les jours retirés. m2 : une fiche sans contrat lit la vraie clé `vollzeit_168`. |

Aucune migration, aucun SQL autre que l'interrupteur, aucune donnée écrite à la bascule. Les mois clos et les instantanés ne bougent pas.

## Bascule et retour arrière (A seul)
```sql
-- AN
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"lohn:buero_fixgehalt_unbezahlt":"an"}'::jsonb where key = 'read_from';
-- AUS (retour) : la clé tombe ; le calcul redevient celui d'aujourd'hui
update public.app_config set value = value - 'lohn:buero_fixgehalt_unbezahlt' where key = 'read_from';
```
Absent, toute autre valeur que `"an"`, carte illisible : AUS. La carte se relit toutes les 5 minutes, sans redéploiement.

## Bancs
- AN : `src/modules/lohn/__tests__/mineurs/m2-m3-m12-buero-fixgehalt.test.js` et mineurs/m3b-feiertag-im-unbezahlt.test.js (clés forcées sur AN par `lohnMineureAlleSetzen(true)`).
- AUS : `src/modules/lohn/__tests__/mineurs/d1-aus-identique.test.js` — l'empreinte des cas du lot est celle de la base du train (a/train38-1113 + paie 3), au caractère près.

## Avant de basculer (preuve)
1. En comptages seulement (aucun nom), combien de fiches sont touchées dans le mois ouvert.
2. L'écart de paie avant/après pour le mois ouvert, lu PAR L'APP en local (`?demo=…`), jamais sur un mois clos.
