-- 20261223160100 · RECHTE-1223 — der Schirm « Planspiel: Wer darf was? » (/planspiel_freigabe), nur für den Administrator.
-- Baut auf 20261223160000 auf. ① planspiel_freigabe_lesen() : je Profil des Büros die drei Schalter, die Zahl der Konten und die
-- letzten Änderungen. ② planspiel_freigabe_setzen(profil, werte, erwartet) : die drei Schalter eines Profils auf einmal, über
-- rechte_setzen (dieselben Regeln, dieselbe Spur), dazu eine Zeile im Verlauf (wer, wann, vorher, nachher). « Rückgängig » ist
-- derselbe Ruf mit den Werten von vorher ; `erwartet` lehnt ab, wenn inzwischen jemand anderes geändert hat.
-- ③ den Schalter planspiel:rechte_1223 nimmt nur der Administrator oder der Server wieder weg.
-- Keine Zeile wird hier gesät. Wiederholbar. UMKEHR : supabase/rollback/20261223160100_planspiel_freigabe_1223_inverse.sql

create or replace function public.planspiel_freigabe_garde()
returns void language plpgsql stable security definer set search_path = ''
as $f$
begin
  if auth.uid() is null or not ('master' = any (public.zwilling_konto_profile(auth.uid()))) then
    raise exception 'Das stellt nur der Administrator ein.' using errcode = '42501';
  end if;
end
$f$;

create or replace function public.planspiel_freigabe_werte(p_rolle public.rolle)
returns jsonb language sql stable security definer set search_path = ''
as $f$
  select jsonb_build_object('lesen', bool_or(rp.permission = 'planspiel.lesen') is true, 'simulieren', bool_or(rp.permission = 'planspiel.simulieren') is true,
                            'einstellen', bool_or(rp.permission = 'planspiel.einstellen') is true)
    from public.role_permissions rp where rp.rolle = p_rolle and rp.permission like 'planspiel.%';
$f$;

-- die Worte im Verlauf
create or replace function public.planspiel_freigabe_wort(p_w jsonb)
returns text language sql immutable set search_path = ''
as $f$
  select 'Ansehen ' || case when (p_w ->> 'lesen')::boolean then 'an' else 'aus' end || ', Simulieren und übernehmen ' || case when (p_w ->> 'simulieren')::boolean then 'an' else 'aus' end
      || ', Einstellen ' || case when (p_w ->> 'einstellen')::boolean then 'an' else 'aus' end;
$f$;
create or replace function public.planspiel_freigabe_profil(p_profil text)
returns text language sql immutable set search_path = ''
as $f$
  select case p_profil when 'chefin' then 'Geschäftsführung' when 'teamleiter' then 'Teamleiter' when 'einsatzleiter' then 'Einsatzleitung' when 'statistiker' then 'Statistiker'
    when 'kraftstoff' then 'Kraftstoff' when 'fuhrpark' then 'Fuhrpark' when 'verwaltung' then 'Verwaltung' when 'lohn' then 'Lohnbuchhaltung' when 'material' then 'Materialwirtschaft'
    when 'lnb' then 'LN-Management' when 'unterkunft' then 'Unterkunft' when 'fahrgemeinschaft' then 'Fahrgemeinschaft' when 'projektmanager' then 'Projektmanager'
    when 'qm' then 'Qualitätsmanagement' when 'master' then 'Administrator' else 'Unbekanntes Profil' end;
$f$;

create or replace function public.planspiel_freigabe_lesen()
returns jsonb language plpgsql stable security definer set search_path = ''
as $f$
begin
  perform public.planspiel_freigabe_garde();
  return jsonb_build_object(
    'an', public.planspiel_rechte_an(),
    'profile', (select jsonb_agg(jsonb_build_object('profil', u.p, 'werte', public.planspiel_freigabe_werte(public.rolle_aus_drole('disposition', u.p)),
                  'konten', (select count(*) from public.profiles x where x.role = 'disposition' and coalesce(x.aktiv, true) and (x.drole = u.p or u.p = any (coalesce(x.droles, '{}'::text[]))))) order by u.o)
                  from unnest(public.zwilling_buero_profile()) with ordinality u(p, o)),
    'verlauf', coalesce((select jsonb_agg(jsonb_build_object('id', e.id, 'am', e.erstellt, 'wer', e.wer, 'profil', e.profil, 'vorher', e.vorher, 'nachher', e.nachher) order by e.id desc)
                  from (select l.id, l.am as erstellt, coalesce(l.akteur_name, 'Unbekannt') as wer, l.payload ->> 'profil' as profil, l.payload -> 'vorher' as vorher, l.payload -> 'nachher' as nachher
                          from public.event_log l where l.typ = 'stammdaten.planspiel_freigabe_geaendert' order by l.id desc limit 10) e), '[]'::jsonb));
end
$f$;

create or replace function public.planspiel_freigabe_setzen(p_profil text, p_werte jsonb, p_erwartet jsonb default null)
returns jsonb language plpgsql security definer set search_path = ''
as $f$
declare
  v_rolle public.rolle;
  v_alt jsonb;
  v_neu jsonb;
  v_name text;
begin
  perform public.planspiel_freigabe_garde();
  if p_profil is null or not (p_profil = any (public.zwilling_buero_profile())) then
    raise exception 'Unbekanntes Profil' using errcode = '22023';
  end if;
  if p_profil = 'master' then
    raise exception 'Der Administrator darf immer alles.' using errcode = '42501';
  end if;
  if jsonb_typeof(p_werte) is distinct from 'object' or jsonb_typeof(p_werte -> 'lesen') is distinct from 'boolean'
     or jsonb_typeof(p_werte -> 'simulieren') is distinct from 'boolean' or jsonb_typeof(p_werte -> 'einstellen') is distinct from 'boolean' then
    raise exception 'Drei Angaben fehlen: ansehen, simulieren, einstellen' using errcode = '22023';
  end if;
  v_rolle := public.rolle_aus_drole('disposition', p_profil);
  perform pg_advisory_xact_lock(hashtext('planspiel_freigabe'));
  v_alt := public.planspiel_freigabe_werte(v_rolle);
  if p_erwartet is not null and p_erwartet <> v_alt then
    raise exception 'Inzwischen hat jemand anderes geändert. Bitte neu laden.' using errcode = 'PT409';
  end if;
  -- wer simuliert oder einstellt, muss sehen ; wer nicht sieht, tut auch nichts
  v_neu := jsonb_build_object('lesen', (p_werte ->> 'lesen')::boolean,
                              'simulieren', (p_werte ->> 'lesen')::boolean and (p_werte ->> 'simulieren')::boolean,
                              'einstellen', (p_werte ->> 'lesen')::boolean and (p_werte ->> 'einstellen')::boolean);
  if v_neu = v_alt then
    return jsonb_build_object('profil', p_profil, 'vorher', v_alt, 'nachher', v_alt, 'geaendert', false);
  end if;
  perform public.rechte_setzen((select jsonb_agg(jsonb_build_object('rolle', v_rolle, 'recht', 'planspiel.' || k.key, 'an', k.value))
                                  from jsonb_each(v_neu) k where v_alt -> k.key <> k.value));
  select coalesce(nullif(btrim(p.name), ''), nullif(initcap(regexp_replace(split_part(coalesce(p.email, ''), '@', 1), '[._-]+', ' ', 'g')), ''), 'Administrator') into v_name from public.profiles p where p.id = auth.uid();
  perform public.verlauf_schreiben(p_aktion => 'planspiel_freigabe_geaendert', p_domaene => 'stammdaten', p_akteur_name => v_name, p_rolle => 'administrator', p_ref => 'Planspiel: ' || public.planspiel_freigabe_profil(p_profil),
    p_vorher => public.planspiel_freigabe_wort(v_alt), p_nachher => public.planspiel_freigabe_wort(v_neu), p_details => jsonb_build_object('profil', p_profil, 'vorher', v_alt, 'nachher', v_neu));
  return jsonb_build_object('profil', p_profil, 'vorher', v_alt, 'nachher', v_neu, 'geaendert', true);
end
$f$;

create or replace function public.planspiel_schalter_wache()
returns trigger language plpgsql security definer set search_path = ''
as $f$
begin
  if auth.uid() is not null and not ('master' = any (public.zwilling_konto_profile(auth.uid()))) then
    raise exception 'Das stellt nur der Administrator ein.' using errcode = '42501';
  end if;
  return new;
end
$f$;
drop trigger if exists trg_10_planspiel_schalter on public.app_config;
create trigger trg_10_planspiel_schalter before update on public.app_config for each row
  when (old.key = 'read_from' and (new.key is distinct from old.key or (new.value ->> 'planspiel:rechte_1223') is distinct from (old.value ->> 'planspiel:rechte_1223')))
  execute function public.planspiel_schalter_wache();

revoke all on function public.planspiel_freigabe_garde(), public.planspiel_freigabe_werte(public.rolle), public.planspiel_schalter_wache(),
  public.planspiel_freigabe_wort(jsonb), public.planspiel_freigabe_profil(text),
  public.planspiel_freigabe_lesen(), public.planspiel_freigabe_setzen(text, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.planspiel_freigabe_lesen(), public.planspiel_freigabe_setzen(text, jsonb, jsonb) to authenticated;
