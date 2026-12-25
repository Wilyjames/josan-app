-- =============================================================================
-- WILY LERNT (A5, 24.12.2026, ordre du Chef par COORD : « apprendre tout seul »)
--   · wily_lernt : les phrases que Wily n'a pas comprises, comptées. SANS COMPTE : ni qui, ni quel appareil. Les noms, jours, nombres et montants sont des
--     jetons (⟦P1⟧, ⟦B1⟧, ⟦K1⟧, ⟦Z1⟧, ⟦N1⟧, ⟦G1⟧) avant l'envoi ; ici on vérifie encore : rien de la santé, aucun nom des Stammdaten, pas d'adresse.
--   · « das heißt … » (heisst) : posé par la Geschäftsführung ou l'Administrator ; toute la firme en profite (wily_lernt_lesen).
--   · wily_lernt_melden(p_satz, p_heisst)   tout compte actif ; p_heisst : le lien que la personne a confirmé, une proposition.
--   · wily_lernt_liste() / wily_lernt_setzen(p_kern, p_heisst, p_stand)   Geschäftsführung et Administrator (zwilling_darf_regeln).
--   Une phrase apprise ne donne aucun droit : Wily la lit ensuite comme si la personne l'avait dite, avec ses droits et son « Ja ».
-- Clé josan:wily_lernt_1224 ; éteinte (≠ « an ») : 55000 partout. Garde : 2 000 lignes ouvertes au plus, 90 jours sans être redites.
-- Inverse : supabase/rollback/20261224013300_wily_lernt_1224_inverse.sql
-- =============================================================================
create table if not exists public.wily_lernt (
  kern       text primary key check (length(kern) between 3 and 200),
  satz       text not null check (length(satz) between 3 and 160),
  profile    text[] not null default '{}',
  anzahl     integer not null default 1 check (anzahl between 1 and 1000000),
  erst       date not null,
  zuletzt    date not null,
  vorschlag  text check (length(vorschlag) <= 160),
  vorschlag_n integer not null default 0 check (vorschlag_n between 0 and 1000000),
  heisst     text check (length(heisst) <= 160),
  stand      text not null default 'offen' check (stand in ('offen', 'gelernt', 'weg')),
  von        uuid,
  am         timestamptz,
  check ((stand = 'gelernt') = (heisst is not null))
);
comment on table public.wily_lernt is
  'A5 (24.12.2026) : Sätze, die Wily nicht verstanden hat, ohne Namen, gezählt, ohne Konto. Nur über RPC. von/am : wer « das heißt » gesetzt hat.';
create index if not exists wily_lernt_stand_idx on public.wily_lernt (stand, anzahl desc);
create index if not exists wily_lernt_von_idx on public.wily_lernt (von) where von is not null;
alter table public.wily_lernt enable row level security;
revoke all on table public.wily_lernt from public, anon, authenticated;
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('wily_lernt', 'betrieb', 'Wily (24.12) : nicht verstandene Sätze ohne Namen, aus dem Betrieb.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;

create or replace function public.wily_lernt_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'josan:wily_lernt_1224' from public.app_config where key = 'read_from'), '') = 'an';
$$;

-- la clé d'une phrase, la même que lernKern (src/lib/assistent/wilyLernt1224.js)
create or replace function public.wily_lernt_kern(p text)
returns text language sql immutable set search_path = '' as $$
  select btrim(regexp_replace(replace(replace(replace(replace(lower(translate(btrim(coalesce(p, '')), 'ÄÖÜ', 'äöü')), 'ä', 'ae'), 'ö', 'oe'), 'ü', 'ue'), 'ß', 'ss'), '[^a-z0-9⟦⟧]+', ' ', 'g'));
$$;

-- '' : la phrase peut se garder ; sinon le motif
create or replace function public.wily_lernt_pruefen(p text)
returns text language plpgsql stable security definer set search_path = '' as $$
declare
  k    text := public.wily_lernt_kern(p);
  sd   jsonb;
  wort text[];
begin
  if length(btrim(coalesce(p, ''))) not between 3 and 160 or k !~ ' ' or p ~ '[\r\n@]' or p ~* 'https?:' then return 'form'; end if;
  if regexp_replace(p, '⟦[A-Z][0-9]{1,3}⟧', '', 'g') ~ '[0-9⟦⟧€]' then return 'zahl'; end if;
  if k ~ '(krank|arzt|aerzt|attest|diagnos|schwanger|mutterschutz|therap|operation|operiert|medikament|unfall|verletz|fieber|corona|covid|grippe|erkaelt|psych|depress|allerg|behinder|alkohol|droge|schmerz|burn ?out|tauglich|klinik|spital|gesundheit|hernie)'
     or k ~ '(^| )(au|reha|blut[a-z]*|impf[a-z]*|g ?(20|25|26|37))( |$)' then return 'gesundheit'; end if;
  begin
    select nullif(s.value, '')::jsonb into sd from public.app_state s where s.key = 'app:stammdaten';
  exception when others then return 'stammdaten';
  end;
  wort := string_to_array(btrim(regexp_replace(k, '⟦[a-z][0-9]{1,3}⟧', ' ', 'g')), ' ');
  if exists (
    select 1 from (
      select m ->> 'name' n from jsonb_array_elements(case when jsonb_typeof(sd -> 'mitarbeiter') = 'array' then sd -> 'mitarbeiter' else '[]'::jsonb end) m
      union all select a.value ->> 'name' from jsonb_each(case when jsonb_typeof(sd -> 'austritte') = 'object' then sd -> 'austritte' else '{}'::jsonb end) a
    ) l, unnest(string_to_array(public.wily_lernt_kern(l.n), ' ')) t
    where length(t) >= 3 and t = any (wort)) then return 'name'; end if;
  return '';
end
$$;

create or replace function public.wily_lernt_melden(p_satz text, p_heisst text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich   uuid := auth.uid();
  heute date := (now() at time zone 'Europe/Berlin')::date;
  s     text := btrim(coalesce(p_satz, ''));
  z     text := nullif(btrim(coalesce(p_heisst, '')), '');
  k     text := public.wily_lernt_kern(p_satz);
  pr    text;
  nein  text;
begin
  select case when p.role = 'disposition' then coalesce(p.drole, 'buero') else 'mitarbeiter' end into pr
    from public.profiles p where p.id = ich and coalesce(p.aktiv, true);
  if ich is null or pr is null then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if not public.wily_lernt_an() then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  nein := public.wily_lernt_pruefen(s);
  if nein <> '' then return jsonb_build_object('ok', false, 'grund', nein); end if;
  if z is not null then
    nein := public.wily_lernt_pruefen(z);
    if nein <> '' then return jsonb_build_object('ok', false, 'grund', nein); end if;
    if public.wily_lernt_kern(z) = k then return jsonb_build_object('ok', false, 'grund', 'gleich'); end if;
  end if;
  delete from public.wily_lernt w where w.stand = 'offen' and w.zuletzt < heute - 90;
  if not exists (select 1 from public.wily_lernt w where w.kern = k)
     and (select count(*) from public.wily_lernt w where w.stand = 'offen') >= 2000 then
    delete from public.wily_lernt w where w.kern in (select o.kern from public.wily_lernt o where o.stand = 'offen' order by o.anzahl, o.zuletzt, o.kern limit 50);
  end if;
  insert into public.wily_lernt as w (kern, satz, profile, anzahl, erst, zuletzt, vorschlag, vorschlag_n)
  values (k, s, array[pr], 1, heute, heute, z, case when z is null then 0 else 1 end)
  on conflict (kern) do update set
    anzahl = least(1000000, w.anzahl + case when z is null then 1 else 0 end), zuletzt = heute,
    profile = case when pr = any (w.profile) then w.profile else w.profile || pr end,
    vorschlag = case when z is null then w.vorschlag when w.vorschlag is null then z when public.wily_lernt_kern(w.vorschlag) <> public.wily_lernt_kern(z) and w.vorschlag_n <= 1 then z else w.vorschlag end,
    vorschlag_n = case when z is null then w.vorschlag_n when w.vorschlag is null then 1 when public.wily_lernt_kern(w.vorschlag) = public.wily_lernt_kern(z) then least(1000000, w.vorschlag_n + 1)
                       when w.vorschlag_n <= 1 then 1 else w.vorschlag_n - 1 end;
  return jsonb_build_object('ok', true);
end
$$;

-- ce que la firme a appris : la phrase et ce qu'elle veut dire, rien d'autre
create or replace function public.wily_lernt_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.profiles p where p.id = auth.uid() and coalesce(p.aktiv, true)) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if not public.wily_lernt_an() then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('kern', w.kern, 'heisst', w.heisst) order by w.kern) from public.wily_lernt w where w.stand = 'gelernt'), '[]'::jsonb);
end
$$;

create or replace function public.wily_lernt_liste()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null or not public.zwilling_darf_regeln(auth.uid()) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if not public.wily_lernt_an() then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  return coalesce((select jsonb_agg(to_jsonb(x) - 'r' order by x.r) from (
    select w.kern, w.satz, w.profile, w.anzahl, w.erst, w.zuletzt, w.vorschlag, w.vorschlag_n, w.heisst, w.stand, w.am,
           row_number() over (order by (w.stand = 'offen') desc, w.anzahl desc, w.zuletzt desc, w.kern) r
      from public.wily_lernt w where w.stand <> 'weg') x where x.r <= 400), '[]'::jsonb);
end
$$;

create or replace function public.wily_lernt_setzen(p_kern text, p_heisst text, p_stand text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  z    text := nullif(btrim(coalesce(p_heisst, '')), '');
  w    public.wily_lernt;
  nein text;
begin
  if auth.uid() is null or not public.zwilling_darf_regeln(auth.uid()) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if not public.wily_lernt_an() then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  if coalesce(p_stand, '') not in ('offen', 'gelernt', 'weg') or (p_stand = 'gelernt') <> (z is not null) then raise exception 'Ungültig' using errcode = '22023'; end if;
  select * into w from public.wily_lernt x where x.kern = p_kern for update;
  if not found then return jsonb_build_object('ok', false, 'grund', 'weg'); end if;
  if z is not null then
    nein := public.wily_lernt_pruefen(z);
    if nein <> '' then return jsonb_build_object('ok', false, 'grund', nein); end if;
    if public.wily_lernt_kern(z) = w.kern then return jsonb_build_object('ok', false, 'grund', 'gleich'); end if;
    if exists (select 1 from regexp_matches(z, '⟦[A-Z][0-9]{1,3}⟧', 'g') m where position(m[1] in w.satz) = 0) then return jsonb_build_object('ok', false, 'grund', 'platz'); end if;
  end if;
  update public.wily_lernt x set stand = p_stand, heisst = z, von = auth.uid(), am = now() where x.kern = p_kern;
  return jsonb_build_object('ok', true, 'vorher', jsonb_build_object('stand', w.stand, 'heisst', w.heisst));
end
$$;

revoke all on function public.wily_lernt_an() from public, anon, authenticated;
revoke all on function public.wily_lernt_kern(text) from public, anon, authenticated;
revoke all on function public.wily_lernt_pruefen(text) from public, anon, authenticated;
revoke all on function public.wily_lernt_melden(text, text) from public, anon;
revoke all on function public.wily_lernt_lesen() from public, anon;
revoke all on function public.wily_lernt_liste() from public, anon;
revoke all on function public.wily_lernt_setzen(text, text, text) from public, anon;
grant execute on function public.wily_lernt_an(), public.wily_lernt_kern(text), public.wily_lernt_pruefen(text) to service_role;
grant execute on function public.wily_lernt_melden(text, text), public.wily_lernt_lesen(), public.wily_lernt_liste(), public.wily_lernt_setzen(text, text, text) to authenticated, service_role;
