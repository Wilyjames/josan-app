# `material:rueckgabe_server_1130` — « Material-Rückgabe fällig » mené par le serveur (C14)

**Lot** vague 3 F2 (30.11.2026) · branche `m3/v3-f2` · migration `20261130194100_material_rueckgabe_server.sql`
(`_mat_rg_soll`, `_mat_rg_dispo_ruht`, `material_rueckgabe_fuehren`, étape ⑦ de `waechter_uhr_ticken`) ;
navigateur : `src/modules/material/rueckgabeServer.js`, `MaterialWaechter.jsx`.
**État livré** ÉTEINT (clé absente) et famille hors de `waechter_uhr.uebernommen` : rien ne change à la pose.

| | AUS (ou famille hors de uebernommen) | AN ET `material-rueckgabe` ∈ uebernommen |
|---|---|---|
| Qui pose « Material-Rückgabe fällig » (ma:<porteur> et dispo:material) | MaterialWaechter, seulement quand un profil a le shell Dispo ouvert (comme aujourd'hui) | le tick serveur (`waechter-uhr`, */5), même sans navigateur ; MaterialWaechter n'émet ni ne retire plus CETTE famille |
| Les autres familles de MaterialWaechter (Mindestbestand, Material übernommen, Material geplant) | navigateur | navigateur (inchangé) |

Même règle (parité vérifiée au banc sur 3 instants, C4 compris) : mêmes ids `material-rg-faellig:<art>:<bs>:<jour>:ma:<id>` /
`:dispo`, mêmes destinataires, titres, textes, ziel, priorité ; un MA sans compte est dévié vers dispo:verwaltung
« ohne App-Konto » comme par glocke_senden ; garde 1064 ; retrait par zurueckgezogen_am, jamais de DELETE.

**Avant d'allumer — mesurer la parité en prod (lecture seule, agrégats)**, après la pose de 194100 : comparer les
ids que le serveur poserait aux cloches actives posées par le navigateur. Les deux requêtes, une par fichier :

```sql
with m as (select value::jsonb v from public.app_state where key = 'state:material'),
     w as (select coalesce(jsonb_agg(s.value::jsonb), '[]'::jsonb) v from public.app_state s
            where s.key in (select 'plan:week:' || (x #>> '{}') from public.app_state i, jsonb_array_elements(i.value::jsonb) x where i.key = 'plan:index')),
     sd as (select value::jsonb -> 'mitarbeiter' v from public.app_state where key = 'app:stammdaten'),
     soll as (select o_quelle from m, w, sd, public._mat_rg_soll(m.v, w.v, sd.v, now(), public._mat_rg_dispo_ruht(now())))
select (select count(*) from soll) n_soll, (select count(distinct o_quelle) from soll) n_soll_ids,
       (select count(*) from soll where o_quelle not in (select quelle_id from public.notifications where typ = 'material_rueckgabe_faellig' and zurueckgezogen_am is null)) nur_server
```

```sql
-- le pendant : les cloches actives que le serveur NE poserait PAS (même with … soll as … que ci-dessus)
select count(distinct n.quelle_id) nur_browser from public.notifications n
 where n.typ = 'material_rueckgabe_faellig' and n.zurueckgezogen_am is null and n.quelle_id not in (select o_quelle from soll)
```

Attendu : `n_soll = n_soll_ids` (aucun doublon), `nur_server = 0` et `nur_browser = 0` (à la minute près : la
sentinelle n'a peut-être pas tourné depuis le dernier fait). Un écart → ne pas allumer, le signaler.
`_mat_rg_soll` est revoked pour tous les rôles : la sonde la lit comme propriétaire (begin read only / rollback).

**Allumer (la passation, deux gestes ensemble)** :
`update public.app_config set value = value || '{"material:rueckgabe_server_1130":"an"}'::jsonb where key = 'read_from';`
`update public.waechter_uhr set uebernommen = uebernommen || array['material-rueckgabe'] where id = 1 and not ('material-rueckgabe' = any (uebernommen));`
**Éteindre** : la clé retirée suffit (le serveur rend {lauf:"aus"}, le navigateur reprend) ; `uebernommen` peut rester.
**Banc** : `src/__tests__/audit-l6/v3-f2-material-rueckgabe-server-pglite.test.js`.

**Profil** : Sichtbar für: Büro-Profile (Disposition) — keine Profil-Garde zwischen der Dispo-Hülle und der Lesung, unabhängig von der Ansicht; die Mitarbeiter-App ist nicht betroffen. Beleg: `src/legacy/App.jsx:3284` (`screen==="dispo"`), `src/legacy/App.jsx:5554` (`MaterialWaechter`).
