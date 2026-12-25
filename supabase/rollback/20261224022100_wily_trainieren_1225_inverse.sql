-- inverse de 20261224022100_wily_trainieren_1225 : l'état de 20261224013300. Les réponses écrites, les questions nommées par numéro et ce que chacun a appris pour soi disparaissent.
drop function if exists public.wily_lernt_lehren(text, text, text, text, text, text);
drop function if exists public.wily_lernt_vergessen(text);
do $w$
begin
  if to_regclass('public.wily_lernt') is not null and exists (select 1 from information_schema.columns c where c.table_schema = 'public' and c.table_name = 'wily_lernt' and c.column_name = 'antwort') then
    alter table public.wily_lernt drop constraint if exists wily_lernt_gelernt_hat_ziel;
    update public.wily_lernt set stand = 'offen', heisst = null where stand = 'gelernt' and (antwort is not null or heisst ~ '^⇢');
    update public.wily_lernt set vorschlag = null, vorschlag_n = 0 where vorschlag ~ '^⇢';
    alter table public.wily_lernt drop column antwort, drop column kreis, drop column ziel, drop column falsch, drop column falsch_als, drop column vorschlag_antwort, drop column vorschlag_ziel;
    alter table public.wily_lernt add check ((stand = 'gelernt') = (heisst is not null));
  end if;
  if to_regclass('public.tabellen_klassen') is not null then delete from public.tabellen_klassen where tabelle = 'wily_lernt_eigen'; end if;
end
$w$;
drop table if exists public.wily_lernt_eigen;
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
drop function if exists public.wily_lernt_ziel_pruefen(text, text);
drop function if exists public.wily_lernt_antwort_pruefen(text);
drop function if exists public.wily_trainieren_an();
