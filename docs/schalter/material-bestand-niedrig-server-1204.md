# `material:bestand_niedrig_server_1204` — « Mindestbestand unterschritten » mené par le serveur

**Lot** M10 T4b (04.12.2026) · branche `m10/zw-waechter-signale-1204` · migrations `20261204200140_material_bestand_niedrig_server.sql`
(`_mat_js_zahl`, `_mat_bestand_soll`, `material_bestand_ticken`, job `material-bestand` `47 * * * *`, chaque heure) et
`20261204200150_netz_d2_material.sql` ; navigateur : `src/modules/material/bestandServer.js`, `MaterialWaechter.jsx` (lignes inchangées en nombre) ;
client Netz : S102.
**État livré** ÉTEINT (clé absente).

| | AUS | AN (et `waechter_uhr.aktiv`) |
|---|---|---|
| Émission « Mindestbestand unterschritten » / « Material nicht verfügbar » | MaterialWaechter, navigateur ouvert (hier) | le tick serveur, chaque heure ; MaterialWaechter ne l'émet plus |
| Retrait des `material-bestand:*` qui ne sont plus dues | MaterialWaechter (`raeumeAuf`) | le tick (`zurueckgezogen_am`, jamais DELETE) ; MaterialWaechter ne retire plus |
| Les trois autres familles de MaterialWaechter | navigateur | navigateur (inchangé) |
| Destinataire d'une cloche nouvelle | `dispo:material` | `dispo:material` (inchangé — M10-A1 intégration 4, décision M3 : le porteur du jour de `material_logistik` est une question pour la propriétaire, non livré) |
| Netz | rien | fait `material:bestand_niedrig` (objet = id d'article) → S102 → Ablauf `materialbestellung` (schutz geld, niveau 1 au plus) |

Même règle que le navigateur (parité au banc, jeu nommé et 400 articles tirés au sort) : `artikelStand(...).imLager`
après la lecture du magasin (`inventarMitVerbrauch`), `Number(imLager) < Number(mindest)` ; mêmes ids
`material-bestand:<artId>`, titres, textes, priorité (kritisch à 0). Un fait = une sonnerie : une cloche non retirée
(navigateur, geste « melden » ou tick) compte ; son chiffre suit EN PLACE. Une cloche retirée revient quand le fait
revient, sauf sous `glocke:keine_auferstehung_1064`. Inventaire vide → `{lauf:"leer"}` : ni émission ni retrait.
Illisible → `nicht_gelesen`. Plafond 500, `dauer_ms`. Aucun prix lu.

**Avant d'allumer** (lecture seule, comme propriétaire, `begin read only; … rollback;`) :
`select count(*) from public._mat_bestand_soll((select value::jsonb from public.app_state where key = 'state:material')) s where s.o_quelle not in (select quelle_id from public.notifications where typ = 'material_bestand_niedrig' and zurueckgezogen_am is null);`
→ 0 attendu (à l'heure près) ; un écart → ne pas allumer, le signaler.
**Allumer** : `update public.app_config set value = value || '{"material:bestand_niedrig_server_1204":"an"}'::jsonb where key = 'read_from';`
**Vérifier** : `cron.job` contient `material-bestand` ; à la prochaine :47, succeeded ; aucune cloche `material-bestand:` en double par destinataire.
**Éteindre** : retirer la clé (le tick rend `aus`, le navigateur reprend émission et retrait).
**Inverses** (jamais d'office) : `supabase/rollback/20261204200150_netz_d2_material_inverse.sql` (si la clé Miete est aussi éteinte)
puis `supabase/rollback/20261204200140_material_bestand_niedrig_server_inverse.sql`.
**Bancs** : `src/__tests__/m10-t45/t45-bestand-niedrig-server-pglite.test.js`, `t45-client-aus-an.test.jsx`.
