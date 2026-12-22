-- C2-PLAN-QUELLEN, 22.12.2026 : état réel des sources du Planspiel. LECTURE SEULE.
-- Ne rend que des nombres, des noms techniques (RPC, clés, colonnes) et des dates de lecture ; aucune donnée d'une personne.
begin transaction read only;

-- Q1 · échecs vus par les postes sur 7 jours (compteur anonyme) : la mesure la plus utile
select ziel, sqlstate, sum(n) as n, max(tag) as zuletzt
  from public.client_fehler_zaehler
 where tag >= current_date - 7
 group by 1, 2 order by 3 desc limit 150;

-- Q2 · les RPC du Planspiel : présentes ? exécutables par authenticated ?
with n(name) as (select unnest(array[
 'zwilling_soll_lesen','zwilling_regler_lesen','zwilling_selbststaendigkeit_lesen','zwilling_autonomie_lesen',
 'zwilling_mein_zwilling_profil_lesen','tagesbericht_mein_zwilling_lesen','tagesbericht_ablaeufe_lesen','netz_eskalation_lesen',
 'tagesbericht_draehte_lesen','netz_zwilling_verlauf','netz_schritt_ende_lesen','zwilling_katalog_stand','zwilling_katalog_lesen',
 'n3_ereignis_starts_lesen','netz_profil_verteilung_lesen','autopilot_stufen_lesen','zwilling_ablauf_stufen_lesen',
 'zwilling_auftraege_lesen','zwilling_kette_woche_spanne','zwilling_fristen_wirksam','zwilling_ersatz_offene',
 'zwilling_vorausblick_fakten','client_fehler_uebersicht','verlauf_seite','tagesbericht_stand','tagesbericht_team',
 'verbandbuch_lesen','netz_dossier_profil_lesen','zwilling_messung_ln_stufen','kv_zeilen_lesen']))
select n.name, count(p.oid) as fassungen,
       coalesce(bool_and(has_function_privilege('authenticated', p.oid, 'execute')), false) as authenticated_darf
  from n left join pg_proc p on p.proname = n.name and p.pronamespace = 'public'::regnamespace
 group by 1 order by 1;

-- Q3 · délai maximal d'une requête, par rôle
select rolname, rolconfig from pg_roles where rolname in ('authenticator','authenticated');

-- Q4 · clés du magasin : présentes ? taille ? âge de la dernière écriture ? (jamais la valeur)
with k(key) as (select unnest(array['app:stammdaten','plan:index','state:ln','state:ist','state:durchfuehrung','state:anwesen',
 'state:monatsabschluss','state:projekte','state:nachtraege','state:koordination','state:ketten','state:fuelreq','state:fuhrpark',
 'state:material','state:unterkunft','state:fahrgemeinschaften','state:fahrgemeinschaft_vorschlaege','state:fahrgemeinschaft_probleme',
 'state:nichtkonformitaeten','state:auditmappen','state:verwaltung','state:sonstige_antraege','state:antraege','state:msgs',
 'state:dispomsgs','state:rechnreg','state:statistik_befunde']))
select k.key, (a.key is not null) as im_magasin, length(a.value) as zeichen, a.updated_at::date as geschrieben,
       z.zeilen, z.zuletzt
  from k left join public.app_state a on a.key = k.key
  left join lateral (select count(*) filter (where daten is not null) as zeilen, max(geaendert_am)::date as zuletzt
                       from public.kv_zeilen where schluessel = k.key) z on true
 order by 1;

-- Q5 · semaines du plan lisibles dans le magasin
select count(*) as wochen, count(*) filter (where updated_at > now() - interval '14 days') as frisch
  from public.app_state where key like 'plan:week:%';

-- Q6 · lignes par source tenue en table (0 = « noch nichts erfasst », pas « nicht gelesen »)
select 'zwilling_soll' as tabelle, count(*) as zeilen from public.zwilling_soll
union all select 'zwilling_kette_woche', count(*) from public.zwilling_kette_woche;

-- Q7 · valeurs de la carte qui ne sont ni « an » ni « aus » pour les clés de lecture (mots de réglage seulement)
select e.k as schalter, e.v as wert from public.app_config c, lateral jsonb_each_text(c.value) as e(k, v)
 where c.key = 'read_from' and (e.k = 'verlauf' or e.k like 'verlauf:%' or (e.k like 'kvs:%' and e.k not like '%:seit'))
 order by 1;
rollback;

-- Q8 · durées (à part : l'extension peut manquer) — nom de la RPC seulement, jamais le texte de la requête
select substring(query from '"public"\."([a-z0-9_]+)"\(') as rpc, sum(calls) as aufrufe,
       round((sum(total_exec_time) / nullif(sum(calls), 0))::numeric) as mittel_ms, round(max(max_exec_time)::numeric) as max_ms
  from extensions.pg_stat_statements
 where query ~ '"public"\."(zwilling|netz|tagesbericht|n3|autopilot|verlauf|kv_zeilen|verbandbuch|client_fehler)[a-z0-9_]*"\('
 group by 1 order by 4 desc nulls last limit 60;
