-- =============================================================================
-- LAUF 4 · rappels-push · P4, Relecture m3 (06.11.2026) — « AKTIV » HEISST AUCH :
-- DIE SITZUNG WIRD ERNEUERT, NICHT NUR : DIE PERSON MELDET SICH AN.
-- =============================================================================
-- BEFUND (Relecture c7f509d98, m3) : 20261106150350 maß « angemeldet in den
--  letzten 30 Tagen » an auth.users.last_sign_in_at. GoTrue (Supabase Auth)
--  setzt diese Spalte bei einer ANMELDUNG (Passwort, OTP, Magic Link), NICHT
--  beim Erneuern der Sitzung per Refresh-Token. Eine installierte App, die
--  wochenlang angemeldet bleibt, sähe nach 30 Tagen « schlafend » aus : keine
--  Erinnerung, obwohl die Person die App täglich öffnet ; und die Zahl
--  « aktiv_30t » der Verwaltung wäre zu klein.
-- DIE ÄNDERUNG : public.push_letzte_aktivitaet(uuid) = das Späteste aus
--  last_sign_in_at und, wo die Tabelle auth.sessions existiert, dem jüngsten
--  refreshed_at / updated_at einer Sitzung (GoTrue schreibt sie bei jeder
--  Erneuerung). Gelesen über to_jsonb : fehlt eine Spalte in einer Fassung
--  von GoTrue, zählt sie nicht, statt zu brechen. push_abdeckung und
--  push_abo_erinnern sind die von 150350, Wort für Wort, bis auf diese Quelle.
-- Wiederholbar. Setzt 20261106150350 voraus (posé : siehe KIT-POSE-150350.md).
-- PRÜFUNG IN DER PROD (lesend, Zahlen) : RAPPELS-PUSH/lecture-m3-aktivitaet.sql.
-- ROLLBACK von P4 VOLLSTÄNDIG (Relecture m4 ; nur durch die Koordination) :
--   RAPPELS-PUSH/rollback-150350.sql — zieht zuerst die gesetzten Glocken
--   push_fehlt ZURÜCK (archiviert, nie gelöscht), dann Takt und Funktionen.
-- BANK : src/__tests__/rappels-push/push-abdeckung-pglite.test.js
-- =============================================================================

create or replace function public.push_letzte_aktivitaet(p_uid uuid)
returns timestamptz
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_anmeldung timestamptz;
  v_sitzung timestamptz;
begin
  select nullif(to_jsonb(u) ->> 'last_sign_in_at', '')::timestamptz into v_anmeldung
    from auth.users u where u.id = p_uid;
  if to_regclass('auth.sessions') is not null then
    execute $q$
      select max(greatest(nullif(to_jsonb(s) ->> 'refreshed_at', '')::timestamptz,
                          nullif(to_jsonb(s) ->> 'updated_at', '')::timestamptz))
        from auth.sessions s where s.user_id = $1
    $q$ into v_sitzung using p_uid;
  end if;
  return greatest(v_anmeldung, v_sitzung);   -- greatest ignoriert NULL
end $$;
revoke execute on function public.push_letzte_aktivitaet(uuid) from public, anon, authenticated;
grant execute on function public.push_letzte_aktivitaet(uuid) to service_role;
comment on function public.push_letzte_aktivitaet(uuid) is
  'LAUF 4 · rappels-push 150351 : letzte Aktivität eines Kontos = max(last_sign_in_at, jüngste Erneuerung einer Sitzung in auth.sessions). Nur Zeit, nie Inhalt.';

-- ① (wie 150350, Quelle der Aktivität ersetzt) ----------------------------------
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
             coalesce(public.push_letzte_aktivitaet(p.id) >= now() - interval '30 days', false) as aktiv30
        from public.profiles p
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
  'LAUF 4 · rappels-push P4 (06.11.2026 ; 150351 : Aktivität = Anmeldung ODER Sitzungs-Erneuerung) : eigene Geräte (Anzahl, Handy ja/nein) ; mit config.write (administrator, geschaeftsfuehrung) zusätzlich die Abdeckung aller aktiven Konten (nur Zahlen, ohne Testkonten).';

-- ② (wie 150350, Quelle der Aktivität ersetzt) ----------------------------------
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
       where coalesce(p.aktiv, true)
         and p.role::text in ('disposition', 'mitarbeiter')
         and lower(btrim(coalesce(p.email, ''))) not like '%@josan-test.invalid'
         and coalesce(public.push_letzte_aktivitaet(p.id) >= p_jetzt - interval '30 days', false)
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
  'LAUF 4 · rappels-push P4 (06.11.2026 ; 150351 : Aktivität = Anmeldung ODER Sitzungs-Erneuerung) : montags eine Glocke (nie gepusht) an aktive Konten ohne Gerät (30 Tage angemeldet, ohne Testkonten), täglich zurückgezogen sobald ein Gerät da ist. Notschalter read_from["push:abo_erinnerung"]="aus".';

