-- stubs d'essai (inventés) : ce que les 5 migrations trouvent en prod
create table public.notifications(id uuid primary key);
create table public.app_state_schreibmatrix(grundschluessel text, bereich text, primary key (grundschluessel, bereich));
create table public.app_state_bereich_standard(bereich text, drole text, primary key (bereich, drole));
create table public.dokumente_wache_probe(key text primary key, value jsonb);
create function public.app_state_ma_projektion(p_k text, p_art text, p_wert jsonb) returns jsonb language plpgsql security definer set search_path = public, pg_temp as $f$
begin
  return case p_art
    when 'x' then p_wert
    else null end;
end $f$;
create function public.app_state_ma_einblenden(p_voll jsonb, p_sicht jsonb, p_neu jsonb) returns jsonb language plpgsql as $f$
declare aus jsonb;
begin
    if jsonb_array_length(p_voll) = jsonb_array_length(p_sicht) and jsonb_array_length(p_sicht) = jsonb_array_length(p_neu) then
      return p_neu;
    end if;
  return p_voll;
end $f$;
create function public.app_state_ma_verborgen(v_gk text) returns boolean language sql as $f$ select v_gk in ('state:unterkunft', 'state:hinweise', 'state:x') $f$;
create function public.lohndroits_kraftstoff_konto_garde() returns trigger language plpgsql as $f$ begin return new; end $f$;
create function public.lohndroits_lohnabzug_monat_garde() returns trigger language plpgsql as $f$ begin return new; end $f$;
create trigger trg_17_lohndroits_kraftstoff_konto before update on public.app_state for each row execute function public.lohndroits_kraftstoff_konto_garde();
create trigger trg_17_lohndroits_lohnabzug_monat before update on public.app_state for each row execute function public.lohndroits_lohnabzug_monat_garde();
create function public.dokumente_probe_wachen_angleichen() returns void language plpgsql as $f$
declare r record; v_def text;
begin
  for r in select t.tgname from pg_trigger t where t.tgrelid = 'public.dokumente_wache_probe'::regclass and not t.tgisinternal loop
    execute format('drop trigger if exists %I on public.dokumente_wache_probe', r.tgname); end loop;
  for r in select t.tgname, pg_get_triggerdef(t.oid) d from pg_trigger t where t.tgrelid = 'public.app_state'::regclass and not t.tgisinternal and t.tgenabled <> 'D'
       and (t.tgtype & 1) = 1 and (t.tgtype & 2) = 2 and (t.tgtype & 16) = 16 order by t.tgname loop
    v_def := regexp_replace(r.d, '^CREATE TRIGGER (\S+) BEFORE .*? ON public\.app_state ', 'CREATE TRIGGER probe_\1 BEFORE UPDATE ON public.dokumente_wache_probe ');
    execute v_def; end loop;
end $f$;
