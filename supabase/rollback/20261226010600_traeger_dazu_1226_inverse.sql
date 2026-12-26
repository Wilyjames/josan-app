-- Inverse de 20261226010600_traeger_dazu_1226.sql : les trois corps de 20261224019200 et 20261224022700, à l'octet. Les cloches du Träger encore vivantes sont retirées
-- (jamais effacées) ; les membres déjà entrés dans un groupe y restent. Rejouable.
do $weg$
declare v_intern text := coalesce(current_setting('josan.intern', true), '');
begin
  perform set_config('josan.intern', 'on', true);
  update public.notifications set zurueckgezogen_am = now() where quelle_id = 'tagesbericht:frist-ueberfaellig:leitung' and zurueckgezogen_am is null;
  perform set_config('josan.intern', v_intern, true);
end $weg$;

do $mig$
declare s record; v text;
begin
  for s in select * from (values
    ('public.tagesbericht_frist_glocke_1225(uuid, text, text, boolean, boolean, text)', 'ea21af03919a1940f4fe176bc88c093b', '9600af18c829b1a502036b932ff5308b'),
    ('public.tagesbericht_frist_erinnern_1225(date)', '6d23550eabf3a9fe69d4b95dee5ea31e', 'a73b5f10ca1f5554a0c4dae45a41924b')) x(sig, alt, neu) loop
    if to_regprocedure(s.sig) is null then raise notice '010600 inverse : % absente — rien', s.sig; return; end if;
    select md5(replace(p.prosrc, chr(13), '')) into v from pg_catalog.pg_proc p where p.oid = to_regprocedure(s.sig);
    if v not in (s.alt, s.neu) then raise exception '010600 inverse : le corps vivant de % n''est pas celui attendu (%) — rien n''est changé', s.sig, v using errcode = 'P0001'; end if;
  end loop;
  execute $f$
create or replace function public.tagesbericht_frist_glocke_1225(p_profil uuid, p_titel text, p_text text, p_senden boolean, p_erneut boolean, p_ansicht text default 'tagesbericht')
returns text language plpgsql volatile security definer set search_path = '' as $$
declare
  v_quelle constant text := 'tagesbericht:frist-ueberfaellig';
  v_intern text := coalesce(current_setting('josan.intern', true), '');
  alt public.notifications;
begin
  select * into alt from public.notifications n where n.empfaenger_id = p_profil and n.quelle_id = v_quelle;
  if p_text is null then
    if alt.id is null or alt.zurueckgezogen_am is not null then return 'nichts'; end if;
    perform set_config('josan.intern', 'on', true);
    update public.notifications n set zurueckgezogen_am = now() where n.id = alt.id;
    perform set_config('josan.intern', v_intern, true);
    return 'zurueckgezogen';
  end if;
  if not p_senden then
    if alt.id is null or alt.zurueckgezogen_am is not null or alt.text = p_text then return 'nichts'; end if;
    perform set_config('josan.intern', 'on', true);
    update public.notifications n set text = p_text where n.id = alt.id;
    perform set_config('josan.intern', v_intern, true);
    return 'nachgezogen';
  end if;
  if alt.id is not null and alt.zurueckgezogen_am is null and split_part(alt.text, ' · erneut ', 1) = p_text then
    if alt.gelesen_am is null or not p_erneut then return 'unveraendert'; end if;
    p_text := p_text || ' · erneut ' || to_char(now() at time zone 'Europe/Berlin', 'DD.MM.');
  end if;
  perform public.notification_upsert(p_profil, 'tagesbericht_erinnerung', 'wichtig'::public.notification_prioritaet, p_titel, p_text,
                                     jsonb_build_object('view', p_ansicht), v_quelle, null, false);
  return 'gesendet';
end;
$$
$f$;
  execute $f$
create or replace function public.tagesbericht_frist_erinnern_1225(p_heute date default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_heute date := coalesce(p_heute, public.tagesbericht_heute());
  v_n jsonb := '{}'::jsonb;
  v_leitung text;
  v_r text;
  s record;
begin
  if not public.tagesbericht_frist_erinnern_an_1225() then return jsonb_build_object('lauf', 'aus'); end if;
  if extract(isodow from v_heute) >= 6 or v_heute = any (coalesce(public.tagesbericht_feiertage_rp(extract(year from v_heute)::int), '{}'::date[])) then
    return jsonb_build_object('lauf', 'kein_werktag');
  end if;
  for s in
    select p.id from public.profiles p
     where p.role = 'disposition' and coalesce(p.aktiv, true) and p.drole is distinct from 'chefin' and not public.tagesbericht_abwesend_am(p.id, v_heute)
       and (p.id in (select x.traeger from public.tagesbericht_fristen_ueberfaellig_1225(v_heute) x)
            or exists (select 1 from public.notifications n where n.empfaenger_id = p.id and n.quelle_id = 'tagesbericht:frist-ueberfaellig' and n.zurueckgezogen_am is null))
  loop
    v_r := public.tagesbericht_frist_glocke_1225(s.id, 'Überfällige Frist', public.tagesbericht_frist_text_1225(s.id, v_heute), true, extract(isodow from v_heute) = 1);
    v_n := v_n || jsonb_build_object(v_r, coalesce((v_n ->> v_r)::int, 0) + 1);
  end loop;
  -- la Geschäftsführung : la fonction et le nombre, jamais la personne
  select 'Seit mindestens drei Werktagen offen oder ohne zuständige Person: ' || string_agg(y.funktion || ' (' || y.n || ')', ', ' order by y.funktion) || '.' into v_leitung
    from (select x.funktion, count(*) n from public.tagesbericht_fristen_ueberfaellig_1225(v_heute) x where x.traeger is null or x.werktage >= 3 group by x.funktion) y;
  for s in select p.id from public.profiles p where p.role = 'disposition' and coalesce(p.aktiv, true) and p.drole = 'chefin' loop
    v_r := public.tagesbericht_frist_glocke_1225(s.id, 'Überfällige Fristen im Büro', v_leitung, true, extract(isodow from v_heute) = 1, 'tagesberichte_team');
    v_n := v_n || jsonb_build_object('leitung_' || v_r, coalesce((v_n ->> ('leitung_' || v_r))::int, 0) + 1);
  end loop;
  return jsonb_build_object('lauf', 'getan') || v_n;
end;
$$
$f$;
end
$mig$;

do $mig$
declare s record; v text;
begin
  for s in select * from (values
    ('public.zwilling_gespraech_oeffnen(text, text, text[])', 'bba2674cd2911ab6838b15638670fa69', 'dfce524f5c34fdcc401a7b721e79117a')) x(sig, alt, neu) loop
    if to_regprocedure(s.sig) is null then raise notice '010600 inverse : % absente — rien', s.sig; return; end if;
    select md5(replace(p.prosrc, chr(13), '')) into v from pg_catalog.pg_proc p where p.oid = to_regprocedure(s.sig);
    if v not in (s.alt, s.neu) then raise exception '010600 inverse : le corps vivant de % n''est pas celui attendu (%) — rien n''est changé', s.sig, v using errcode = 'P0001'; end if;
  end loop;
  execute $f$
create or replace function public.zwilling_gespraech_oeffnen(p_schluessel text, p_name text, p_dienste text[])
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich  uuid := auth.uid();
  v_d  text;
  v_n  text := left(regexp_replace(btrim(coalesce(p_name, '')), '\s+', ' ', 'g'), 80);
  v_k  text := btrim(coalesce(p_schluessel, ''));
  v_l  text[];
  z    public.zwilling_gespraeche;
  neu  boolean := false;
begin
  if ich is null or not public.team_dispo_konto(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if not public.zwilling_blockaden_schalter('zwilling:team_1225') then raise exception 'Gespräche zu einem Problem sind ausgeschaltet' using errcode = '0A000'; end if;
  if char_length(v_k) not between 3 and 300 then raise exception 'Problem ohne Kennung' using errcode = '22023'; end if;
  select btrim(coalesce(p.drole, '')) into v_d from public.profiles p where p.id = ich;
  perform pg_advisory_xact_lock(hashtext('zwilling_gespraech'), hashtext(v_k));   -- deux personnes au même instant : un seul groupe
  select * into z from public.zwilling_gespraeche g where g.schluessel = v_k;
  if z.schluessel is null then
    select array_agg(distinct x) into v_l from unnest(coalesce(p_dienste, '{}')) x where x ~ '^[a-z_]{2,40}$';
    if v_l is null then raise exception 'Kein Dienst genannt' using errcode = '22023'; end if;
    if v_n = '' then raise exception 'Name fehlt' using errcode = '22023'; end if;
    if not (v_d = any (v_l) or v_d in ('master', 'chefin')) then raise exception 'Dieses Gespräch führen andere Dienste' using errcode = '42501'; end if;
    insert into public.team_gruppen (name, typ, erstellt_von) values (v_n, 'projekt', ich) returning id into z.gruppe;
    insert into public.team_gruppen_mitglieder (gruppe, profil, verwalter) values (z.gruppe, ich, true);
    insert into public.team_gruppen_mitglieder (gruppe, profil)
      select z.gruppe, p.id from public.profiles p where p.id <> ich and p.drole = any (v_l) and public.team_dispo_konto(p.id) on conflict do nothing;
    insert into public.zwilling_gespraeche (schluessel, gruppe, dienste, erstellt_von) values (v_k, z.gruppe, v_l, ich) returning * into z;
    neu := true;
  else
    if not (v_d = any (z.dienste) or v_d in ('master', 'chefin') or public.team_gruppe_mitglied(z.gruppe, ich)) then raise exception 'Dieses Gespräch führen andere Dienste' using errcode = '42501'; end if;
    insert into public.team_gruppen_mitglieder (gruppe, profil) values (z.gruppe, ich)
      on conflict (gruppe, profil) do update set ausgetreten_am = null, verwalter = false, seit = now() where public.team_gruppen_mitglieder.ausgetreten_am is not null;
  end if;
  return jsonb_build_object('faden', 'g:' || z.gruppe::text, 'neu', neu, 'dienste', to_jsonb(z.dienste));
end $$
$f$;
end
$mig$;

drop function if exists public.zwilling_gespraech_gehoert_1226(uuid, text[]);
