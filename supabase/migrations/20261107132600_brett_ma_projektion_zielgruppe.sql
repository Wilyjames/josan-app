-- =============================================================================
-- 20261107132600 · LAUF 4 · lot notation-brett — Z-1 (BLOQUANT droits), Z-2 (mineur).
-- Audit C.aud-doku (origin/coord/audit-dokumente @ aef34a0ac, AUDIT-dokumente.md).
-- =============================================================================
-- CONSTAT
--   Z-1  state:anschlaege est « offen » pour la session Mitarbeiter
--        (app_state_ma_leseliste, 20261103180000 l.131) : un Aushang adressé à la
--        seule Disposition (zielgruppe ["dispo"]) arrivait entier sur le
--        téléphone ; la Zielgruppe n'était filtrée qu'à l'écran
--        (anschlaege/logic.js sichtbarFuer).
--   Z-2  state:anschlag_lesungen idem : le MA lisait toutes les signatures, dont
--        les clés « d:<email> » du bureau.
--
-- LA RÈGLE (le modèle de state:tankbelegzuordnung, 20261103160000)
--   · Les deux clés passent en PART : app_state_eigen_spec {"ma":{"projektor":…}} ;
--     la Dispo lit la ligne comme avant (aucune ligne de Lesematrix : inchangé).
--   · La leseliste MA les ferme en REST (« zu ») : le téléphone lit sa part par
--     app_state_eigen_lesen (client : kvEigen.js EIGEN_SCHLUESSEL).
--   · Projecteur « anschlaege » : les items dont la Zielgruppe vise un
--     Mitarbeiter — absente, « alle », ou contenant alle / mitarbeiter / sakra
--     (même règle que logic.js sichtbarFuer avec leserTokens MA). HYPOTHÈSE
--     notée : « sakra » est rendu à tout Mitarbeiter, comme aujourd'hui — la
--     fonction SAKRA est une affectation de Schicht (lib/lohn.js isSakraEinsatz),
--     pas un attribut du compte ; l'écran filtre ensuite. Les autres champs
--     (rufe) passent tels quels.
--   · Projecteur « anschlag_lesungen » : pour chaque Aushang visible (ci-dessus),
--     SA signature seulement ({} s'il n'a pas signé). Les signatures des
--     autres et les Aushänge invisibles n'arrivent plus.
--   · Écriture : app_state_eigen_schreiben (projektor) fond ce qu'il signe dans
--     la valeur entière (app_state_ma_einblenden : l'objet {} vu garde les
--     signatures des autres) ; trg_15 juge comme avant (sa propre marque).
--   · Le Verteiler app_state_ma_projektion est GREFFÉ (motif « else null end »,
--     comme coord/droits-fuites 20261106120000 ③) : les deux greffes commutent.
--
--   · Legacy state:brett / state:brettack (balayage KV C.aud-droits 29baf9425, point « offen ») :
--     « zu » pour la session Mitarbeiter, sans part. Leur seul lecteur est
--     anschlaege#migriereVomLegacy, qui refuse le compte Mitarbeiter ; App.jsx
--     les charge par `lade` avec un défaut ([] / {}) : une ligne absente ne
--     change rien à l'écran du MA. La Dispo les lit comme avant.
--
-- Bancs : src/__tests__/notation-brett/brett-zielgruppe-rest-pglite.test.js (Z1, Z2
--   rouges sans ce fichier) ; brett-ma-part-pglite.test.js (lecture, signature).
-- ROLLBACK :
--   update public.app_state_ma_leseliste set regel = 'offen' where muster in ('state:anschlaege', 'state:anschlag_lesungen', 'state:brett', 'state:brettack');
--   delete from public.app_state_eigen_spec where grundschluessel in ('state:anschlaege', 'state:anschlag_lesungen');
--   rejouer app_state_ma_projektion de sa dernière définition (sans les deux arts) ;
--   rejouer realtime_thema_lesbar de 20261030040000 ;
--   drop function if exists public.app_state_ma_anschlag_sichtbar(jsonb), public.app_state_ma_anschlaege_sicht(jsonb),
--     public.app_state_ma_lesungen_sicht(text, jsonb, text[]);
-- =============================================================================

create or replace function public.app_state_ma_anschlag_sichtbar(p_a jsonb)
returns boolean
language sql
immutable
set search_path to 'public', 'pg_temp'
as $$
  select case
    when jsonb_typeof(p_a) <> 'object' then false
    when coalesce(jsonb_typeof(p_a -> 'zielgruppe'), 'null') = 'null' then true
    when jsonb_typeof(p_a -> 'zielgruppe') = 'string'
      then (p_a ->> 'zielgruppe') in ('', 'alle', 'mitarbeiter', 'sakra')
    when jsonb_typeof(p_a -> 'zielgruppe') = 'array'
      then exists (select 1 from jsonb_array_elements_text(p_a -> 'zielgruppe') z(t)
                    where z.t in ('alle', 'mitarbeiter', 'sakra'))
    else false end;
$$;
revoke all on function public.app_state_ma_anschlag_sichtbar(jsonb) from public, anon, authenticated;

create or replace function public.app_state_ma_anschlaege_sicht(p_wert jsonb)
returns jsonb
language sql
immutable
set search_path to 'public', 'pg_temp'
as $$
  select case when jsonb_typeof(p_wert) <> 'object' then p_wert
              when jsonb_typeof(p_wert -> 'items') <> 'array' then p_wert
              else p_wert || jsonb_build_object('items', coalesce((
                     select jsonb_agg(i.e order by i.n) from jsonb_array_elements(p_wert -> 'items') with ordinality i(e, n)
                      where public.app_state_ma_anschlag_sichtbar(i.e)), '[]'::jsonb)) end;
$$;
revoke all on function public.app_state_ma_anschlaege_sicht(jsonb) from public, anon, authenticated;

create or replace function public.app_state_ma_lesungen_sicht(p_pf text, p_wert jsonb, p_ids text[])
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_st   jsonb;
  v_ids  text[];
begin
  if jsonb_typeof(p_wert) <> 'object' then return p_wert; end if;
  begin
    select s.value::jsonb into v_st from public.app_state s where s.key = p_pf || 'state:anschlaege';
  exception when others then v_st := null;
  end;
  select coalesce(array_agg(i.e ->> 'id'), '{}') into v_ids
    from jsonb_array_elements(case when jsonb_typeof(v_st -> 'items') = 'array' then v_st -> 'items' else '[]'::jsonb end) i(e)
   where public.app_state_ma_anschlag_sichtbar(i.e) and coalesce(i.e ->> 'id', '') <> '';
  return coalesce((
    select jsonb_object_agg(x.k, case when jsonb_typeof(x.v) = 'object'
                                      then coalesce((select jsonb_object_agg(l.k, l.v) from jsonb_each(x.v) l(k, v)
                                                      where l.k = any (p_ids)), '{}'::jsonb)
                                      else '{}'::jsonb end)
      from jsonb_each(p_wert) x(k, v)
     where x.k = any (v_ids)), '{}'::jsonb);
end;
$$;
revoke all on function public.app_state_ma_lesungen_sicht(text, jsonb, text[]) from public, anon, authenticated;

-- Le Verteiler : deux arts GREFFÉS sur la version en place.
do $do$
declare
  v_def text := pg_get_functiondef('public.app_state_ma_projektion(text, text, jsonb)'::regprocedure);
  v_alt text := E'    else null end;\n';
  v_neu text;
begin
  if position('app_state_ma_anschlaege_sicht' in v_def) > 0 then return; end if;
  if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
    raise exception 'notation-brett : app_state_ma_projektion — le motif « else null end » n''est pas unique' using errcode = 'P0001';
  end if;
  v_neu := E'    -- NOTATION-BRETT Z-1/Z-2 (07.11.2026)\n'
    || E'    when ''anschlaege''        then public.app_state_ma_anschlaege_sicht(p_wert)\n'
    || E'    when ''anschlag_lesungen'' then public.app_state_ma_lesungen_sicht(v_pf, p_wert,\n'
    || E'                                    array_remove(array[v_akte.ma_id], null) || coalesce(public.app_state_eigene_ids(), ''{}''::text[]))\n'
    || v_alt;
  execute replace(v_def, v_alt, v_neu);
end
$do$;
revoke all on function public.app_state_ma_projektion(text, text, jsonb) from public, anon, authenticated;

insert into public.app_state_eigen_spec (grundschluessel, spec, notiz) values
  ('state:anschlaege', '{"ma": {"projektor": "anschlaege"}}',
   'notation-brett 07.11.2026 (20261107132600) : la Dispo lit la ligne ; le MA les Aushaenge de sa Zielgruppe (alle, mitarbeiter, sakra).'),
  ('state:anschlag_lesungen', '{"ma": {"projektor": "anschlag_lesungen"}}',
   'notation-brett 07.11.2026 (20261107132600) : la Dispo lit la ligne ; le MA sa signature, pour les Aushaenge qu''il voit. Ecrit : sa marque (trg_15).')
on conflict (grundschluessel) do update set spec = excluded.spec, notiz = excluded.notiz;

-- La leseliste (S1, 20261103180000) : absente d'un monde qui ne la porte pas (banc « sans S1 ») → rien.
do $do$
begin
  if to_regclass('public.app_state_ma_leseliste') is null then
    raise notice 'notation-brett : app_state_ma_leseliste absente dans ce monde, leseliste inchangée';
    return;
  end if;
  update public.app_state_ma_leseliste
     set regel = 'zu',
         notiz = 'notation-brett 07.11.2026 (20261107132600) : plus en REST ; la part par app_state_eigen_lesen (Zielgruppe, sa signature).'
   where muster in ('state:anschlaege', 'state:anschlag_lesungen');
  update public.app_state_ma_leseliste
     set regel = 'zu',
         notiz = 'notation-brett 07.11.2026 (20261107132600) : legacy, seul lecteur migriereVomLegacy (refuse le MA) ; plus lu par le MA.'
   where muster in ('state:brett', 'state:brettack');
  insert into public.app_state_ma_leseliste (muster, regel, notiz) values
    ('state:anschlag_lesungen', 'zu', 'notation-brett 07.11.2026 (20261107132600) : plus en REST ; la part par app_state_eigen_lesen (sa signature).')
  on conflict (muster) do nothing;
end
$do$;

-- Le topic Broadcast « anschlaege » (EXT-04, 20261030040000) suivait app_state_lesbar('state:anschlaege'),
-- désormais faux pour la session Mitarbeiter : son téléphone ne se rafraîchissait plus. Le signal est vide
-- (« geaendert », sans contenu) ; le MA qui a une PART de la clé s'abonne, il relit ensuite sa part.
-- Dernière définition : 20261030040000 ; seule la ligne « anschlaege » change.
create or replace function public.realtime_thema_lesbar(p_topic text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select case
    when p_topic is null or auth.uid() is null then false
    when p_topic ~ '^chat:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then exists (
      select 1 from public.konversation_teilnehmer t
       where t.konversation_id::text = substr(p_topic, 6) and t.profil_id = auth.uid())
    when p_topic ~ '^chat:[A-Za-z0-9_-]+$' then public.app_state_lesbar('chat:konv:' || substr(p_topic, 6))
    when p_topic ~ '^user:' then substr(p_topic, 6) = auth.uid()::text
    when p_topic = 'anschlaege' then public.app_state_lesbar('state:anschlaege')
                                  or (public.app_state_ma_sitzung()
                                      and public.app_state_eigen_spec_von('state:anschlaege') ? 'ma')   -- notation-brett 07.11
    when p_topic = 'sakra_kanal' then public.app_state_lesbar('state:sakrakanal')
    when p_topic ~ '^plan:[0-9]{4}-[0-9]{2}$' then public.app_state_lesbar('plan:index')
    else false end;
$$;
revoke all on function public.realtime_thema_lesbar(text) from public, anon;
grant execute on function public.realtime_thema_lesbar(text) to authenticated;
