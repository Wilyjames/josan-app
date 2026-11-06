-- =============================================================================
-- LAUF 4 · rappels-push · P4 (06.11.2026, Wilfrid : « ok fait p3 et p4 »)
-- WER HAT PUSH ? — und eine leise Erinnerung an die, die keinen haben.
-- =============================================================================
-- BEFUND (Prod, lesend, 06.11 18:10) : die Push-Kette läuft (push-uhr jede
--  Minute, 36 « gesendet » in 7 Tagen), aber 1 451 Glocken « ohne_abo » :
--  disposition 2 von 29 Konten mit Gerät, mitarbeiter 5 von 82.
--
-- ① public.push_abdeckung() — für den Angemeldeten :
--    { eigen: { geraete, handy } } ; und NUR mit dem Recht 'config.write'
--    (administrator, geschaeftsfuehrung) zusätzlich { alle: { konten, mit_abo, handy, aktiv_30t,
--    aktiv_30t_mit_abo, je_rolle: [...] } }. Nur Zahlen, nie ein Name, nie
--    eine Adresse. « handy » = ein Gerät mit mobilem User-Agent (Android,
--    iPhone, iPad, Mobile) — dafür ist der Push da.
-- ② public.push_abo_erinnern(p_jetzt) — täglich von pg_cron
--    (« push-abo-erinnerung », 37 7 * * * UTC = 08:37 Berlin im Winter) :
--    · MONTAGS (Berliner Tag) : eine Glocke « Benachrichtigungen fehlen auf
--      deinem Handy » an jedes aktive Konto (disposition, mitarbeiter ; kein
--      Testkonto @josan-test.invalid) OHNE Gerät, das sich in den letzten
--      30 Tagen angemeldet hat. Kennung push-fehlt:<ISO-Woche> : höchstens
--      EINE je Woche und Konto.
--    · NIE GEPUSHT, durch Bau : die Zeile wird sofort als zugestellt markiert
--      (push_ergebnis = 'nur_glocke') — die Uhr nimmt sie nie, und sie zählt
--      nicht als « ohne_abo ».
--    · JEDEN TAG : zurückgezogen (nicht gelöscht), sobald das Konto ein
--      Gerät hat, und die der Vorwochen.
--    · Notschalter ohne DDL (wie bestaetigung_erinnern) : app_config
--      read_from["push:abo_erinnerung"] = "aus" → nichts geschrieben, nichts zurückgezogen.
-- Kein Recht für authenticated auf ② ; ① für authenticated.
-- Kein DELETE. Wiederholbar (create or replace, cron.schedule ersetzt).
-- ROLLBACK (nur durch die Koordination) :
--   select cron.unschedule('push-abo-erinnerung');
--   drop function if exists public.push_abo_erinnern(timestamptz);
--   drop function if exists public.push_abdeckung();
--   drop function if exists public.push_abo_ist_handy(text);
-- BANK : src/__tests__/rappels-push/push-abdeckung-pglite.test.js
-- =============================================================================

create or replace function public.push_abo_ist_handy(p_ua text)
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(p_ua, '') ~* '(android|iphone|ipad|mobile)';
$$;
revoke execute on function public.push_abo_ist_handy(text) from public, anon;
grant execute on function public.push_abo_ist_handy(text) to authenticated, service_role;

-- ① ---------------------------------------------------------------------------
create or replace function public.push_abdeckung()
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_eigen jsonb;
  v_alle jsonb := null;
begin
  if v_uid is null then
    raise exception 'push_abdeckung : nicht angemeldet' using errcode = '42501';
  end if;
  select jsonb_build_object('geraete', count(*),
                            'handy', coalesce(bool_or(public.push_abo_ist_handy(s.user_agent)), false))
    into v_eigen
    from public.push_subscriptions s where s.profile_id = v_uid;

  if public.authorize('config.write') then
    with k as (
      select p.role::text as rolle,
             exists (select 1 from public.push_subscriptions s where s.profile_id = p.id) as abo,
             exists (select 1 from public.push_subscriptions s
                      where s.profile_id = p.id and public.push_abo_ist_handy(s.user_agent)) as handy,
             coalesce(nullif(to_jsonb(u) ->> 'last_sign_in_at', '')::timestamptz >= now() - interval '30 days', false) as aktiv30
        from public.profiles p
        left join auth.users u on u.id = p.id
       where coalesce(p.aktiv, true)
         and lower(btrim(coalesce(p.email, ''))) not like '%@josan-test.invalid'
    )
    select jsonb_build_object(
             'konten', count(*),
             'mit_abo', count(*) filter (where abo),
             'handy', count(*) filter (where handy),
             'aktiv_30t', count(*) filter (where aktiv30),
             'aktiv_30t_mit_abo', count(*) filter (where aktiv30 and abo),
             'je_rolle', coalesce((select jsonb_agg(jsonb_build_object('rolle', r.rolle, 'konten', r.n, 'mit_abo', r.a) order by r.rolle)
                                     from (select rolle, count(*) as n, count(*) filter (where abo) as a from k group by rolle) r), '[]'::jsonb))
      into v_alle
      from k;
  end if;

  return jsonb_build_object('eigen', v_eigen, 'alle', v_alle);
end $$;
revoke execute on function public.push_abdeckung() from public, anon;
grant execute on function public.push_abdeckung() to authenticated, service_role;
comment on function public.push_abdeckung() is
  'LAUF 4 · rappels-push P4 (06.11.2026) : eigene Geräte (Anzahl, Handy ja/nein) ; mit config.write (administrator, geschaeftsfuehrung) zusätzlich die Abdeckung aller aktiven Konten (nur Zahlen, ohne Testkonten).';

-- ② ---------------------------------------------------------------------------
create or replace function public.push_abo_erinnern(p_jetzt timestamptz default now())
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_tag date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v_woche text := to_char(v_tag, 'IYYY-"W"IW');
  v_quelle text := 'push-fehlt:' || to_char(v_tag, 'IYYY-"W"IW');
  v_aus boolean := false;
  v_gesetzt int := 0;
  v_zurueck int := 0;
  x record;
begin
  v_aus := coalesce((select c.value ->> 'push:abo_erinnerung' from public.app_config c where c.key = 'read_from'), 'an') = 'aus';
  if coalesce(v_aus, false) then
    return jsonb_build_object('lauf', 'aus');
  end if;

  perform set_config('josan.intern', 'on', true);

  -- Jeden Tag : zurückziehen, sobald ein Gerät da ist, und alles aus Vorwochen.
  update public.notifications n
     set zurueckgezogen_am = p_jetzt
   where n.typ = 'push_fehlt'
     and n.zurueckgezogen_am is null
     and (n.quelle_id is distinct from v_quelle
          or exists (select 1 from public.push_subscriptions s where s.profile_id = n.empfaenger_id));
  get diagnostics v_zurueck = row_count;

  -- Montags : einmal je Woche und Konto.
  if extract(isodow from v_tag) = 1 then
    for x in
      select p.id, p.role::text as rolle
        from public.profiles p
        left join auth.users u on u.id = p.id
       where coalesce(p.aktiv, true)
         and p.role::text in ('disposition', 'mitarbeiter')
         and lower(btrim(coalesce(p.email, ''))) not like '%@josan-test.invalid'
         and coalesce(nullif(to_jsonb(u) ->> 'last_sign_in_at', '')::timestamptz >= p_jetzt - interval '30 days', false)
         and not exists (select 1 from public.push_subscriptions s where s.profile_id = p.id)
         and not exists (select 1 from public.notifications n
                          where n.empfaenger_id = p.id and n.quelle_id = v_quelle)
    loop
      perform public.e6_glocke_setzen('konto:' || x.id, v_quelle, 'push_fehlt', 'info',
        'Benachrichtigungen fehlen auf deinem Handy',
        'Einmal aktivieren — dann kommen Schichten, Nachrichten und Erinnerungen auch bei geschlossener App.',
        case when x.rolle = 'mitarbeiter'
             then jsonb_build_object('tab', 'profil', 'anker', 'ma-profil.benachrichtigungen')
             else jsonb_build_object('view', 'konto', 'anker', 'konto.benachrichtigungen') end,
        jsonb_build_object('woche', v_woche));
      perform set_config('josan.intern', 'on', true);   -- e6_glocke_setzen setzt es zurück
      -- Nie gepusht : sofort als zugestellt markiert (keine Uhr, kein « ohne_abo »).
      update public.notifications n
         set push_gesendet_am = p_jetzt, push_ergebnis = 'nur_glocke'
       where n.empfaenger_id = x.id and n.quelle_id = v_quelle and n.push_gesendet_am is null;
      v_gesetzt := v_gesetzt + 1;
    end loop;
  end if;

  perform set_config('josan.intern', '', true);
  return jsonb_build_object('lauf', 'ok', 'woche', v_woche, 'gesetzt', v_gesetzt, 'zurueckgezogen', v_zurueck);
end $$;
revoke execute on function public.push_abo_erinnern(timestamptz) from public, anon, authenticated;
grant execute on function public.push_abo_erinnern(timestamptz) to service_role;
comment on function public.push_abo_erinnern(timestamptz) is
  'LAUF 4 · rappels-push P4 (06.11.2026) : montags eine Glocke (nie gepusht) an aktive Konten ohne Gerät (30 Tage angemeldet, ohne Testkonten), täglich zurückgezogen sobald ein Gerät da ist. Notschalter read_from["push:abo_erinnerung"]="aus".';

-- Le Takt : seulement là où pg_cron existe (un monde sans pg_cron pose le reste sans erreur).
do $$
begin
  if to_regnamespace('cron') is not null then
    perform cron.schedule('push-abo-erinnerung', '37 7 * * *', 'select public.push_abo_erinnern()');
  else
    raise notice 'rappels-push P4 : pg_cron absent — push-abo-erinnerung non planifié';
  end if;
end $$;
