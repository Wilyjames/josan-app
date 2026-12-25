-- =============================================================================
-- 20261224022100_wily_trainieren_1225 · ZWILLING-SMART-4 (25.12.2026) · après 20261224013300_wily_lernt_1224
-- ORDRE DU CHEF, 25.12. 15:15 : « Il faut l'entraîner. À chaque fois, il faut l'entraîner, lui dire comment il doit répondre. »
-- AVANT : seules les phrases PAS comprises s'apprennent, et seule l'Administration en profite tout de suite. MAINTENANT :
--   · wily_lernt_lehren(…) : sous chaque réponse, « Falsch verstanden? » → une question ou un ordre du catalogue (heisst), ou une réponse écrite (antwort).
--       Geschäftsführung, Administrator (zwilling_darf_regeln) : pour toute la firme, tout de suite. Les autres : pour eux seuls (wily_lernt_eigen), et proposé.
--   · sans cible : la phrase est seulement comptée comme mal comprise (falsch, falsch_als = la classe lue à tort, sans contenu).
--   · une réponse écrite ne porte ni chiffre, ni nom, ni santé, ni adresse ; `heisst` peut alors nommer la question qui lit le chiffre.
--   · kreis : une réponse écrite vaut pour tous, ou seulement pour le bureau.
-- INCHANGÉ : une phrase apprise ne donne aucun droit ; elle est lue comme si la personne l'avait dite, avec ses droits et son « Ja ».
-- Clé josan:wily_trainieren_1225, en plus de josan:wily_lernt_1224 ; éteinte : 55000 pour les portes neuves, et wily_lernt_lesen rend ce qu'il rendait.
-- Inverse : supabase/rollback/20261224022100_wily_trainieren_1225_inverse.sql
-- =============================================================================
alter table public.wily_lernt
  add column if not exists antwort text check (length(antwort) <= 400),
  add column if not exists kreis text not null default 'alle' check (kreis in ('alle', 'buero')),
  add column if not exists ziel text check (ziel ~ '^[a-zA-Z0-9_:-]{1,60}$'),
  add column if not exists falsch integer not null default 0 check (falsch between 0 and 1000000),
  add column if not exists falsch_als text check (falsch_als ~ '^[a-zA-Z0-9_:-]{1,60}$'),
  add column if not exists vorschlag_antwort text check (length(vorschlag_antwort) <= 400),
  add column if not exists vorschlag_ziel text check (vorschlag_ziel ~ '^[a-zA-Z0-9_:-]{1,60}$');
do $c$
declare n text;
begin
  for n in select c.conname from pg_catalog.pg_constraint c where c.conrelid = 'public.wily_lernt'::regclass and c.contype = 'c'
            and pg_get_constraintdef(c.oid) ~ 'stand' and pg_get_constraintdef(c.oid) ~ 'heisst' and c.conname <> 'wily_lernt_gelernt_hat_ziel' loop
    execute format('alter table public.wily_lernt drop constraint %I', n);
  end loop;
  if not exists (select 1 from pg_catalog.pg_constraint c where c.conrelid = 'public.wily_lernt'::regclass and c.conname = 'wily_lernt_gelernt_hat_ziel') then
    alter table public.wily_lernt add constraint wily_lernt_gelernt_hat_ziel check ((stand = 'gelernt') = (heisst is not null or antwort is not null));
  end if;
end
$c$;

create table if not exists public.wily_lernt_eigen (
  konto   uuid not null references public.profiles (id) on delete cascade,
  kern    text not null check (length(kern) between 3 and 200),
  satz    text not null check (length(satz) between 3 and 160),
  heisst  text check (length(heisst) <= 160),
  antwort text check (length(antwort) <= 400),
  am      timestamptz not null default now(),
  primary key (konto, kern),
  check (heisst is not null or antwort is not null)
);
comment on table public.wily_lernt_eigen is
  'ZWILLING-SMART-4 (25.12.2026) : was eine Person Wily für sich beigebracht hat, ohne Namen anderer. Nur über RPC, nur für das eigene Konto ; höchstens 200 Sätze ; geht mit dem Konto.';
alter table public.wily_lernt_eigen enable row level security;
revoke all on table public.wily_lernt_eigen from public, anon, authenticated;
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('wily_lernt_eigen', 'betrieb', 'Wily (25.12) : eigene gelernte Sätze je Konto, ohne Namen, aus dem Betrieb.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;

create or replace function public.wily_trainieren_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select public.wily_lernt_an() and coalesce((select value ->> 'josan:wily_trainieren_1225' from public.app_config where key = 'read_from'), '') = 'an';
$$;

-- « das heißt » : une question du catalogue par son numéro (« ⇢plan-f1 »), ou une phrase sans nom ni chiffre. '' : bon ; sinon le motif
create or replace function public.wily_lernt_ziel_pruefen(p text, p_satz text)
returns text language plpgsql stable security definer set search_path = '' as $$
declare nein text;
begin
  if p ~ '^⇢[a-z]{1,8}-f[0-9]{1,3}( [a-z]{1,40})?$' then return ''; end if;
  nein := public.wily_lernt_pruefen(p);
  if nein <> '' then return nein; end if;
  if public.wily_lernt_kern(p) = public.wily_lernt_kern(p_satz) then return 'gleich'; end if;
  if exists (select 1 from regexp_matches(p, '⟦[A-Z][0-9]{1,3}⟧', 'g') m where position(m[1] in p_satz) = 0) then return 'platz'; end if;
  return '';
end
$$;

-- une réponse écrite : jugée morceau par morceau par la garde des phrases (nom, santé, chiffre, adresse), donc jamais une deuxième règle
create or replace function public.wily_lernt_antwort_pruefen(p text)
returns text language plpgsql stable security definer set search_path = '' as $$
declare t text := btrim(regexp_replace(coalesce(p, ''), '\s+', ' ', 'g')); w text[]; i integer := 1; nein text;
begin
  if length(t) not between 8 and 400 or t !~ ' ' then return 'form'; end if;
  if t ~ '⟦|⟧|⇢' then return 'form'; end if;
  w := string_to_array(t, ' ');
  while i <= array_length(w, 1) loop   -- fenêtres de dix mots qui se recouvrent : un mot composé coupé en deux ne passe pas entre deux morceaux
    nein := public.wily_lernt_pruefen('x ' || left(array_to_string(w[i:i + 9], ' '), 150));
    if nein <> '' then return nein; end if;
    i := i + 8;
  end loop;
  return '';
end
$$;

create or replace function public.wily_lernt_lehren(p_satz text, p_heisst text default null, p_antwort text default null, p_ziel text default null, p_als text default null, p_kreis text default 'alle')
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich   uuid := auth.uid();
  heute date := (now() at time zone 'Europe/Berlin')::date;
  s     text := btrim(coalesce(p_satz, ''));
  h     text := nullif(btrim(coalesce(p_heisst, '')), '');
  a     text := nullif(btrim(regexp_replace(coalesce(p_antwort, ''), '\s+', ' ', 'g')), '');
  zi    text := case when p_ziel ~ '^[a-zA-Z0-9_:-]{1,60}$' then p_ziel end;
  als   text := case when p_als ~ '^[a-zA-Z0-9_:-]{1,60}$' then p_als end;
  k     text := public.wily_lernt_kern(p_satz);
  pr    text;
  nein  text;
  alle  boolean;
begin
  select case when p.role = 'disposition' then coalesce(p.drole, 'buero') else 'mitarbeiter' end into pr
    from public.profiles p where p.id = ich and coalesce(p.aktiv, true);
  if ich is null or pr is null then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if not public.wily_trainieren_an() then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  if coalesce(p_kreis, 'alle') not in ('alle', 'buero') then raise exception 'Ungültig' using errcode = '22023'; end if;
  nein := public.wily_lernt_pruefen(s);
  if nein <> '' then return jsonb_build_object('ok', false, 'grund', nein); end if;
  if h is not null then nein := public.wily_lernt_ziel_pruefen(h, s); if nein <> '' then return jsonb_build_object('ok', false, 'grund', nein); end if; end if;
  if a is not null then nein := public.wily_lernt_antwort_pruefen(a); if nein <> '' then return jsonb_build_object('ok', false, 'grund', nein, 'wo', 'antwort'); end if; end if;
  if not exists (select 1 from public.wily_lernt w where w.kern = k)
     and (select count(*) from public.wily_lernt w where w.stand = 'offen') >= 2000 then
    delete from public.wily_lernt w where w.kern in (select o.kern from public.wily_lernt o where o.stand = 'offen' order by o.anzahl + o.falsch, o.zuletzt, o.kern limit 50);
  end if;
  insert into public.wily_lernt as w (kern, satz, profile, anzahl, erst, zuletzt, falsch, falsch_als)
  values (k, s, array[pr], 1, heute, heute, case when als is null then 0 else 1 end, als)
  on conflict (kern) do update set zuletzt = heute, profile = case when pr = any (w.profile) then w.profile else w.profile || pr end,
    falsch = least(1000000, w.falsch + case when als is null then 0 else 1 end), falsch_als = coalesce(als, w.falsch_als);
  if h is null and a is null then return jsonb_build_object('ok', true, 'gezaehlt', true); end if;
  alle := public.zwilling_darf_regeln(ich);
  if alle then
    update public.wily_lernt w set stand = 'gelernt', heisst = h, antwort = a, ziel = zi, kreis = coalesce(p_kreis, 'alle'), von = ich, am = now() where w.kern = k;
    delete from public.wily_lernt_eigen e where e.konto = ich and e.kern = k;
  else
    insert into public.wily_lernt_eigen as e (konto, kern, satz, heisst, antwort) values (ich, k, s, h, a)
      on conflict (konto, kern) do update set satz = s, heisst = h, antwort = a, am = now();
    delete from public.wily_lernt_eigen e where e.konto = ich and e.kern in (select o.kern from public.wily_lernt_eigen o where o.konto = ich order by o.am desc, o.kern offset 200);
    -- la même voix qu'un « Ja, merk dir das » : pareil, elle compte ; autre, elle ne remplace qu'un avis faible
    update public.wily_lernt w set
      vorschlag_n = case when g.gleich then least(1000000, w.vorschlag_n + 1) when w.vorschlag_n <= 1 then 1 else w.vorschlag_n - 1 end,
      vorschlag = case when g.gleich or w.vorschlag_n > 1 then w.vorschlag else h end,
      vorschlag_antwort = case when g.gleich or w.vorschlag_n > 1 then w.vorschlag_antwort else a end,
      vorschlag_ziel = case when g.gleich or w.vorschlag_n > 1 then w.vorschlag_ziel else zi end
      from (select public.wily_lernt_kern(coalesce(x.vorschlag, '')) = public.wily_lernt_kern(coalesce(h, '')) and coalesce(x.vorschlag_antwort, '') = coalesce(a, '') as gleich
              from public.wily_lernt x where x.kern = k) g
     where w.kern = k;
  end if;
  return jsonb_build_object('ok', true, 'alle', alle);
end
$$;

-- ce que j'ai appris à Wily pour moi, repris
create or replace function public.wily_lernt_vergessen(p_kern text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare n integer;
begin
  if not exists (select 1 from public.profiles p where p.id = auth.uid() and coalesce(p.aktiv, true)) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if not public.wily_trainieren_an() then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  delete from public.wily_lernt_eigen e where e.konto = auth.uid() and e.kern = p_kern;
  get diagnostics n = row_count;
  return jsonb_build_object('ok', n > 0);
end
$$;

-- la firme, puis ce que je lui ai appris moi-même (la dernière ligne d'une phrase vaut)
create or replace function public.wily_lernt_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare buero boolean; neu boolean := public.wily_trainieren_an();
begin
  select p.role = 'disposition' into buero from public.profiles p where p.id = auth.uid() and coalesce(p.aktiv, true);
  if buero is null then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if not public.wily_lernt_an() then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  if not neu then
    return coalesce((select jsonb_agg(jsonb_build_object('kern', w.kern, 'heisst', w.heisst) order by w.kern) from public.wily_lernt w where w.stand = 'gelernt' and w.antwort is null and w.heisst !~ '^⇢'), '[]'::jsonb);
  end if;
  return coalesce((select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('kern', x.kern, 'heisst', x.heisst, 'antwort', x.antwort, 'eigen', nullif(x.eigen, false))) order by x.eigen, x.kern) from (
    select w.kern, w.heisst, w.antwort, false as eigen from public.wily_lernt w where w.stand = 'gelernt' and (buero or w.kreis = 'alle')
    union all select e.kern, e.heisst, e.antwort, true from public.wily_lernt_eigen e where e.konto = auth.uid()) x), '[]'::jsonb);
end
$$;

create or replace function public.wily_lernt_liste()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null or not public.zwilling_darf_regeln(auth.uid()) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if not public.wily_lernt_an() then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  return coalesce((select jsonb_agg(to_jsonb(x) - 'r' order by x.r) from (
    select w.kern, w.satz, w.profile, w.anzahl, w.erst, w.zuletzt, w.vorschlag, w.vorschlag_n, w.heisst, w.stand, w.am, w.antwort, w.kreis, w.ziel, w.falsch, w.falsch_als, w.vorschlag_antwort, w.vorschlag_ziel,
           row_number() over (order by (w.stand = 'offen') desc, w.anzahl + w.falsch desc, w.zuletzt desc, w.kern) r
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
  if z is not null then nein := public.wily_lernt_ziel_pruefen(z, w.satz); if nein <> '' then return jsonb_build_object('ok', false, 'grund', nein); end if; end if;
  update public.wily_lernt x set stand = p_stand, heisst = z, antwort = null, ziel = null, kreis = 'alle', von = auth.uid(), am = now() where x.kern = p_kern;
  return jsonb_build_object('ok', true, 'vorher', jsonb_build_object('stand', w.stand, 'heisst', w.heisst) || case when w.antwort is null then '{}'::jsonb else jsonb_build_object('antwort', w.antwort) end);
end
$$;

revoke all on function public.wily_trainieren_an() from public, anon, authenticated;
revoke all on function public.wily_lernt_ziel_pruefen(text, text) from public, anon, authenticated;
revoke all on function public.wily_lernt_antwort_pruefen(text) from public, anon, authenticated;
revoke all on function public.wily_lernt_lehren(text, text, text, text, text, text) from public, anon;
revoke all on function public.wily_lernt_vergessen(text) from public, anon;
grant execute on function public.wily_trainieren_an(), public.wily_lernt_ziel_pruefen(text, text), public.wily_lernt_antwort_pruefen(text) to service_role;
grant execute on function public.wily_lernt_lehren(text, text, text, text, text, text), public.wily_lernt_vergessen(text) to authenticated, service_role;
