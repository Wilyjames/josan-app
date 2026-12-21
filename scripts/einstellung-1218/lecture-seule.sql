-- =============================================================================
-- EINSTELLUNG 1218 — sonde en LECTURE SEULE (ordre du 18.12, inventaire).
-- À lancer par la coordination, une fois sur le staging, une fois sur la prod, dans une transaction
-- READ ONLY (qfull) : `begin transaction read only; <ce select>; rollback;`.
-- Rend UNE valeur jsonb `ist`. Enregistrer la sortie brute dans ist-staging.json et ist-prod.json, puis :
--   node scripts/einstellung-1218/inventaire.mjs --ist-prod ist-prod.json --ist-staging ist-staging.json
-- AUCUNE écriture. AUCUNE clé secrète : une ligne app_config dont le NOM ressemble à un secret
-- (secret, token, schluessel, key, passw, api, webhook, smtp, vapid, private, lexoffice) ne rend que son type
-- et sa taille ; une ligne de paie (lohn, zuschlaege, pausenregeln, ausfall_bezahlt…) non plus ; une valeur de read_from de plus de 40 signes rend « <long> ». Aucun nom de personne :
-- les comptes ne sont rendus que comptés par profil.
-- =============================================================================
select jsonb_build_object(
  'gelesen_am', to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI"Z"'),
  -- ① la carte read_from (clé → valeur ; absente = AUS)
  'read_from', coalesce((
    select jsonb_object_agg(e.key, case when jsonb_typeof(e.value) = 'string' and length(e.value #>> '{}') <= 40 then e.value
                                        when jsonb_typeof(e.value) in ('boolean', 'number', 'null') then e.value
                                        else to_jsonb('<long>'::text) end)
      from public.app_config c, jsonb_each(c.value) e
     where c.key = 'read_from' and jsonb_typeof(c.value) = 'object'), '{}'::jsonb),
  -- ② les autres lignes app_config (paramètres) ; secrets : type et taille seulement
  'app_config', coalesce((
    select jsonb_agg(jsonb_build_object(
             'key', c.key,
             'typ', jsonb_typeof(c.value),
             'taille', length(c.value::text),
             'wert', case when c.key ~* '(secret|token|schluessel|key|passw|api|webhook|smtp|vapid|private|lexoffice)' then null
                          when c.key ~* '(lohn|zuschl|pausenregel|ausfall_bezahlt|stundensatz|gehalt|paie)' then null   -- paie : ni lue ni proposée
                          when length(c.value::text) > 4000 then null
                          else c.value end,
             'geaendert_am', to_char(c.geaendert_am at time zone 'utc', 'YYYY-MM-DD')) order by c.key)
      from public.app_config c where c.key <> 'read_from'), '[]'::jsonb),
  -- ③ comptes ACTIFS par profil de bureau (drole) : un signal sans titulaire n'a pas de destinataire
  'profile_aktiv', coalesce((
    select jsonb_object_agg(x.drole, x.n) from (
      select r.drole, count(distinct p.id) n
        from public.profiles p, unnest(case when cardinality(p.droles) > 0 then p.droles else array[p.drole] end) r(drole)
       where coalesce(p.aktiv, true) and r.drole is not null group by r.drole) x), '{}'::jsonb),
  -- ④ le plan des signaux côté serveur (types présents)
  'signale_plan', coalesce((select jsonb_agg(distinct s.neu_typ) from public.signale_v2_plan s), '[]'::jsonb),
  -- ⑤ les tâches cron (nom, actif) — sans la commande
  'cron', coalesce((select jsonb_object_agg(j.jobname, j.active) from cron.job j), '{}'::jsonb),
  -- ⑤b les portes c15 (tuer → scharf)
  'c15', coalesce((select jsonb_object_agg(t.tuer, t.scharf) from public.app_state_c15_schalter t), '{}'::jsonb),
  -- ⑥ Mindestbestand : articles sans « mindest » (compte seulement)
  'mindest', jsonb_build_object(
    'psa', (select jsonb_build_object('gesamt', count(*), 'ohne_mindest', count(*) filter (where coalesce(a ->> 'mindest', '') in ('', '0')))
              from public.app_state s, jsonb_array_elements(case when jsonb_typeof(nullif(s.value, '')::jsonb -> 'psaArtikel') = 'array'
                                                                 then nullif(s.value, '')::jsonb -> 'psaArtikel' else '[]'::jsonb end) a
             where s.key = 'state:verwaltung' and coalesce(a ->> 'deletedAt', '') = ''),
    'material', (select jsonb_build_object('gesamt', count(*), 'ohne_mindest', count(*) filter (where coalesce(a ->> 'mindest', '') in ('', '0')))
              from public.app_state s, jsonb_array_elements(case when jsonb_typeof(nullif(s.value, '')::jsonb -> 'inventar') = 'array'
                                                                 then nullif(s.value, '')::jsonb -> 'inventar' else '[]'::jsonb end) a
             where s.key = 'state:material' and coalesce(a ->> 'deletedAt', '') = ''))
) as ist;
