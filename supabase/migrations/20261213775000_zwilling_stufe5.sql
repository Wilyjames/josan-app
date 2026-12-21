-- =============================================================================
-- 20261213775000 · ZWILLING — STUFE 5 « BEOBACHTER » : LE ZWILLING AJUSTE SES PROPRES SEUILS (A5 de Z1, 13.12.2026 ;
-- clé zwilling:stufe5_1213). Fiche : docs/schalter/zwilling-stufe5-1213.md. KONZEPT ch. 14, niveau 5.
-- Repose sur 20261213090000 (Regler, autonomie 1–4, Fristen, journal) ; 20261213090000 n'est PAS réécrite : trois
-- fonctions y sont remplacées ici par CREATE OR REPLACE (zwilling_autonomie_grenze, zwilling_autonomie_setzen,
-- zwilling_autonomie_messen) ; leurs corps d'hier sont rendus à l'octet par l'inverse.
--
-- CE QUE FAIT LE NIVEAU 5 (clé allumée seulement, en plus de zwilling:regler_1213) :
--   · seules les lignes du catalogue dont l'action a un SEUIL réglable y ont droit (liste fixe, par ancre du catalogue) :
--       ancre regel  « aufgabe_ueberfaellig » → Frist relance   « aufgabe_eskalation » (stunden ; hier 24) — temps de réaction
--       ancre modell « nachtrag »             → Frist relance   « nachtrag »           (tage)             — délai de décision
--       ancre regel  « nachweis_laeuft_ab »   → Frist vorwarnung « nachweis »          (tage)             — avance de l'alerte
--     et seulement si la ligne n'est ni paie (modul lohn), ni fait protégé, ni Geld (plafond d'hier = 4). Les autres :
--     23514 « Diese Zeile hat keine einstellbare Schwelle ». Les avances TÜV / Führerschein (trois paliers qui doivent
--     rester décroissants) et « veraltet » (aucun historique daté) n'y sont PAS : rien n'est inventé ;
--   · la Geschäftsführung seule le règle (42501), avec un minimum et un maximum (zwilling_stufe5_setzen) ; monter exige
--     le niveau 4 déjà tenu (23514) et le même historique mesuré que la montée au niveau 4 (23P01, la règle d'hier) ;
--   · AU MOMENT DE LA MESURE (zwilling_autonomie_messen, le mécanisme existant — aucun planificateur neuf), au plus une
--     fois par jour et par ligne : la médiane des durées mesurées sur 28 jours (≥ 5 cas), arrondie au-dessus, BORNÉE par
--     min / max, est écrite comme Frist de portée firma (herkunft « abgeleitet ») ; chaque changement est journalisé dans
--     zwilling_regler_verlauf comme un collaborateur (von_profil « zwilling » : quoi, avant, après, pourquoi) et dans
--     zwilling_stufe5_anpassung ; un geste le défait (zwilling_stufe5_rueckgaengig, Leitung) et bloque 7 jours ;
--   · jamais la paie, jamais un montant : seules des DATES sont lues (zwilling_fakten.erste_am / geschlossen_am,
--     nachtrag_verlauf.ts) ; une ligne eig = true (herkunft « inhaberin ») n'est ajustée que si la Geschäftsführung a posé
--     elle-même le niveau 5 (vérifié à chaque ajustement) ; le catalogue n'est jamais modifié.
-- AUS (clé absente ou ≠ « an ») : plafond 4 comme hier, « Stufe 5 gibt es noch nicht » (0A000) comme hier, aucune
-- mesure ne déclenche rien, les portes neuves répondent 55000.
-- ADDITIF : deux tables neuves (RLS, aucun accès direct, tabellen_klassen), des fonctions neuves, trois remplacements.
-- Aucun DELETE, aucun DROP. Inverse : supabase/rollback/20261213775000_zwilling_stufe5_inverse.sql (n'efface rien).
-- BANC : src/modules/zwillingRegler/stufe5/__tests__/stufe5-1213-pglite.test.js
-- =============================================================================

do $pre$
begin
  if to_regprocedure('public.zwilling_autonomie_verlauf(text)') is null or to_regclass('public.zwilling_frist') is null
     or to_regclass('public.zwilling_fakten') is null then
    raise exception '20261213775000 : 20261213090000 et 20261213050000 doivent être posées avant';
  end if;
end;
$pre$;

-- ① les tables ------------------------------------------------------------------------------------------------------------
create table if not exists public.zwilling_stufe5 (
  katalog_id      text primary key references public.zwilling_katalog (id),
  art             text not null check (art in ('relance', 'vorwarnung')),
  element         text not null check (length(element) between 1 and 120),
  einheit         text not null check (einheit in ('tage', 'stunden')),
  minimum         numeric not null check (minimum >= 1),
  maximum         numeric not null,
  aktiv           boolean not null default true,
  gesetzt_am      timestamptz not null default now(),
  gesetzt_von     uuid,
  gesperrt_bis    timestamptz,
  geprueft_am     timestamptz,
  geprueft        jsonb,
  check (maximum >= minimum)
);
comment on table public.zwilling_stufe5 is 'Z1 A5 (13.12.2026) : Stufe 5 je Katalogzeile — Schwelle und Grenzen der Geschäftsführung. Nur über RPC. Nie löschen (aktiv = false).';
alter table public.zwilling_stufe5 enable row level security;
revoke all on table public.zwilling_stufe5 from public, anon, authenticated;

create table if not exists public.zwilling_stufe5_anpassung (
  id               bigint generated always as identity primary key,
  katalog_id       text not null references public.zwilling_katalog (id),
  art              text not null,
  element          text not null,
  einheit          text not null,
  vorher           jsonb,
  nachher          numeric not null,
  grund            text not null,
  basis            jsonb not null,
  am               timestamptz not null default now(),
  rueckgaengig_am  timestamptz,
  rueckgaengig_von uuid
);
comment on table public.zwilling_stufe5_anpassung is 'Z1 A5 (13.12.2026) : jede Anpassung einer Schwelle durch den Zwilling (Stufe 5), mit Vorher/Nachher; Rückgängig nur markiert. Nie löschen.';
alter table public.zwilling_stufe5_anpassung enable row level security;
revoke all on table public.zwilling_stufe5_anpassung from public, anon, authenticated;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('zwilling_stufe5', 'system', 'Zwilling A5 (13.12) : Stufe 5 je Katalogzeile, Schwelle und Grenzen von der Geschäftsführung. Einstellung, nie gelöscht.', null, 0),
      ('zwilling_stufe5_anpassung', 'system', 'Zwilling A5 (13.12) : Journal jeder Schwellen-Anpassung durch den Zwilling, nie gelöscht (Spur des Akts).', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;

-- ② la clé, la liste des seuils, la mesure ---------------------------------------------------------------------------------
create or replace function public.zwilling_stufe5_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select public.zwilling_regler_an()
     and coalesce((select value ->> 'zwilling:stufe5_1213' from public.app_config where key = 'read_from'), '') = 'an';
$$;

-- le seuil réglable d'une ligne (null : aucun) ; jamais paie, jamais fait protégé, jamais Geld
create or replace function public.zwilling_stufe5_schwelle(p_id text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select case
    when a.art = 'regel' and a.element = 'aufgabe_ueberfaellig'
      then jsonb_build_object('art', 'relance', 'element', 'aufgabe_eskalation', 'einheit', 'stunden', 'hier', 24, 'quelle', 'fakten', 'regel', 'aufgabe_ueberfaellig')
    when a.art = 'modell' and a.element = 'nachtrag'
      then jsonb_build_object('art', 'relance', 'element', 'nachtrag', 'einheit', 'tage', 'hier', null, 'quelle', 'nachtrag')
    when a.art = 'regel' and a.element = 'nachweis_laeuft_ab'
      then jsonb_build_object('art', 'vorwarnung', 'element', 'nachweis', 'einheit', 'tage', 'hier', null, 'quelle', 'fakten', 'regel', 'nachweis_laeuft_ab')
    end
    from public.zwilling_anker a join public.zwilling_katalog k on k.id = a.katalog_id
   where a.katalog_id = p_id
     and ((a.art = 'regel' and a.element in ('aufgabe_ueberfaellig', 'nachweis_laeuft_ab')) or (a.art = 'modell' and a.element = 'nachtrag'))
     and k.modul <> 'lohn' and k.domaene <> 'geld'
     and not exists (select 1 from public.zwilling_anker p where p.katalog_id = k.id and p.art = 'regel'
                      and p.element in ('lohn_ist_abweichung', 'monat_nicht_abschliessbar', 'lohn_abrechnung_ungesehen', 'abwesenheit_offen'))
   order by a.art, a.element limit 1;
$$;

-- la mesure (28 jours) : nombre de cas, médiane des durées dans l'unité du seuil, proposition (médiane arrondie au-dessus)
create or replace function public.zwilling_stufe5_messwert(p_id text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  s jsonb := public.zwilling_stufe5_schwelle(p_id);
  v_teiler numeric;
  v_n int;
  v_med numeric;
begin
  if s is null then return null; end if;
  v_teiler := case s ->> 'einheit' when 'stunden' then 3600 else 86400 end;
  if s ->> 'quelle' = 'fakten' then
    select count(*)::int, percentile_cont(0.5) within group (order by extract(epoch from f.geschlossen_am - f.erste_am) / v_teiler)
      into v_n, v_med
      from public.zwilling_fakten f
     where f.regel = s ->> 'regel' and not f.offen and not f.geschuetzt and f.geschlossen_am is not null
       and f.geschlossen_am >= f.erste_am and f.geschlossen_am >= now() - interval '28 days';
  else
    select count(*)::int, percentile_cont(0.5) within group (order by extract(epoch from e.entschieden - e.am) / v_teiler)
      into v_n, v_med
      from (select max(v.ts) filter (where v.nach_status = 'eingereicht') am,
                   min(v.ts) filter (where v.nach_status in ('genehmigt', 'abgelehnt', 'abgerechnet')) entschieden
              from public.nachtrag_verlauf v group by v.nachtrag_id) e
     where e.am is not null and e.entschieden is not null and e.entschieden >= e.am and e.entschieden >= now() - interval '28 days';
  end if;
  return jsonb_build_object('anzahl', coalesce(v_n, 0), 'median', case when v_med is not null then round(v_med, 1) end,
    'vorschlag', case when coalesce(v_n, 0) >= 5 and v_med is not null then greatest(1, ceil(v_med)) end, 'tage', 28, 'mindestens', 5);
end;
$$;

-- la valeur en vigueur du seuil (portée firma), et l'état de la ligne Frist (pour défaire exactement)
create or replace function public.zwilling_stufe5_frist(p_art text, p_element text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('wert', f.wert, 'einheit', f.einheit, 'herkunft', f.herkunft, 'aktiv', f.aktiv)
    from public.zwilling_frist f where f.art = p_art and f.element = p_element and f.portee = 'firma' and f.portee_ref = '';
$$;

do $rv1$
declare f text;
begin
  foreach f in array array['zwilling_stufe5_an()', 'zwilling_stufe5_schwelle(text)', 'zwilling_stufe5_messwert(text)', 'zwilling_stufe5_frist(text, text)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
end;
$rv1$;

-- ③ le plafond : 5 pour une ligne à seuil quand la clé est allumée ; sinon celui d'hier, à l'identique --------------------
create or replace function public.zwilling_autonomie_grenze(p_id text)
returns int language sql stable security definer set search_path = '' as $$
  select case
    when k.modul = 'lohn' then 1
    when exists (select 1 from public.zwilling_anker a where a.katalog_id = k.id and a.art = 'regel'
                  and a.element in ('lohn_ist_abweichung', 'monat_nicht_abschliessbar', 'lohn_abrechnung_ungesehen', 'abwesenheit_offen')) then 2
    when k.domaene = 'geld' then 3
    when public.zwilling_stufe5_an() and public.zwilling_stufe5_schwelle(k.id) is not null then 5
    else 4 end
    from public.zwilling_katalog k where k.id = p_id;
$$;
revoke all on function public.zwilling_autonomie_grenze(text) from public, anon, authenticated;
grant execute on function public.zwilling_autonomie_grenze(text) to service_role;

-- ④ régler le niveau 5 et ses bornes — Geschäftsführung seule ---------------------------------------------------------------
-- p_min / p_max null : garder les bornes déjà posées (appel depuis zwilling_autonomie_setzen(…, 5)).
create or replace function public.zwilling_stufe5_setzen(p_id text, p_min numeric, p_max numeric, p_grund text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  s jsonb;
  c public.zwilling_stufe5%rowtype;
  v_alt int;
  v_min numeric;
  v_max numeric;
  v_kappe numeric;
begin
  ich := public.zwilling_regler_garde();
  if public.zwilling_regler_leitung(ich) is distinct from 'chefin' then
    raise exception 'Nur die Geschäftsführung stellt die Selbstständigkeit ein' using errcode = '42501';
  end if;
  if not public.zwilling_stufe5_an() then raise exception 'Stufe 5 ist ausgeschaltet' using errcode = '55000'; end if;
  if p_id is null or not exists (select 1 from public.zwilling_katalog where id = p_id) then
    raise exception 'Ungültige Zeile' using errcode = '22023';
  end if;
  s := public.zwilling_stufe5_schwelle(p_id);
  if s is null then
    raise exception 'Diese Zeile hat keine einstellbare Schwelle — Stufe 5 gibt es hier nicht' using errcode = '23514';
  end if;
  select * into c from public.zwilling_stufe5 where katalog_id = p_id for update;
  v_min := coalesce(p_min, c.minimum);
  v_max := coalesce(p_max, c.maximum);
  v_kappe := case s ->> 'einheit' when 'stunden' then 720 else 90 end;
  if v_min is null or v_max is null then
    raise exception 'Für Stufe 5 zuerst die Grenzen festlegen' using errcode = '22023';
  end if;
  if v_min < 1 or v_max > v_kappe or v_min > v_max or v_min <> trunc(v_min) or v_max <> trunc(v_max) then
    raise exception 'Ungültige Grenzen' using errcode = '22023';
  end if;
  v_alt := public.zwilling_autonomie_stufe(p_id);
  if v_alt < 5 then
    if coalesce((select a.stufe from public.zwilling_autonomie a where a.katalog_id = p_id), 0) <> 4 or v_alt <> 4 then
      raise exception 'Erst Stufe 4 halten' using errcode = '23514';
    end if;
    if (public.zwilling_autonomie_verlauf(p_id) ->> 'erlaubt')::int < 4 then
      raise exception 'Noch zu wenig gemessener Verlauf' using errcode = '23P01';
    end if;
  end if;
  insert into public.zwilling_stufe5 (katalog_id, art, element, einheit, minimum, maximum, aktiv, gesetzt_am, gesetzt_von)
  values (p_id, s ->> 'art', s ->> 'element', s ->> 'einheit', v_min, v_max, true, now(), ich)
  on conflict (katalog_id) do update set art = excluded.art, element = excluded.element, einheit = excluded.einheit,
    minimum = excluded.minimum, maximum = excluded.maximum, aktiv = true, gesetzt_am = excluded.gesetzt_am, gesetzt_von = excluded.gesetzt_von;
  insert into public.zwilling_autonomie (katalog_id, stufe, geaendert_am, geaendert_von) values (p_id, 5, now(), ich)
  on conflict (katalog_id) do update set stufe = 5, geaendert_am = excluded.geaendert_am, geaendert_von = excluded.geaendert_von;
  insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
  values ('autonomie', p_id,
          jsonb_build_object('stufe', v_alt) || case when c.katalog_id is not null and c.aktiv then jsonb_build_object('min', c.minimum, 'max', c.maximum) else '{}'::jsonb end,
          jsonb_build_object('stufe', 5, 'min', v_min, 'max', v_max, 'einheit', s ->> 'einheit', 'schwelle', (s ->> 'art') || ':' || (s ->> 'element')),
          nullif(btrim(coalesce(p_grund, '')), ''), ich, 'chefin');
  return jsonb_build_object('id', p_id, 'stufe', 5, 'vorher', v_alt, 'grenze', 5, 'min', v_min, 'max', v_max, 'einheit', s ->> 'einheit');
end;
$$;
revoke all on function public.zwilling_stufe5_setzen(text, numeric, numeric, text) from public, anon;
grant execute on function public.zwilling_stufe5_setzen(text, numeric, numeric, text) to authenticated, service_role;

-- zwilling_autonomie_setzen : le corps d'hier, sauf (a) le niveau 5 passe par zwilling_stufe5_setzen quand la clé est
-- allumée (éteinte : 0A000 comme hier) ; (b) redescendre sous 5 éteint la ligne zwilling_stufe5 (jamais effacée)
create or replace function public.zwilling_autonomie_setzen(p_id text, p_stufe int, p_grund text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_alt int;
  v_grenze int;
  v_erlaubt int;
begin
  ich := public.zwilling_regler_garde();
  if public.zwilling_regler_leitung(ich) is distinct from 'chefin' then
    raise exception 'Nur die Geschäftsführung stellt die Selbstständigkeit ein' using errcode = '42501';
  end if;
  if not exists (select 1 from public.zwilling_katalog where id = p_id) or p_stufe is null or p_stufe < 1 or p_stufe > 5 then
    raise exception 'Ungültige Stufe' using errcode = '22023';
  end if;
  if p_stufe = 5 then
    if not public.zwilling_stufe5_an() then raise exception 'Stufe 5 gibt es noch nicht' using errcode = '0A000'; end if;
    return public.zwilling_stufe5_setzen(p_id, null, null, p_grund);
  end if;
  v_alt := public.zwilling_autonomie_stufe(p_id);
  v_grenze := public.zwilling_autonomie_grenze(p_id);
  if p_stufe > v_grenze then raise exception 'Über der Grenze dieser Zeile' using errcode = '23514'; end if;
  v_erlaubt := (public.zwilling_autonomie_verlauf(p_id) ->> 'erlaubt')::int;
  if p_stufe > 2 and p_stufe > v_alt and p_stufe > v_erlaubt then
    raise exception 'Noch zu wenig gemessener Verlauf' using errcode = '23P01';
  end if;
  insert into public.zwilling_autonomie (katalog_id, stufe, geaendert_am, geaendert_von) values (p_id, p_stufe, now(), ich)
  on conflict (katalog_id) do update set stufe = excluded.stufe, geaendert_am = excluded.geaendert_am, geaendert_von = excluded.geaendert_von;
  update public.zwilling_stufe5 set aktiv = false where katalog_id = p_id and aktiv;
  insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
  values ('autonomie', p_id, jsonb_build_object('stufe', v_alt), jsonb_build_object('stufe', p_stufe), nullif(btrim(coalesce(p_grund, '')), ''), ich, 'chefin');
  return jsonb_build_object('id', p_id, 'stufe', p_stufe, 'vorher', v_alt, 'grenze', v_grenze);
end;
$$;
revoke all on function public.zwilling_autonomie_setzen(text, int, text) from public, anon;
grant execute on function public.zwilling_autonomie_setzen(text, int, text) to authenticated, service_role;

-- ⑤ l'ajustement (service seulement) : appelé au moment de la mesure, au plus une fois par jour et par ligne -----------------
create or replace function public.zwilling_stufe5_anpassen(p_id text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  c public.zwilling_stufe5%rowtype;
  s jsonb;
  m jsonb;
  v_frist jsonb;
  v_alt numeric;
  v_neu numeric;
  v_grund text;
  v_ergebnis jsonb;
begin
  if not public.zwilling_stufe5_an() then return null; end if;
  select * into c from public.zwilling_stufe5 where katalog_id = p_id for update;
  if not found or not c.aktiv or public.zwilling_autonomie_stufe(p_id) <> 5 then return null; end if;
  if c.gesperrt_bis is not null and c.gesperrt_bis > now() then return jsonb_build_object('id', p_id, 'geaendert', false, 'grund', 'gesperrt'); end if;
  if c.geprueft_am is not null and c.geprueft_am > now() - interval '20 hours' then return jsonb_build_object('id', p_id, 'geaendert', false, 'grund', 'heute_geprueft'); end if;
  s := public.zwilling_stufe5_schwelle(p_id);
  -- jamais sur une ligne sans seuil, jamais sur une autre Frist que celle posée ; une ligne de la propriétaire (eig) :
  -- seulement si la Geschäftsführung a posé elle-même le niveau 5
  if s is null or s ->> 'art' <> c.art or s ->> 'element' <> c.element or s ->> 'einheit' <> c.einheit
     or (exists (select 1 from public.zwilling_katalog k where k.id = p_id and k.herkunft = 'inhaberin')
         and public.zwilling_regler_leitung(c.gesetzt_von) is distinct from 'chefin') then
    return jsonb_build_object('id', p_id, 'geaendert', false, 'grund', 'nicht_erlaubt');
  end if;
  m := public.zwilling_stufe5_messwert(p_id);
  v_frist := public.zwilling_stufe5_frist(c.art, c.element);
  v_alt := case when v_frist is not null and (v_frist ->> 'aktiv')::boolean and v_frist ->> 'einheit' = c.einheit then (v_frist ->> 'wert')::numeric
                else (s ->> 'hier')::numeric end;
  if m ->> 'vorschlag' is null then
    v_ergebnis := jsonb_build_object('id', p_id, 'geaendert', false, 'grund', 'zu_wenig_daten', 'messung', m);
  else
    v_neu := least(greatest((m ->> 'vorschlag')::numeric, c.minimum), c.maximum);
    if v_alt is not null and v_neu = v_alt then
      v_ergebnis := jsonb_build_object('id', p_id, 'geaendert', false, 'grund', 'unveraendert', 'messung', m, 'wert', v_alt);
    else
      v_grund := 'Zwilling, Stufe 5: Median der letzten 4 Wochen ' || replace(((m ->> 'median')::numeric)::text, '.', ',') || ' '
                 || case c.einheit when 'stunden' then 'Stunden' else 'Tage' end || ' (' || (m ->> 'anzahl') || ' Fälle)'
                 || case when v_neu <> (m ->> 'vorschlag')::numeric then ', begrenzt auf ' || c.minimum::text || '–' || c.maximum::text else '' end;
      insert into public.zwilling_frist (art, element, portee, portee_ref, wert, einheit, herkunft, aktiv, geaendert_am, geaendert_von)
      values (c.art, c.element, 'firma', '', v_neu, c.einheit, 'abgeleitet', true, now(), null)
      on conflict (art, element, portee, portee_ref) do update set wert = excluded.wert, einheit = excluded.einheit, herkunft = 'abgeleitet',
        aktiv = true, geaendert_am = excluded.geaendert_am, geaendert_von = null;
      insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
      values ('frist', c.art || ':' || c.element || '@firma',
              case when v_alt is not null then jsonb_build_object('wert', v_alt, 'einheit', c.einheit) end,
              jsonb_build_object('wert', v_neu, 'einheit', c.einheit), v_grund, null, 'zwilling');
      insert into public.zwilling_stufe5_anpassung (katalog_id, art, element, einheit, vorher, nachher, grund, basis)
      values (p_id, c.art, c.element, c.einheit, v_frist, v_neu, v_grund, m || jsonb_build_object('min', c.minimum, 'max', c.maximum, 'alt', v_alt));
      v_ergebnis := jsonb_build_object('id', p_id, 'geaendert', true, 'vorher', v_alt, 'nachher', v_neu, 'messung', m);
    end if;
  end if;
  update public.zwilling_stufe5 set geprueft_am = now(), geprueft = v_ergebnis where katalog_id = p_id;
  return v_ergebnis;
end;
$$;
revoke all on function public.zwilling_stufe5_anpassen(text) from public, anon, authenticated;
grant execute on function public.zwilling_stufe5_anpassen(text) to service_role;

-- zwilling_autonomie_messen : le corps d'hier (une pièce de mesure), puis — clé allumée seulement — l'ajustement de la
-- ligne ; un échec de l'ajustement ne touche jamais la mesure
create or replace function public.zwilling_autonomie_messen(p_id text, p_ergebnis text)
returns void language plpgsql volatile security definer set search_path = '' as $$
begin
  insert into public.zwilling_autonomie_messung (katalog_id, ergebnis) values (p_id, p_ergebnis);
  if public.zwilling_stufe5_an() then
    begin
      perform public.zwilling_stufe5_anpassen(p_id);
    exception when others then null;
    end;
  end if;
end;
$$;
revoke all on function public.zwilling_autonomie_messen(text, text) from public, anon, authenticated;
grant execute on function public.zwilling_autonomie_messen(text, text) to service_role;

-- ⑥ défaire d'un geste — Leitung (Geschäftsführung ou Administrator) : la dernière anpassung non défaite d'une ligne,
-- tant que la Frist vaut encore ce que le Zwilling a écrit ; la ligne est ensuite laissée tranquille 7 jours
create or replace function public.zwilling_stufe5_rueckgaengig(p_anpassung bigint, p_grund text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_wer text;
  a public.zwilling_stufe5_anpassung%rowtype;
  v_jetzt jsonb;
begin
  ich := public.zwilling_regler_garde();
  v_wer := public.zwilling_regler_leitung(ich);
  if v_wer is null then raise exception 'Nur Geschäftsführung oder Administrator' using errcode = '42501'; end if;
  if not public.zwilling_stufe5_an() then raise exception 'Stufe 5 ist ausgeschaltet' using errcode = '55000'; end if;
  select * into a from public.zwilling_stufe5_anpassung where id = p_anpassung for update;
  if not found or a.rueckgaengig_am is not null
     or exists (select 1 from public.zwilling_stufe5_anpassung b where b.katalog_id = a.katalog_id and b.id > a.id and b.rueckgaengig_am is null) then
    raise exception 'Nur die letzte Anpassung lässt sich zurücknehmen' using errcode = '22023';
  end if;
  v_jetzt := public.zwilling_stufe5_frist(a.art, a.element);
  if v_jetzt is null or not (v_jetzt ->> 'aktiv')::boolean or (v_jetzt ->> 'wert')::numeric <> a.nachher or v_jetzt ->> 'einheit' <> a.einheit then
    raise exception 'Die Schwelle wurde seither anders eingestellt' using errcode = '22023';
  end if;
  if a.vorher is null then
    update public.zwilling_frist set aktiv = false, geaendert_am = now(), geaendert_von = ich
     where art = a.art and element = a.element and portee = 'firma' and portee_ref = '';
  else
    update public.zwilling_frist set wert = (a.vorher ->> 'wert')::numeric, einheit = a.vorher ->> 'einheit', herkunft = a.vorher ->> 'herkunft',
      aktiv = (a.vorher ->> 'aktiv')::boolean, geaendert_am = now(), geaendert_von = ich
     where art = a.art and element = a.element and portee = 'firma' and portee_ref = '';
  end if;
  update public.zwilling_stufe5_anpassung set rueckgaengig_am = now(), rueckgaengig_von = ich where id = a.id;
  update public.zwilling_stufe5 set gesperrt_bis = now() + interval '7 days' where katalog_id = a.katalog_id;
  insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
  values ('frist', a.art || ':' || a.element || '@firma', jsonb_build_object('wert', a.nachher, 'einheit', a.einheit),
          case when a.vorher is not null and (a.vorher ->> 'aktiv')::boolean then jsonb_build_object('wert', (a.vorher ->> 'wert')::numeric, 'einheit', a.vorher ->> 'einheit') end,
          'Anpassung des Zwillings zurückgenommen' || coalesce(': ' || nullif(btrim(coalesce(p_grund, '')), ''), ''), ich, v_wer);
  return jsonb_build_object('id', a.id, 'zurueck', true, 'wert', case when a.vorher is not null and (a.vorher ->> 'aktiv')::boolean then (a.vorher ->> 'wert')::numeric end);
end;
$$;
revoke all on function public.zwilling_stufe5_rueckgaengig(bigint, text) from public, anon;
grant execute on function public.zwilling_stufe5_rueckgaengig(bigint, text) to authenticated, service_role;

-- ⑦ lire : les lignes à seuil, leurs bornes, la valeur en vigueur, la mesure, le dernier ajustement — tout le bureau --------
create or replace function public.zwilling_stufe5_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
begin
  ich := public.zwilling_regler_garde();
  if not public.zwilling_stufe5_an() then raise exception 'Stufe 5 ist ausgeschaltet' using errcode = '55000'; end if;
  return jsonb_build_object(
    'zeilen', coalesce((select jsonb_agg(x order by x ->> 'id') from (
      select jsonb_build_object('id', k.id, 'e', k.eintrag, 'stufe', public.zwilling_autonomie_stufe(k.id),
        'schwelle', s - 'quelle' - 'regel',
        'wert', case when f is not null and (f ->> 'aktiv')::boolean and f ->> 'einheit' = s ->> 'einheit' then (f ->> 'wert')::numeric else (s ->> 'hier')::numeric end,
        'grenzen', (select jsonb_build_object('min', c.minimum, 'max', c.maximum, 'aktiv', c.aktiv, 'gesperrt_bis', c.gesperrt_bis, 'geprueft_am', c.geprueft_am)
                      from public.zwilling_stufe5 c where c.katalog_id = k.id),
        'messung', public.zwilling_stufe5_messwert(k.id),
        'letzte', (select jsonb_build_object('id', a.id, 'vorher', coalesce(case when a.vorher is not null and (a.vorher ->> 'aktiv')::boolean then (a.vorher ->> 'wert')::numeric end,
                                                                              (a.basis ->> 'alt')::numeric),
                      'nachher', a.nachher, 'grund', a.grund, 'am', a.am, 'zurueck_am', a.rueckgaengig_am)
                     from public.zwilling_stufe5_anpassung a where a.katalog_id = k.id order by a.id desc limit 1)) x
        from public.zwilling_katalog k
        cross join lateral (select public.zwilling_stufe5_schwelle(k.id) s) q
        cross join lateral (select public.zwilling_stufe5_frist(q.s ->> 'art', q.s ->> 'element') f) r
       where q.s is not null) z), '[]'::jsonb),
    'darf_setzen', coalesce(public.zwilling_regler_leitung(ich) = 'chefin', false),
    'darf_zurueck', public.zwilling_regler_leitung(ich) is not null);
end;
$$;
revoke all on function public.zwilling_stufe5_lesen() from public, anon;
grant execute on function public.zwilling_stufe5_lesen() to authenticated, service_role;
