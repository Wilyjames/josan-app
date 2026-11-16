# Interrupteur `lohn:glocken_nur_lohn` — Cloches de paie au seul profil Lohn (+ master) — Wortlaut n°560 ②

**Position par défaut : AUS.** Règle de PAIE : A bascule seul, après preuve (PROTOCOLE §5). Staging avant prod.
Origine : lot lohn-mineurs, ACCEPTÉ 14af4c53c (07.11.2026, ordre « traite tt ce qui est ouvert ») ; repris au train 39 (D1, branche `m3/d1-lohn-mineurs-39-1113`). Lecture : `src/lib/lohnMineurs.js` (`lohnMineurAn`).

## Ce qu'il change (`src/modules/abschluss/repository.js` (`lohnGlocke()`), `src/modules/lohn/buero.js`, `klaerung.js`, `MonatsAbschluss.jsx` (texte))
| | AUS (aujourd'hui, inchangé) | AN |
|---|---|---|
| Comportement | Les cloches Monatsabschluss / Büro-Abschluss vont à dispo:chefin et dispo:lohn ; la Lohn-Klärung urgente va à dispo:chefin ; le texte dit « Geschäftsführung und Lohnbuchhaltung ». | Elles vont au seul dispo:lohn (le master les voit) ; le texte dit « die Lohnbuchhaltung ». Pas un retrait de droit : la chefin garde l'accès aux écrans Lohn, elle ne reçoit plus la cloche. |

Aucune migration, aucun SQL autre que l'interrupteur, aucune donnée écrite à la bascule. Les mois clos et les instantanés ne bougent pas.

## Bascule et retour arrière (A seul)
```sql
-- AN
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"lohn:glocken_nur_lohn":"an"}'::jsonb where key = 'read_from';
-- AUS (retour) : la clé tombe ; le calcul redevient celui d'aujourd'hui
update public.app_config set value = value - 'lohn:glocken_nur_lohn' where key = 'read_from';
```
Absent, toute autre valeur que `"an"`, carte illisible : AUS. La carte se relit toutes les 5 minutes, sans redéploiement.

## Bancs
- AN : `src/modules/lohn/__tests__/mineurs/m8-lohn-glocken-garde.test.js` (clés forcées sur AN par `lohnMineureAlleSetzen(true)`).
- AUS : `src/modules/lohn/__tests__/mineurs/d1-aus-identique.test.js` — l'empreinte des cas du lot est celle de la base du train (a/train38-1113 + paie 3), au caractère près.

## Avant de basculer (preuve)
1. En comptages seulement (aucun nom), combien de fiches sont touchées dans le mois ouvert.
2. L'écart de paie avant/après pour le mois ouvert, lu PAR L'APP en local (`?demo=…`), jamais sur un mois clos.
