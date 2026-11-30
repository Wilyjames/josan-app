# glocke:uebernehmen_keine_auferstehung_1201 — glocke_uebernehmen sous la garde n°1064

**Pourquoi.** 20261130198000 a mis la garde n°1064 (« keine Auferstehung im Gleichen ») sur les trois derniers meneurs serveur, mais pas sur `glocke_uebernehmen`, l'outil de reprise du magasin KV (`state:notifv2`, `state:notifstatus`) vers la table `notifications`. Cet outil est appelé à la main seulement (service_role, aucun cron). Avec `p_anwenden = true`, son upsert remet toujours `zurueckgezogen_am` à null : un avis retiré qui traîne encore au magasin ressuscite chez tous ses destinataires, même inchangé.

**Ce que fait la clé (migration 20261201000300, serveur seul).**
| Valeurs | Effet |
|---|---|
| clé absente, ou `glocke:keine_auferstehung_1064` absente | comme hier : la reprise remet toute ligne en vue |
| les deux à `"an"` | une ligne RETIRÉE dont le contenu (typ, prioritaet, titel, text, ziel, deadline ; daten hors Melder `anrufen_ma`) n'a pas changé RESTE retirée ; un contenu changé repart comme avant |

Même règle à deux clés que `glocke:meneurs_keine_auferstehung_1130` (198000). Les statuts repris, le compte rendu et `p_rest_zurueckziehen` ne changent pas. Corps de 20261106140200 à trois lignes près ; droits inchangés (service_role seul).

**Allumer.** `update public.app_config set value = value || '{"glocke:uebernehmen_keine_auferstehung_1201":"an"}'::jsonb where key = 'read_from';`
**Zurück.** `update public.app_config set value = value - 'glocke:uebernehmen_keine_auferstehung_1201' where key = 'read_from';`
**Inverse.** `supabase/rollback/20261201000300_glocke_uebernehmen_1064_inverse.sql` (JAMAIS JOUÉ D'OFFICE) : refuse (55000) tant que la clé est à `an`, rend le corps de 20261106140200 à l'octet.

**Bancs.** `src/__tests__/v4-g4/uebernehmen-garde-1064-pglite.test.js` ; NACH de vertretung-pglite.
