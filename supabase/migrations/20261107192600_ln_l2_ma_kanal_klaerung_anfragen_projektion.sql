-- =============================================================================
-- LAUF 4 · lot ln-l123 · L-2 (audit-dokumente 17b02cf1e, BLOQUANT ; balayage KV
-- C.aud-droits 29baf9425 points 1 et 2) — LE MITARBEITER LIT CE QUI LE
-- REGARDE : PROJECTION SERVEUR DE state:sakrakanal, state:lnklaerung ET
-- state:lnanfragen.
-- =============================================================================
-- BEFUND. S1 (20261103180000:134-136) met les trois clés en « offen » dans la
-- liste blanche de lecture MA : la session Mitarbeiter lit la valeur ENTIÈRE
-- par un GET REST. Le tri « ce qui me regarde » n'était fait qu'à l'écran
-- (kanal.js#nachrichtenFuerLeser, lnAnfrageRepository.fuerMitarbeiter) : le
-- message adressé nommément à un autre Sakra, la Klärung interne
-- LN-Management ↔ Einsatzleitung d'un autre chantier et la réclamation
-- adressée à un autre se lisaient. Les deux « DÉCISION : projection » écrites
-- à S1 n'étaient pas exécutées.
--
-- WAS GESETZT WIRD (même forme que le hotfix Tankbeleg 20261103160000) :
--  ① trois vues MA, pures :
--    · app_state_ma_sakrakanal_sicht : { messages } — le message au canal entier
--      (sans destinataire), celui qu'il a envoyé (vonId / vonName), celui qui le
--      nomme (an / anListe, par id ou par nom) — = kanal.js#nachrichtenFuerLeser ;
--    · app_state_ma_lnklaerung_sicht : les Klärungen d'une Schicht (weekTag, bi,
--      tag) où il a sa cellule — « ses chantiers » ;
--    · app_state_ma_lnanfragen_sicht : les Anfragen dont il est destinataire
--      (empfaenger, par id ou par nom) — = fuerMitarbeiter, tout statut.
--  ② le Verteiler app_state_ma_projektion reçoit les trois arts, GREFFÉS sur
--    la version en place (pas de copie : d'autres lots y greffent les leurs).
--  ③ app_state_eigen_spec : { "ma": { "projektor": … } } — la Dispo lit la ligne
--    comme avant (sa part est vide : app_state_eigen_lesen rend null pour elle).
--  ④ app_state_ma_leseliste : les trois clés passent de « offen » à « zu » —
--    la ligne entière n'est plus servie à la session Mitarbeiter ; elle lit sa
--    part (app_state_eigen_lesen) et écrit sur elle (app_state_eigen_schreiben :
--    ce qu'elle n'a pas vu reste tel quel, trg_15 juge ensuite comme avant).
--    Les tables miroir (kanal_kv_eintraege, ln_kv_anfragen) suivent
--    app_state_lesbar(quelle) : fermées avec la ligne.
--  ⑤ realtime_thema_lesbar : le topic « sakra_kanal » (signal sans contenu)
--    reste ouvert à la session Mitarbeiter qui lit sa part du canal.
--
-- DÉCISIONS (lot, esprit du Wortlaut, hypothèse la plus sûre) :
--  · Klärung : visible sur une Schicht où le MA a sa cellule, pas au-delà.
--  · Une Anfrage visible par son seul destinataire ; une réclamation
--    d'une autre Baustelle de même nom n'est plus touchée par la session MA
--    (elle reste à l'LN-Management).
--  · Champs du canal hors « messages » : non servis au MA (aucun écran MA ne
--    les lit) ; ils restent dans la ligne (app_state_ma_einblenden).
--
-- NICHT GEÄNDERT : les droits d'écriture (schreibregel, matrice), la lecture
--   Dispo, le contenu des tables miroir.
--
-- Banc : src/__tests__/audit-ln/ln-ma-liest-fremdes-pglite.test.js et
--   ln-l2-eigene-sicht-pglite.test.js (rouges sans cette migration).
--
-- ROLLBACK (rejouable) :
--   update public.app_state_ma_leseliste set regel = 'offen'
--    where muster in ('state:sakrakanal', 'state:lnklaerung', 'state:lnanfragen');
--   delete from public.app_state_eigen_spec
--    where grundschluessel in ('state:sakrakanal', 'state:lnklaerung', 'state:lnanfragen');
--   (les branches greffées et les trois fonctions restent inertes sans spec ;
--    realtime_thema_lesbar : rejouer 20261030040000.)
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public.app_state_ma_sakrakanal_sicht(p_wert jsonb, p_id text, p_name text)
returns jsonb
language plpgsql
immutable
as $$
begin
  if jsonb_typeof(p_wert) is distinct from 'object' then
    return case when p_wert is null then null else '{}'::jsonb end;
  end if;
  return jsonb_build_object('messages', coalesce((
    select jsonb_agg(m.e order by m.n)
      from jsonb_array_elements(case when jsonb_typeof(p_wert -> 'messages') = 'array' then p_wert -> 'messages' else '[]'::jsonb end)
           with ordinality m(e, n),
           lateral (select case when jsonb_typeof(m.e -> 'anListe') = 'array' and jsonb_array_length(m.e -> 'anListe') > 0
                                then m.e -> 'anListe'
                                when jsonb_typeof(m.e -> 'an') = 'object' then jsonb_build_array(m.e -> 'an')
                                else '[]'::jsonb end as ziele) z
     where jsonb_typeof(m.e) = 'object'
       and (jsonb_array_length(z.ziele) = 0
            or public.app_state_ma_ich(m.e, array['vonId'], array['vonName'], p_id, p_name)
            or exists (select 1 from jsonb_array_elements(z.ziele) x
                        where public.app_state_ma_ich(x, array['id'], array['name'], p_id, p_name)))), '[]'::jsonb));
end;
$$;
revoke all on function public.app_state_ma_sakrakanal_sicht(jsonb, text, text) from public, anon, authenticated;

create or replace function public.app_state_ma_lnanfragen_sicht(p_wert jsonb, p_id text, p_name text)
returns jsonb
language plpgsql
immutable
as $$
begin
  if jsonb_typeof(p_wert) is distinct from 'array' then
    return case when p_wert is null then null else '[]'::jsonb end;
  end if;
  return coalesce((
    select jsonb_agg(a.e order by a.n)
      from jsonb_array_elements(p_wert) with ordinality a(e, n)
     where jsonb_typeof(a.e) = 'object' and jsonb_typeof(a.e -> 'empfaenger') = 'array'
       and exists (select 1 from jsonb_array_elements(a.e -> 'empfaenger') x
                    where public.app_state_ma_ich(x, array['id'], array['name'], p_id, p_name))), '[]'::jsonb);
end;
$$;
revoke all on function public.app_state_ma_lnanfragen_sicht(jsonb, text, text) from public, anon, authenticated;

create or replace function public.app_state_ma_lnklaerung_sicht(p_praefix text, p_wert jsonb, p_id text, p_name text)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_tags text[];
begin
  if jsonb_typeof(p_wert) is distinct from 'array' then
    return case when p_wert is null then null else '[]'::jsonb end;
  end if;
  if p_id is null and p_name is null then return '[]'::jsonb; end if;
  v_tags := array(select distinct k.e -> 'ref' ->> 'weekTag' from jsonb_array_elements(p_wert) k(e)
                   where jsonb_typeof(k.e) = 'object' and jsonb_typeof(k.e -> 'ref') = 'object'
                     and coalesce(k.e -> 'ref' ->> 'weekTag', '') <> '');
  if cardinality(v_tags) = 0 then return '[]'::jsonb; end if;
  return coalesce((
    with s as materialized (select distinct z.tag, z.bi, z.d
                              from public.app_state_ma_wochen_zellen(p_praefix, v_tags, p_id, p_name) z where z.eigen)
    select jsonb_agg(k.e order by k.n)
      from jsonb_array_elements(p_wert) with ordinality k(e, n)
     where jsonb_typeof(k.e) = 'object' and jsonb_typeof(k.e -> 'ref') = 'object'
       and (k.e -> 'ref' ->> 'bi') ~ '^\d+$' and (k.e -> 'ref' ->> 'tag') ~ '^\d+$'
       and exists (select 1 from s where s.tag = k.e -> 'ref' ->> 'weekTag'
                                     and s.bi = (k.e -> 'ref' ->> 'bi')::int
                                     and s.d = (k.e -> 'ref' ->> 'tag')::int)), '[]'::jsonb);
end;
$$;
revoke all on function public.app_state_ma_lnklaerung_sicht(text, jsonb, text, text) from public, anon, authenticated;

-- ② LE VERTEILER : trois arts greffés sur la version en place -------------------
do $do$
declare
  v_def text;
  v_alt text := E'    else null end;\n';
  v_neu text;
begin
  if to_regprocedure('public.app_state_ma_projektion(text, text, jsonb)') is null then
    raise notice 'ln-l2 ② : app_state_ma_projektion absente dans ce monde — rien à greffer';
    return;
  end if;
  v_def := pg_get_functiondef('public.app_state_ma_projektion(text, text, jsonb)'::regprocedure);
  if position('app_state_ma_sakrakanal_sicht' in v_def) > 0 then return; end if;   -- rejeu
  if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
    raise exception 'ln-l2 : app_state_ma_projektion — le motif « else null end » n''est pas unique' using errcode = 'P0001';
  end if;
  v_neu := E'    -- LAUF 4 ln-l123 L-2 (06.11.2026)\n'
    || E'    when ''sakrakanal''  then public.app_state_ma_sakrakanal_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)\n'
    || E'    when ''lnklaerung''  then public.app_state_ma_lnklaerung_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name)\n'
    || E'    when ''lnanfragen''  then public.app_state_ma_lnanfragen_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)\n'
    || v_alt;
  execute replace(v_def, v_alt, v_neu);
  execute 'revoke all on function public.app_state_ma_projektion(text, text, jsonb) from public, anon, authenticated';
end
$do$;

-- ③ LA PART (Dispo : la ligne ; MA : ce qui le regarde) -----------------------
-- (③ et ④ : seulement dans un monde qui porte W4 et S1 — un banc qui les omet garde le sien.)
do $do$
begin
  if to_regclass('public.app_state_eigen_spec') is null then
    raise notice 'ln-l2 ③ : app_state_eigen_spec absente — pas de part';
    return;
  end if;
  insert into public.app_state_eigen_spec (grundschluessel, spec, notiz) values
  ('state:sakrakanal', '{"ma": {"projektor": "sakrakanal"}}',
   'LAUF 4 ln-l123 L-2 (20261107192600) : le MA lit les messages du canal entier, les siens et ceux qui le nomment ; ecrit sur sa part (app_state_eigen_schreiben, trg_15 juge).'),
  ('state:lnklaerung', '{"ma": {"projektor": "lnklaerung"}}',
   'LAUF 4 ln-l123 L-2 (20261107192600) : le MA lit les Klaerungen des Schichten ou il a sa cellule.'),
  ('state:lnanfragen', '{"ma": {"projektor": "lnanfragen"}}',
   'LAUF 4 ln-l123 L-2 (20261107192600) : le MA lit les Anfragen dont il est destinataire (fuerMitarbeiter).')
on conflict (grundschluessel) do update set spec = excluded.spec, notiz = excluded.notiz;
end
$do$;

-- ④ LA LIGNE ENTIÈRE N'EST PLUS SERVIE AU MA -----------------------------------
do $do$
begin
  if to_regclass('public.app_state_ma_leseliste') is null then
    raise notice 'ln-l2 ④ : app_state_ma_leseliste absente (monde sans S1) — inchangé';
    return;
  end if;
  insert into public.app_state_ma_leseliste (muster, regel, notiz) values
  ('state:lnanfragen',  'zu', 'LN-Anfragen : la part (app_state_ma_lnanfragen_sicht), pas la ligne. LAUF 4 ln-l123 L-2.'),
  ('state:lnklaerung',  'zu', 'LN-Klärung : la part (app_state_ma_lnklaerung_sicht), pas la ligne. LAUF 4 ln-l123 L-2.'),
  ('state:sakrakanal',  'zu', 'Kanal SAKRA : la part (app_state_ma_sakrakanal_sicht), pas la ligne. LAUF 4 ln-l123 L-2.')
on conflict (muster) do update set regel = excluded.regel, notiz = excluded.notiz;
end
$do$;

-- ⑤ LE SIGNAL DU CANAL (sans contenu) reste au MA qui lit sa part ----------------
do $do$
declare
  v_def text;
  v_alt text := $a$when p_topic = 'sakra_kanal' then public.app_state_lesbar('state:sakrakanal')$a$;
  v_neu text := $a$when p_topic = 'sakra_kanal' then public.app_state_lesbar('state:sakrakanal') or (public.app_state_ma_sitzung() and public.app_state_hat_eigen('state:sakrakanal'))$a$;
begin
  if to_regprocedure('public.realtime_thema_lesbar(text)') is null or to_regprocedure('public.app_state_hat_eigen(text)') is null then
    raise notice 'ln-l2 ⑤ : realtime_thema_lesbar ou app_state_hat_eigen absente — inchangée';
    return;
  end if;
  v_def := pg_get_functiondef('public.realtime_thema_lesbar(text)'::regprocedure);
  if position('app_state_hat_eigen(''state:sakrakanal'')' in v_def) > 0 then return; end if;   -- rejeu
  if position(v_alt in v_def) = 0 then
    raise notice 'ln-l2 ⑤ : realtime_thema_lesbar sans le motif sakra_kanal attendu — inchangée';
    return;
  end if;
  execute replace(v_def, v_alt, v_neu);
  execute 'revoke all on function public.realtime_thema_lesbar(text) from public, anon';
  execute 'grant execute on function public.realtime_thema_lesbar(text) to authenticated';
end
$do$;
