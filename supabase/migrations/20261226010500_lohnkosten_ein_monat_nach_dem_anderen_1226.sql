-- =============================================================================
-- 20261226010500 · FONCTIONS-1 (26.12.2026, demande de COORD) — LES LOHNKOSTEN DU SERVEUR : UN MOIS APRÈS L'AUTRE, ET UN ÉTAT QUI SE LIT.
-- CONSTAT ① (production, 26.12. à 00:00 Berlin, quatre 546) : à minuit tous les mois deviennent dus et l'horloge en lançait QUATRE d'un coup.
--   Au banc, 100 personnes : un seul mois prend 1 à 3 secondes de calcul et 200 Mo et plus ; quatre ensemble dépassent la limite.
--   Un appel tué n'écrivait rien : la reprise venait dix minutes plus tard, mais personne ne lisait qu'il était tombé.
-- CONSTAT ② (test, quatre 500 par heure) : un mois refusé revenait tous les dix à quinze minutes, sans fin.
-- ICI :
--  ① l'horloge (toutes les 5 minutes, inchangée) appelle UN mois, et aucun tant qu'un appel de moins de 3 minutes n'a pas répondu ;
--  ② lohnkosten_server_weiter : la fonction qui finit un mois appelle le suivant tout de suite. Sans elle (fonction pas encore déployée), l'horloge suffit ;
--  ③ un appel sans réponse après 3 minutes est écrit à son mois (`fehler`) ;
--  ④ un mois qui échoue attend de plus en plus : 10, 20, 40 minutes … 6 heures au plus. Son plan change (ou, pour ce mois et le précédent,
--     une source) : tout de suite. `versuche` = essais échoués d'affilée, `naechster_versuch` = le prochain. Un calcul réussi efface tout.
-- Aucune donnée touchée, aucun droit pour un compte de l'app. Rejouable.
-- RETOUR : supabase/rollback/20261226010500_lohnkosten_ein_monat_nach_dem_anderen_1226_inverse.sql. Banc : src/__tests__/z2-1224/lohnkosten-nacheinander-1226-pglite.test.js.
-- =============================================================================
alter table public.lohnkosten_server_monate add column if not exists versuche int not null default 0, add column if not exists stand_versuch text, add column if not exists naechster_versuch timestamptz;
comment on column public.lohnkosten_server_monate.versuche is 'Vergebliche Aufrufe hintereinander ; 0 = der letzte ist gelungen.';
comment on column public.lohnkosten_server_monate.naechster_versuch is 'Nach einem Fehler : frühestens dann wieder, ausser Plan oder Quellen ändern sich vorher.';

-- Nach dem n-ten vergeblichen Aufruf : 10, 20, 40 … Minuten, höchstens 6 Stunden.
create or replace function public.lohnkosten_server_pause(p_versuche int)
returns interval language sql immutable set search_path = '' as $$
  select least(interval '6 hours', interval '10 minutes' * power(2, least(greatest(coalesce(p_versuche, 1), 1), 10) - 1))
$$;
-- Woraus ein Versuch rechnet : der Plan des Monats ; für diesen und den vorigen auch die Quellen (die übrigen prüfen sie alle 6 Stunden).
create or replace function public.lohnkosten_server_stand_versuch(p_monat text, p_nah boolean)
returns text language sql stable security definer set search_path = '' as $$
  select public.lohnkosten_server_stand_plan(p_monat) || case when p_nah then ':' || public.lohnkosten_server_stand_quellen() else '' end
$$;
create or replace function public.lohnkosten_server_nah(p_monat text, p_jetzt timestamptz)
returns boolean language sql immutable set search_path = '' as $$
  select p_monat between to_char((p_jetzt at time zone 'Europe/Berlin')::date - interval '1 month', 'YYYY-MM') and to_char((p_jetzt at time zone 'Europe/Berlin')::date, 'YYYY-MM')
$$;

-- Wie 20261224009300, dazu die Pause eines Monats, dessen letzter Aufruf scheiterte ; solche Monate halten die anderen nicht auf (zuletzt).
create or replace function public.lohnkosten_server_faellig(p_jetzt timestamptz default now())
returns setof text language sql stable security definer set search_path = '' as $$
  with h as (select (p_jetzt at time zone 'Europe/Berlin')::date as heute, public.lohnkosten_server_stand_quellen() as q),
  s as (select x as monat, public.lohnkosten_server_nah(x, p_jetzt) as nah,
               abs(extract(epoch from ((x || '-15')::date - h.heute) * interval '1 day')) as fern, h.heute, h.q
          from h, public.lohnkosten_server_monate_soll((p_jetzt at time zone 'Europe/Berlin')::date) x)
  select s.monat from s left join public.lohnkosten_server_monate m on m.monat = s.monat
   where (m.aufgerufen_am is null or m.aufgerufen_am <= p_jetzt - interval '10 minutes')
     and (m.gerechnet_am is null
       or (m.gerechnet_am at time zone 'Europe/Berlin')::date < s.heute
       or (m.gerechnet_am <= p_jetzt - interval '10 minutes' and (m.stand_plan is distinct from public.lohnkosten_server_stand_plan(s.monat) or public.lohnkosten_server_fremd(s.monat, m.gerechnet_am)))
       or (m.gerechnet_am <= p_jetzt - (case when s.nah then interval '10 minutes' else interval '6 hours' end) and m.stand_quellen is distinct from s.q))
     and (m.naechster_versuch is null or m.naechster_versuch <= p_jetzt or m.gerechnet_am >= m.aufgerufen_am
       or m.stand_versuch is distinct from public.lohnkosten_server_stand_versuch(s.monat, s.nah))
   order by coalesce(m.versuche > 1 and (m.gerechnet_am is null or m.gerechnet_am < m.aufgerufen_am), false), s.nah desc, s.fern, s.monat
$$;

create or replace function public.lohnkosten_server_ticken()
returns text language plpgsql volatile security definer set search_path = '' as $$
declare
  u public.lohnkosten_server_uhr; v_url text; v_schluessel text; v_monat text; v_grund text;
begin
  select * into u from public.lohnkosten_server_uhr where id = 1 for update skip locked;
  if not found then return 'laeuft'; end if;
  -- ③ ein Aufruf ohne Antwort : von der Plattform beendet, oder nie angekommen
  update public.lohnkosten_server_monate set fehler = 'Keine Antwort (Rechenzeit, Speicher oder Netz)', fehler_am = now()
   where aufgerufen_am <= now() - interval '3 minutes' and (gerechnet_am is null or gerechnet_am < aufgerufen_am) and (fehler_am is null or fehler_am < aufgerufen_am);
  v_url := u.edge_url;
  if v_url is null and to_regclass('public.tagesbericht_netz_uhr') is not null then
    execute 'select regexp_replace(edge_url, ''/netz-vorschlaege$'', ''/lohnkosten-rechnen'') from public.tagesbericht_netz_uhr where id = 1' into v_url;
  end if;
  if v_url is null then v_grund := 'url_fehlt';
  elsif to_regprocedure('net.http_post(text,jsonb,jsonb,jsonb,integer)') is null then v_grund := 'pg_net_fehlt';
  else
    if to_regclass('vault.decrypted_secrets') is not null then
      execute 'select s.decrypted_secret from vault.decrypted_secrets s where s.name = any ($1) order by array_position($1, s.name) limit 1' into v_schluessel
        using array['lohnkosten_rechnen_schluessel', 'netz_vorschlaege_schluessel']::text[];
    end if;
    if v_schluessel is null then v_grund := 'schluessel_fehlt'; end if;
  end if;
  -- ① einer nach dem anderen
  if v_grund is null and exists (select 1 from public.lohnkosten_server_monate m where m.aufgerufen_am > now() - interval '3 minutes'
       and (m.gerechnet_am is null or m.gerechnet_am < m.aufgerufen_am) and (m.fehler_am is null or m.fehler_am < m.aufgerufen_am)) then v_grund := 'rechnet'; end if;
  if v_grund is null then
    select f into v_monat from public.lohnkosten_server_faellig() f limit 1;
    if v_monat is null then v_grund := 'nichts';
    else
      insert into public.lohnkosten_server_monate as m (monat, aufgerufen_am, versuche, stand_versuch, naechster_versuch)
        values (v_monat, now(), 1, public.lohnkosten_server_stand_versuch(v_monat, public.lohnkosten_server_nah(v_monat, now())), now() + public.lohnkosten_server_pause(1))
        on conflict (monat) do update set aufgerufen_am = excluded.aufgerufen_am, stand_versuch = excluded.stand_versuch,
          versuche = case when m.gerechnet_am >= m.aufgerufen_am or m.stand_versuch is distinct from excluded.stand_versuch then 1 else m.versuche + 1 end,
          naechster_versuch = now() + public.lohnkosten_server_pause(case when m.gerechnet_am >= m.aufgerufen_am or m.stand_versuch is distinct from excluded.stand_versuch then 1 else m.versuche + 1 end);
      execute 'select net.http_post(url := $1, body := $2, headers := $3, timeout_milliseconds := $4)'
        using v_url, jsonb_build_object('monat', v_monat), jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || v_schluessel), 120000;
      v_grund := 'aufgerufen';
    end if;
  end if;
  update public.lohnkosten_server_uhr set letzter_tick = now(), letzter_grund = v_grund where id = 1;
  return v_grund;
end $$;

-- ④ gelungen : keine vergeblichen Versuche mehr (ablegen bleibt, wie es ist).
create or replace function public.lohnkosten_server_gelungen()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.versuche := 0; new.naechster_versuch := null; return new;
end $$;
drop trigger if exists lohnkosten_server_gelungen on public.lohnkosten_server_monate;
create trigger lohnkosten_server_gelungen before update of gerechnet_am on public.lohnkosten_server_monate
  for each row when (new.gerechnet_am is distinct from old.gerechnet_am) execute function public.lohnkosten_server_gelungen();

-- ② die Funktion ist mit einem Monat fertig : der nächste, jetzt.
create or replace function public.lohnkosten_server_weiter()
returns text language sql volatile security definer set search_path = '' as $$ select public.lohnkosten_server_ticken() $$;

revoke all on function public.lohnkosten_server_pause(int), public.lohnkosten_server_stand_versuch(text, boolean), public.lohnkosten_server_nah(text, timestamptz),
  public.lohnkosten_server_faellig(timestamptz), public.lohnkosten_server_ticken(), public.lohnkosten_server_gelungen(), public.lohnkosten_server_weiter() from public, anon, authenticated;
grant execute on function public.lohnkosten_server_weiter() to service_role;
