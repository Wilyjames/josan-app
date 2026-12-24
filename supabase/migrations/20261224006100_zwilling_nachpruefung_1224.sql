-- =============================================================================
-- 20261224006100 · Z0 (24.12.2026, demande de COORD) — LE SERVEUR REJUGE LUI-MÊME LES FAITS DU KOMPASS ET FERME CEUX QUI NE SONT PLUS VRAIS.
-- ÉCRITE SEULEMENT : COORD la pose et allume la clé.
--
-- CONSTAT (production, 24.12.) : la règle traeger_ohne_recht corrigée à 14:50 ne trouve plus aucun cas, ses 7 lignes restent ouvertes ; 13 « Rechnung fehlt »
--   ne sont plus redits depuis un jour. Un fait du Kompass ne se ferme que si le navigateur d'un de ses témoins revient.
-- ICI, toutes les cinq minutes, quatre juges, et rien d'autre ne se ferme :
--   « server »  traeger_ohne_recht   : le calcul de n3_traeger_ohne_recht() est refait ici ; le corps de cette fonction a changé (md5) → on ne ferme rien.
--   « server »  abwesenheit_offen    : plus aucune demande Urlaub/Krank à décider dans state:antraege ; une valeur illisible → on ne ferme rien.
--   « gemessen » rechnung_fehlt, lohn_ist_abweichung : un TITULAIRE du fait a mesuré la règle entière et ne l'a pas redit.
--   « gemessen » nachweis_laeuft_ab  : chaque profil n'en voit qu'une partie → le témoin récent a au moins les mêmes profils que CHAQUE témoin muet.
--   « gemessen » veut dire : au moins 45 minutes après la dernière fois où le fait a été dit, dans une séance ouverte depuis au moins 10 minutes (les
--   semaines du plan arrivent l'une après l'autre), et tous les témoins du fait sont muets depuis 45 minutes (même règle que 20261223146000).
--   Un navigateur ne publie une règle que si sa source a répondu en entier (zustand.js : messungAus, nichtAllesGeladen). Personne n'a mesuré : rien ne se ferme.
-- CE QUI NE CHANGE PAS : aucune fonction existante n'est redéfinie. Aucun fait n'est ouvert, aucune cloche, aucun envoi, aucun droit. Un fait fermé reste écrit
--   (ende = nicht_mehr_gemeldet, daten.abschluss) ; un navigateur qui le mesure encore le rouvre à son prochain passage.
-- CLÉ : zwilling:nachpruefung_1224 (read_from), AUS par défaut : rien n'est noté, rien n'est fermé. Il faut aussi concept:v2_ueberwachung_1218 (le pouls).
-- COMBIEN, AVANT : scripts/z0-nachpruefung/zaehlen.sql (lecture seule, avant la pose) ; après : select * from zwilling_nachpruefung_faelle().
-- INVERSE : supabase/rollback/20261224006100_zwilling_nachpruefung_1224_inverse.sql · BANC : src/__tests__/z0-nachpruefung-1224/nachpruefung-pglite.test.js
-- =============================================================================
create table if not exists public.zwilling_regel_zeuge (
  regel     text not null,
  profil_id uuid not null,
  seit      timestamptz not null default now(),   -- début de la séance (sans trou de plus de 45 minutes)
  zuletzt   timestamptz not null default now(),
  primary key (regel, profil_id)
);
comment on table public.zwilling_regel_zeuge is 'Z0 (24.12.2026) : wann ein Konto eine Regel zuletzt vollständig gemessen hat. Nur über Trigger.';
alter table public.zwilling_regel_zeuge enable row level security;
revoke all on table public.zwilling_regel_zeuge from public, anon, authenticated;
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('zwilling_regel_zeuge', 'betrieb', 'Z0 (24.12.) : letzter Durchgang je Regel und Konto, wie zwilling_zeuge; bildet sich beim nächsten Durchlauf neu.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;

create or replace function public.zwilling_nachpruefung_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'zwilling:nachpruefung_1224' from public.app_config where key = 'read_from'), '') = 'an';
$$;

-- ① qui a mesuré quoi : le pouls écrit par zwilling_fakten_melden, avec le compte (une ligne par règle et par compte)
create or replace function public.zwilling_regel_zeuge_merken()
returns trigger language plpgsql security definer set search_path = '' as $$
declare ich uuid := auth.uid();
begin
  if ich is null or not public.zwilling_nachpruefung_an() then return null; end if;
  insert into public.zwilling_regel_zeuge as z (regel, profil_id, seit, zuletzt)
  select n.herkunft, ich, now(), now() from neu n
   where n.quelle = 'kompass' and n.herkunft in ('rechnung_fehlt', 'lohn_ist_abweichung', 'nachweis_laeuft_ab') order by n.herkunft
  on conflict (regel, profil_id) do update set seit = case when z.zuletzt < now() - interval '45 minutes' then now() else z.seit end, zuletzt = now();
  return null;
end;
$$;
drop trigger if exists zwilling_regel_zeuge_neu_trg on public.zwilling_melde_puls;
create trigger zwilling_regel_zeuge_neu_trg after insert on public.zwilling_melde_puls
  referencing new table as neu for each statement execute function public.zwilling_regel_zeuge_merken();
drop trigger if exists zwilling_regel_zeuge_alt_trg on public.zwilling_melde_puls;
create trigger zwilling_regel_zeuge_alt_trg after update on public.zwilling_melde_puls
  referencing new table as neu for each statement execute function public.zwilling_regel_zeuge_merken();

-- ② traeger_ohne_recht : les identifiants encore vrais, comme lib/n3TraegerOhneRecht1213.js les écrit ; null = pas jugé
create or replace function public.zwilling_traeger_wahr()
returns text[] language plpgsql stable security definer set search_path = '' as $$
declare v_heute date := (now() at time zone 'Europe/Berlin')::date; v text[];
begin
  if not public.n3_traeger_ohne_recht_an()
     or (select md5(replace(p.prosrc, E'\r', '')) from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.n3_traeger_ohne_recht()')) is distinct from '0a001b21fa5720715c99a7b6ae67075b' then return null; end if;
  select coalesce(array_agg(distinct lower('kompass:traeger_ohne_recht:tor:' || z.profil_id || ':' || z.funktion_id || ':' || z.art || ':' || r.recht)), '{}'::text[]) into v
    from public.tagesbericht_zuordnungen z
    join public.tagesbericht_funktionen f on f.id = z.funktion_id and f.archiviert_am is null
    join public.profiles p on p.id = z.profil_id and coalesce(p.aktiv, true)
   cross join lateral (select public.n3_traeger_recht(z.funktion_id) as recht) r
   where z.archiviert_am is null and z.gueltig_ab <= v_heute and (z.gueltig_bis is null or z.gueltig_bis >= v_heute) and r.recht is not null
     and exists (select 1 from public.tagesbericht_ablaeufe a cross join lateral jsonb_array_elements(a.schritte) s(value)
                  where a.archiviert_am is null and jsonb_typeof(s.value) = 'object' and s.value ->> 'funktion_id' = z.funktion_id)
     and not exists (select 1 from public.role_permissions rp where rp.permission = r.recht and rp.rolle::text = any (public.rollen_von(p.id)))
     and not (z.art = 'vertretung' and public.josan_vertretung_gedeckt(z.profil_id, z.funktion_id, r.recht, v_heute));
  return v;
end;
$$;

-- ③ abwesenheit_offen : reste-t-il UNE demande à décider ? null = pas lisible. Les mots d'état : ABW_OFFEN (modules/abwesenheit/logic.js).
create or replace function public.zwilling_abwesenheit_wahr()
returns boolean language plpgsql stable security definer set search_path = '' as $$
declare v jsonb;
begin
  begin
    select a.value::jsonb into v from public.app_state a where a.key = 'state:antraege';
  exception when others then return null;
  end;
  if jsonb_typeof(v) is distinct from 'array' then return null; end if;
  return exists (select 1 from jsonb_array_elements(v) e where jsonb_typeof(e) = 'object' and e ->> 'typ' in ('urlaub', 'krank') and coalesce(e ->> 'deletedAt', '') = ''
                    and btrim(coalesce(e ->> 'status', '')) in ('eingereicht', 'in_pruefung', 'beantragt', 'pruefung', 'rueckfrage', 'kollege'));
end;
$$;

-- ④ les faits à fermer, avec leur juge ; ne ferme rien
create or replace function public.zwilling_nachpruefung_faelle(p_jetzt timestamptz default now())
returns table (id text, regel text, urteil text) language plpgsql stable security definer set search_path = '' as $$
declare v_wahr text[] := public.zwilling_traeger_wahr(); v_abw boolean := public.zwilling_abwesenheit_wahr();
begin
  return query
  select z.id, z.regel, 'server'::text from public.zwilling_fakten z
   where z.offen and z.quelle = 'kompass' and z.regel = 'traeger_ohne_recht' and v_wahr is not null and z.id like 'kompass:traeger\_ohne\_recht:tor:%' and z.id <> all (v_wahr)
  union all
  select z.id, z.regel, 'server'::text from public.zwilling_fakten z
   where z.offen and z.quelle = 'kompass' and z.regel = 'abwesenheit_offen' and v_abw is false
  union all
  select z.id, z.regel, 'gemessen'::text from public.zwilling_fakten z
   where z.offen and z.quelle = 'kompass' and z.regel in ('rechnung_fehlt', 'lohn_ist_abweichung', 'nachweis_laeuft_ab') and z.herkunft = z.regel
     and not exists (select 1 from public.zwilling_zeuge w where w.profil_id = any (z.melder) and w.zuletzt >= p_jetzt - interval '45 minutes')
     and case when z.regel = 'nachweis_laeuft_ab' then
           cardinality(z.melder) > 0 and not exists (
             select 1 from unnest(z.melder) m cross join lateral (select public.zwilling_verteil_profile(m) as seine offset 0) a
              where coalesce(cardinality(a.seine), 0) = 0 or not exists (
                select 1 from public.zwilling_regel_zeuge t where t.regel = z.regel and t.zuletzt >= z.letzte_am + interval '45 minutes' and t.zuletzt - t.seit >= interval '10 minutes'
                   and public.zwilling_verteil_profile(t.profil_id) @> a.seine))
         else exists (select 1 from public.zwilling_regel_zeuge t where t.regel = z.regel and t.zuletzt >= z.letzte_am + interval '45 minutes' and t.zuletzt - t.seit >= interval '10 minutes'
                         and public.zwilling_verteil_profile(t.profil_id) && z.inhaber) end;
end;
$$;

-- ⑤ fermer, sans bruit
create or replace function public.zwilling_nachpruefung(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare v jsonb;
begin
  if not public.zwilling_nachpruefung_an() then return '{"aus": true}'::jsonb; end if;
  with zu as (
    update public.zwilling_fakten z
       set offen = false, geschlossen_am = p_jetzt, ende = 'nicht_mehr_gemeldet', melder = '{}', daten = coalesce(z.daten, '{}'::jsonb) || jsonb_build_object('abschluss', 'Vom Server nachgeprüft')
     where z.id in (select f.id from public.zwilling_fakten f join public.zwilling_nachpruefung_faelle(p_jetzt) n on n.id = f.id where f.offen order by f.id for no key update of f skip locked)
    returning z.regel)
  select coalesce(jsonb_object_agg(x.regel, x.n), '{}'::jsonb) into v from (select zu.regel, count(*)::int n from zu group by zu.regel) x;
  delete from public.zwilling_regel_zeuge where zuletzt < p_jetzt - interval '7 days';
  return jsonb_build_object('geschlossen', v);
end;
$$;

revoke all on function public.zwilling_nachpruefung_an(), public.zwilling_regel_zeuge_merken(), public.zwilling_traeger_wahr(), public.zwilling_abwesenheit_wahr(),
  public.zwilling_nachpruefung_faelle(timestamptz), public.zwilling_nachpruefung(timestamptz) from public, anon, authenticated;
grant execute on function public.zwilling_nachpruefung_faelle(timestamptz), public.zwilling_nachpruefung(timestamptz) to service_role;

do $job$
begin
  if to_regprocedure('cron.schedule(text,text,text)') is not null then
    perform cron.schedule('zwilling-nachpruefung', '*/5 * * * *', $c$ select public.zwilling_nachpruefung() $c$);
  else
    raise notice 'pg_cron absent — « zwilling-nachpruefung » à planifier au staging/prod.';
  end if;
end
$job$;
