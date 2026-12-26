-- =============================================================================
-- 20261226010600_traeger_dazu_1226.sql — MA-TELEFON (26.12.2026, numéro de COORD). Deux distributions du 25.12 ne cherchaient que le profil PRINCIPAL :
-- le Träger choisi (zwilling_profil_traeger) et le deuxième profil n'y entraient pas. On AJOUTE, on ne retire personne :
--   · zwilling_gespraech_oeffnen (022700) : entrent aussi dans le groupe les comptes de zwilling_hauptprofil_konten — la règle de la maison (13.12) :
--     Träger choisi, sinon profil principal, sinon deuxième profil. Ouvrir ou rejoindre : aussi qui porte le service en deuxième profil, ou en est le Träger choisi.
--   · tagesbericht_frist_erinnern_1225 (019200) : la cloche « Überfällige Fristen im Büro » va aussi au Träger de la Geschäftsführung ;
--     à côté de sa propre cloche « Überfällige Frist » (une source à lui, « …:leitung »), retirée s'il ne l'est plus.
-- Un compte éteint et un Testkonto n'entrent pas (team_dispo_konto). GARDE : le corps vivant doit être celui de 019200 / 022700, sinon tout s'arrête.
-- Aucune table, aucune clé, aucune ligne : les conversations déjà ouvertes ne changent pas, leur Träger peut maintenant les rejoindre.
-- PAIE : aucun lien. Rejouable. INVERSE : supabase/rollback/20261226010600_traeger_dazu_1226_inverse.sql · BANC : src/__tests__/traeger-dazu-1226/traeger-dazu-pglite.test.js
-- =============================================================================
-- ① la cloche de la Geschäftsführung --------------------------------------------------------------------------------
do $mig$
declare s record; v text;
begin
  for s in select * from (values
    ('public.tagesbericht_frist_glocke_1225(uuid, text, text, boolean, boolean, text)', 'ea21af03919a1940f4fe176bc88c093b', '9600af18c829b1a502036b932ff5308b'),
    ('public.tagesbericht_frist_erinnern_1225(date)', '6d23550eabf3a9fe69d4b95dee5ea31e', 'a73b5f10ca1f5554a0c4dae45a41924b')) x(sig, alt, neu) loop
    if to_regprocedure(s.sig) is null then raise notice '010600 : % absente — rien', s.sig; return; end if;
    select md5(replace(p.prosrc, chr(13), '')) into v from pg_catalog.pg_proc p where p.oid = to_regprocedure(s.sig);
    if v not in (s.alt, s.neu) then raise exception '010600 : le corps vivant de % n''est pas celui attendu (%) — rien n''est changé', s.sig, v using errcode = 'P0001'; end if;
  end loop;
  execute $f$
create or replace function public.tagesbericht_frist_glocke_1225(p_profil uuid, p_titel text, p_text text, p_senden boolean, p_erneut boolean, p_ansicht text default 'tagesbericht')
returns text language plpgsql volatile security definer set search_path = '' as $$
declare
  v_quelle constant text := 'tagesbericht:frist-ueberfaellig' || case when p_ansicht = 'tagesberichte_team:traeger' then ':leitung' else '' end;   -- 20261226010600 : le Träger a sa propre cloche, à côté de la sienne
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
                                     jsonb_build_object('view', split_part(p_ansicht, ':', 1)), v_quelle, null, false);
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
  v_intern text := coalesce(current_setting('josan.intern', true), '');
  v_dazu uuid[];   -- 20261226010600 : ce que le Träger choisi (ou le deuxième profil) ajoute à la Geschäftsführung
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
  -- 20261226010600 : en plus, qui porte la Geschäftsführung sans l'avoir en profil principal ; jamais un compte éteint ni un Testkonto
  select coalesce(array_agg(p.id order by p.id), '{}'::uuid[]) into v_dazu from public.profiles p
   where p.id = any (public.zwilling_hauptprofil_konten('chefin')) and p.drole is distinct from 'chefin' and public.team_dispo_konto(p.id);
  if exists (select 1 from public.notifications n where n.quelle_id = 'tagesbericht:frist-ueberfaellig:leitung' and n.zurueckgezogen_am is null and n.empfaenger_id <> all (v_dazu)) then
    perform set_config('josan.intern', 'on', true);
    update public.notifications n set zurueckgezogen_am = now() where n.quelle_id = 'tagesbericht:frist-ueberfaellig:leitung' and n.zurueckgezogen_am is null and n.empfaenger_id <> all (v_dazu);
    perform set_config('josan.intern', v_intern, true);
  end if;
  for s in select x.id from unnest(v_dazu) x(id) loop
    v_r := public.tagesbericht_frist_glocke_1225(s.id, 'Überfällige Fristen im Büro', v_leitung, true, extract(isodow from v_heute) = 1, 'tagesberichte_team:traeger');
    v_n := v_n || jsonb_build_object('leitung_' || v_r, coalesce((v_n ->> ('leitung_' || v_r))::int, 0) + 1);
  end loop;
  return jsonb_build_object('lauf', 'getan') || v_n;
end;
$$
$f$;
end
$mig$;

-- ② la conversation d'un problème ----------------------------------------------------------------------------------
do $mig$
declare s record; v text;
begin
  for s in select * from (values
    ('public.zwilling_gespraech_oeffnen(text, text, text[])', 'bba2674cd2911ab6838b15638670fa69', 'dfce524f5c34fdcc401a7b721e79117a')) x(sig, alt, neu) loop
    if to_regprocedure(s.sig) is null then raise notice '010600 : % absente — rien', s.sig; return; end if;
    select md5(replace(p.prosrc, chr(13), '')) into v from pg_catalog.pg_proc p where p.oid = to_regprocedure(s.sig);
    if v not in (s.alt, s.neu) then raise exception '010600 : le corps vivant de % n''est pas celui attendu (%) — rien n''est changé', s.sig, v using errcode = 'P0001'; end if;
  end loop;
  execute $f$
-- à qui appartient un problème, au-delà du profil principal : un de ses profils (deuxième compris) ou un Träger choisi. Question de DROIT, n'adresse rien.
create or replace function public.zwilling_gespraech_gehoert_1226(p_uid uuid, p_dienste text[])
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(public.zwilling_konto_profile(p_uid) && (p_dienste || array['master', 'chefin']), false)
      or exists (select 1 from unnest(p_dienste) d where p_uid = any (public.zwilling_hauptprofil_konten(d)));
$$
$f$;
  execute $f$
revoke all on function public.zwilling_gespraech_gehoert_1226(uuid, text[]) from public, anon, authenticated
$f$;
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
    if not (v_d = any (v_l) or v_d in ('master', 'chefin') or public.zwilling_gespraech_gehoert_1226(ich, v_l)) then raise exception 'Dieses Gespräch führen andere Dienste' using errcode = '42501'; end if;
    insert into public.team_gruppen (name, typ, erstellt_von) values (v_n, 'projekt', ich) returning id into z.gruppe;
    insert into public.team_gruppen_mitglieder (gruppe, profil, verwalter) values (z.gruppe, ich, true);
    insert into public.team_gruppen_mitglieder (gruppe, profil)
      select z.gruppe, p.id from public.profiles p where p.id <> ich and public.team_dispo_konto(p.id)
         and (p.drole = any (v_l) or p.id in (select k from unnest(v_l) d cross join lateral unnest(public.zwilling_hauptprofil_konten(d)) k)) on conflict do nothing;
    insert into public.zwilling_gespraeche (schluessel, gruppe, dienste, erstellt_von) values (v_k, z.gruppe, v_l, ich) returning * into z;
    neu := true;
  else
    if not (v_d = any (z.dienste) or v_d in ('master', 'chefin') or public.team_gruppe_mitglied(z.gruppe, ich) or public.zwilling_gespraech_gehoert_1226(ich, z.dienste)) then raise exception 'Dieses Gespräch führen andere Dienste' using errcode = '42501'; end if;
    insert into public.team_gruppen_mitglieder (gruppe, profil) values (z.gruppe, ich)
      on conflict (gruppe, profil) do update set ausgetreten_am = null, verwalter = false, seit = now() where public.team_gruppen_mitglieder.ausgetreten_am is not null;
  end if;
  return jsonb_build_object('faden', 'g:' || z.gruppe::text, 'neu', neu, 'dienste', to_jsonb(z.dienste));
end $$
$f$;
end
$mig$;
