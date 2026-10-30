-- =============================================================================
-- K1-RECHTE-27 · 30.10.2026 — C1.b « retire » (Inhaber, QCM 30.10. ; Koordinator
-- #43 6527959803, ausdrückliche Liste) : 20261029180800 (« MA mit Dispo-Marke »)
-- KOMMT AUF DAS VERHALTEN VOM 27.10. ZURÜCK.
-- =============================================================================
-- Der Koordinator nennt drei Wachen der MA-Projektion : 180600, 180700 und
-- 180800 ; « für diese Wachen kommt das Verhalten vom 27.10. zurück ».
-- 180800 ließ vier Funktionen die Marke `drole` eines Kontos mit
-- role = 'mitarbeiter' NICHT lesen. Hier lesen sie sie wieder wie am 27.10. —
-- die vier Fassungen davor (Logik wörtlich ; Kommentare im Körper weggelassen) :
--   app_state_drole           ← 20261016090000_bugs947_001_app_state_rechte_serverseitig.sql
--   eigene_meldungs_kanaele   ← 20260912200000_chat_notif_dateien_je_zeile.sql
--   glocke_empfaenger         ← 20261022223000_sim5_push_zustellung_zaehlt_und_nennt.sql
--   glocke_profile_des_kontos ← 20261029130200_r33_lesestand_je_profil.sql
--
-- FOLGE (bewusst, im RENDU genannt) : ein MA-Konto MIT Dispo-Marke (Befund Q4 c,
-- z. B. drole = qm) liest wieder « dispo:<marke> » und wird von der
-- Schreibmatrix wie diese Marke beurteilt — so wie am 27.10. (auch die fünf
-- Schlüssel von 180800 ①–③). Ein MA-Konto OHNE Marke ändert sich nicht.
-- Eigene Datei, damit sie allein abwählbar ist (MONTAGE / Koordinator).
-- Kein Recht, keine Rechtezeile, keine Rolle im Code. create or replace : die
-- Rechte der Funktionen bleiben. Wiederholbar.
--
-- ROLLBACK : die vier Fassungen aus 20261029180800_r35_ma_konto_ohne_dispo_marke.sql
--   neu einspielen.
-- Bänke : src/__tests__/rechte/zurueck-auf-27-10-entscheide-pglite.test.js (⑧),
--   src/__tests__/w4/r35-ma-mit-drole-pglite.test.js.
-- =============================================================================

create or replace function public.app_state_drole()
returns text
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select nullif(btrim(coalesce(p.drole, '')), '')
    from public.profiles p
   where p.id = auth.uid()
   limit 1;
$$;

create or replace function public.eigene_meldungs_kanaele()
returns text[]
language sql stable
security definer set search_path = public, pg_temp
as $$
  select coalesce(array_agg(distinct k), '{}'::text[])
  from (
    select 'konto:' || lower(p.email) as k from public.profiles p
      where p.id = auth.uid() and p.email is not null
    union all
    select 'dispo:' || d from public.profiles p,
      unnest(array[p.drole] || coalesce(p.droles, '{}')) as t(d)
      where p.id = auth.uid() and d is not null and d <> ''
    union all
    select 'ma:' || m.source_key from public.profiles p
      join public.mitarbeiter m on m.id = p.mitarbeiter_uuid
      where p.id = auth.uid() and m.source_key is not null
    union all
    select 'global'
  ) s
$$;

create or replace function public.glocke_empfaenger(p_an text)
returns setof uuid
language sql stable
security definer set search_path = public, pg_temp
as $$
  select p.id from public.profiles p
   where p.aktiv
     and case
       when p_an like 'konto:%' and substr(p_an, 7) <> '' then
         p.id::text = substr(p_an, 7)
       when p_an = 'ma:*' then
         p.role = 'mitarbeiter'
       when p_an like 'ma:%' then
         p.mitarbeiter_id = substr(p_an, 4) and substr(p_an, 4) <> ''
       when p_an = 'dispo' then
         p.role = 'disposition'
       when p_an like 'dispo:%' and substr(p_an, 7) <> '' then
         p.drole = substr(p_an, 7) or substr(p_an, 7) = any (coalesce(p.droles, '{}'))
         or p.drole = 'master' or 'master' = any (coalesce(p.droles, '{}'))
       else false
     end
$$;

create or replace function public.glocke_profile_des_kontos(p_uid uuid)
returns text[]
language sql stable
security definer set search_path = public, pg_temp
as $$
  select coalesce(array_agg(distinct k), '{}'::text[])
  from (
    select 'dispo:' || d as k from public.profiles p,
      unnest(array[p.drole] || coalesce(p.droles, '{}')) as t(d)
      where p.id = p_uid and d is not null and d <> ''
    union all
    select 'ma:' || coalesce(nullif(p.mitarbeiter_id, ''), m.source_key) from public.profiles p
      left join public.mitarbeiter m on m.id = p.mitarbeiter_uuid
      where p.id = p_uid and coalesce(nullif(p.mitarbeiter_id, ''), m.source_key) is not null
  ) s
$$;
