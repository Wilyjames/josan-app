-- =============================================================================
-- 20261214120200 · Z1 AUTO-1214 (14.12.2026) — LA SELBSTSTÄNDIGKEIT DU ZWILLING : UN SEUL RÉGLAGE 1–5 (concept §7 raccord. 5,
-- §14 niveaux 1–5, §15 « une page, trois réglages au plus »). Ordres de la propriétaire relayés par DOK (14.12, ~07:40Z
-- option B ; ~07:45Z « on appuie sur un Ja, point ») ; Projekte reste humain (07:25Z).
-- =============================================================================
-- Sous la clé maîtresse zwilling:autopilot_1214 (20261214120000) ; AUS = les corps d'hier à l'octet, les portes neuves
-- répondent 55000. Paie : module lohn = 1, ancres de paie = 2, quoi qu'on choisisse. Aucune table de paie lue. Aucun DELETE.
-- CE QUE POSE CETTE MIGRATION :
--  ① public.zwilling_selbststaendigkeit — le réglage, VERSIONNÉ (une ligne par changement, jamais modifiée ni effacée) :
--     bereich « global » (1–5) ou un domaine du catalogue (ablaeufe, geld, kommunikation, konformitaet, leistung, planung,
--     ressourcen, terrain, zentral) ou « projekte » (1–5, ou vide = suit le global). Le dernier numéro de version vaut.
--     RLS, aucun accès direct, tabellen_klassen. Départs (la propriétaire change ensuite d'un clic) : global 4, projekte 2.
--  ② les briques : zwilling_autopilot_projekte (une ligne Projekte : modul projekte, projektierung, dokumentation,
--     bautagebuch ; ancre ^(nachtrag|lv_|abruf|projekt|baustellen_register|neue_baustelle) ; 6d7add5cc7 « Nachtrag
--     abrechnen », sans ancre — jamais par le texte) ; zwilling_autopilot_frei (art aktion, hors lohn, hors ancre de paie,
--     hors ligne de la propriétaire) ; zwilling_selbst_bereich (le bereich d'une ligne : projekte d'abord) ;
--     zwilling_selbst_wert (le dernier réglage d'un bereich) ; zwilling_selbst_stufe_mit (le niveau d'une ligne pour un
--     global donné — sert aussi l'aperçu).
--  ③ public.zwilling_autonomie_grenze — sous la clé : lohn 1, ancres de paie 2, 5 seulement pour une ligne à seuil de
--     zwilling_stufe5 (clé zwilling:stufe5_1213), sinon 4 ; le plafond Geld (3) ne bride plus (décision b en attente :
--     état du lot 1). AUS : le corps de 20261214110000 à l'octet.
--  ④ public.zwilling_autonomie_stufe — sous la clé : le réglage explicite de la ligne s'il existe (réglages ligne par ligne
--     d'hier gardés) ; une ligne de la propriétaire (herkunft inhaberin) ou qui n'est pas une action : son niveau d'hier ;
--     sinon le niveau de son bereich, sinon le global ; puis le plafond ③. AUS : le corps de 20261213090000 à l'octet.
--     zwilling_eine_hand_netz, zwilling_autonomie_darf (assistants, Josan voll, Leitstand) lisent ce niveau : une seule échelle.
--  ⑤ public.zwilling_autonomie_setzen — le corps de 20261213775000, sauf : sous la clé, plus de refus 23P01 (« gemessener
--     Verlauf », option B).
--  ⑥ public.autopilot_stufe(domaine) / autopilot_an / autopilot_tx — le lecteur commun des fenêtres lit LE MÊME niveau :
--     un domaine n'agit seul que si son niveau ≥ 4 (3 : il prépare et attend un Ja ; ≤ 2 : il propose). Correspondance :
--     netz→ablaeufe, plan→planung, terrain→terrain, ln→leistung, geld→geld, res→ressourcen, verw→konformitaet,
--     komm→kommunikation. Les délais d'opposition restent attachés à leurs gestes (ce ne sont pas des réglages ici).
--  ⑦ public.zwilling_selbststaendigkeit_lesen() / zwilling_selbststaendigkeit_setzen(p_stufe, p_domaene, p_grund) — la page :
--     lecture (Büro, garde du Regler) avec l'aperçu chiffré pour chaque niveau 1–5 ; réglage par la Geschäftsführung seule
--     (42501), trace dans zwilling_regler_verlauf (art « autonomie », ziel « bereich:… »).
-- INVERSE : supabase/rollback/20261214120200_autopilot_autonomie_inverse.sql (corps d'hier à l'octet ; la table et les
-- briques restent, inertes ; aucune ligne effacée).
-- =============================================================================

-- ① le réglage versionné --------------------------------------------------------------------------------------------
create table if not exists public.zwilling_selbststaendigkeit (
  id       bigint generated always as identity primary key,
  bereich  text not null check (bereich in ('global', 'ablaeufe', 'geld', 'kommunikation', 'konformitaet', 'leistung', 'planung',
                                            'ressourcen', 'terrain', 'zentral', 'projekte')),
  stufe    int check (stufe between 1 and 5),
  version  int not null check (version >= 1),
  grund    text check (grund is null or length(grund) <= 300),
  von      uuid,
  am       timestamptz not null default now(),
  check (bereich <> 'global' or stufe is not null),
  unique (bereich, version)
);
comment on table public.zwilling_selbststaendigkeit is
  'AUTO-1214 (14.12.2026) : Selbstständigkeit des Zwillings (1–5), global und je Bereich, versioniert. Nur über RPC. Nie löschen.';
alter table public.zwilling_selbststaendigkeit enable row level security;
revoke all on public.zwilling_selbststaendigkeit from public, anon, authenticated, service_role;
grant select on public.zwilling_selbststaendigkeit to service_role;
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('zwilling_selbststaendigkeit', 'system', 'AUTO-1214 : Selbstständigkeit des Zwillings (Stufe je Bereich, versioniert, keine Personendaten).', null, 0)
  on conflict do nothing;
insert into public.zwilling_selbststaendigkeit (bereich, stufe, version, grund) values
  ('global', 4, 1, 'Start: Entscheidung der Inhaberin (14.12.2026)'),
  ('projekte', 2, 1, 'Start: Projekte laufen nicht automatisch (Inhaberin, 14.12.2026)')
  on conflict (bereich, version) do nothing;

-- ② les briques ---------------------------------------------------------------------------------------------------------
create or replace function public.zwilling_autopilot_projekte(p_id text)
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select k.modul in ('projekte', 'projektierung', 'dokumentation', 'bautagebuch')
                      or k.id = any (array['6d7add5cc7'])
                      or exists (select 1 from public.zwilling_anker a where a.katalog_id = k.id
                                   and a.element ~ '^(nachtrag|lv_|abruf|projekt|baustellen_register|neue_baustelle)')
                     from public.zwilling_katalog k where k.id = p_id), false);
$$;

create or replace function public.zwilling_autopilot_frei(p_id text)
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select k.art = 'aktion' and k.modul <> 'lohn' and k.herkunft <> 'inhaberin'
                      and not exists (select 1 from public.zwilling_anker a where a.katalog_id = k.id and a.art = 'regel'
                                       and a.element in ('lohn_ist_abweichung', 'monat_nicht_abschliessbar', 'lohn_abrechnung_ungesehen', 'abwesenheit_offen'))
                     from public.zwilling_katalog k where k.id = p_id), false);
$$;

create or replace function public.zwilling_selbst_bereich(p_id text)
returns text language sql stable security definer set search_path = '' as $$
  select case when public.zwilling_autopilot_projekte(k.id) then 'projekte' else k.domaene end
    from public.zwilling_katalog k where k.id = p_id;
$$;

create or replace function public.zwilling_selbst_wert(p_bereich text)
returns int language sql stable security definer set search_path = '' as $$
  select s.stufe from public.zwilling_selbststaendigkeit s where s.bereich = p_bereich order by s.version desc limit 1;
$$;

-- le niveau d'une ligne sous la clé, pour un global donné (null : le global réglé)
create or replace function public.zwilling_selbst_stufe_mit(p_id text, p_global int)
returns int language sql stable security definer set search_path = '' as $$
  select least(coalesce(
           (select a.stufe from public.zwilling_autonomie a where a.katalog_id = k.id),
           case when k.art <> 'aktion' or k.herkunft = 'inhaberin' then case when k.art = 'aktion' then 2 else 1 end end,
           public.zwilling_selbst_wert(public.zwilling_selbst_bereich(k.id)),
           p_global, public.zwilling_selbst_wert('global'), 2),
         public.zwilling_autonomie_grenze(k.id))
    from public.zwilling_katalog k where k.id = p_id;
$$;

-- ③ le plafond --------------------------------------------------------------------------------------------------------
create or replace function public.zwilling_autonomie_grenze(p_id text)
returns int language sql stable security definer set search_path = '' as $$
  select case when public.zwilling_autopilot_tx() then   -- AUTO-1214 : sous la clé, plus de plafond Geld ; paie inchangée
    case
      when k.modul = 'lohn' then 1
      when exists (select 1 from public.zwilling_anker a where a.katalog_id = k.id and a.art = 'regel'
                    and a.element in ('lohn_ist_abweichung', 'monat_nicht_abschliessbar', 'lohn_abrechnung_ungesehen', 'abwesenheit_offen')) then 2
      when public.zwilling_stufe5_tx() and public.zwilling_stufe5_schwelle(k.id) is not null then 5
      else 4 end
  else
    case
      when k.modul = 'lohn' then 1
      when exists (select 1 from public.zwilling_anker a where a.katalog_id = k.id and a.art = 'regel'
                    and a.element in ('lohn_ist_abweichung', 'monat_nicht_abschliessbar', 'lohn_abrechnung_ungesehen', 'abwesenheit_offen')) then 2
      when k.domaene = 'geld' then 3
      when public.zwilling_stufe5_tx() and public.zwilling_stufe5_schwelle(k.id) is not null then 5
      else 4 end
  end
    from public.zwilling_katalog k where k.id = p_id;
$$;

-- ④ le niveau d'une ligne : UNE échelle --------------------------------------------------------------------------------
create or replace function public.zwilling_autonomie_stufe(p_id text)
returns int language sql stable security definer set search_path = '' as $$
  select case when public.zwilling_autopilot_tx()   -- AUTO-1214 (14.12) : sous la clé maîtresse, le réglage Selbstständigkeit
    then public.zwilling_selbst_stufe_mit(p_id, null)
    else least(coalesce((select a.stufe from public.zwilling_autonomie a where a.katalog_id = p_id),
                        (select case when k.art = 'aktion' then 2 else 1 end from public.zwilling_katalog k where k.id = p_id)),
               public.zwilling_autonomie_grenze(p_id)) end;
$$;

-- ⑤ le réglage ligne par ligne (expert) : plus de 23P01 sous la clé ----------------------------------------------------------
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
  if p_stufe > 2 and p_stufe > v_alt and p_stufe > v_erlaubt and not public.zwilling_autopilot_tx() then   -- AUTO-1214 : option B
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

-- ⑥ le lecteur commun des fenêtres lit le même niveau ----------------------------------------------------------------
create or replace function public.autopilot_bereich(p_domaene text)
returns text language sql immutable security definer set search_path = '' as $$
  select case p_domaene when 'netz' then 'ablaeufe' when 'plan' then 'planung' when 'terrain' then 'terrain' when 'ln' then 'leistung'
    when 'geld' then 'geld' when 'res' then 'ressourcen' when 'verw' then 'konformitaet' when 'komm' then 'kommunikation' end;
$$;

-- le niveau d'un domaine des fenêtres (null : domaine inconnu ; lohn / paie n'en ont pas)
create or replace function public.autopilot_stufe(p_domaene text)
returns int language sql stable security definer set search_path = '' as $$
  select case when public.autopilot_bereich(p_domaene) is null then null
    else coalesce(public.zwilling_selbst_wert(public.autopilot_bereich(p_domaene)), public.zwilling_selbst_wert('global'), 2) end;
$$;

create or replace function public.autopilot_an(p_domaene text)
returns boolean language sql stable security definer set search_path = '' as $$
  select case
    when p_domaene is null or p_domaene not in ('netz', 'plan', 'terrain', 'ln', 'geld', 'res', 'verw', 'komm') then false
    else coalesce((select (c.value ->> 'zwilling:autopilot_1214') = 'an'
                      and (p_domaene = 'netz' or (c.value ->> ('autopilot:' || p_domaene || '_1214')) = 'an')
                     from public.app_config c where c.key = 'read_from'), false)
         and coalesce(public.autopilot_stufe(p_domaene), 0) >= 4   -- AUTO-1214 : une seule échelle
  end;
$$;

create or replace function public.autopilot_tx(p_domaene text)
returns boolean language plpgsql volatile security definer set search_path = '' as $$
declare k jsonb;
begin
  if p_domaene is null or p_domaene not in ('netz', 'plan', 'terrain', 'ln', 'geld', 'res', 'verw', 'komm') then
    return false;
  end if;
  k := public.autopilot_karte_tx();
  return coalesce(k ->> 'zwilling:autopilot_1214', '') = 'an'
     and (p_domaene = 'netz' or coalesce(k ->> ('autopilot:' || p_domaene || '_1214'), '') = 'an')
     and coalesce(public.autopilot_stufe(p_domaene), 0) >= 4;   -- AUTO-1214 : une seule échelle
end;
$$;

-- ⑦ la page --------------------------------------------------------------------------------------------------------------
-- l'aperçu, en UN passage sur le catalogue, pour chaque niveau 1–5 : combien d'actions agissent seules (≥ 4), attendent un
-- Ja (3), proposent (≤ 2) ; et pourquoi elles restent (lohn, projekte, eigene, zeilen, bereich, stufe)
create or replace function public.zwilling_selbst_vorschau()
returns jsonb language sql stable security definer set search_path = '' as $$
  with z as materialized (
    select k.id, k.modul, k.herkunft, b.b,
           exists (select 1 from public.zwilling_anker a where a.katalog_id = k.id and a.art = 'regel'
                   and a.element in ('lohn_ist_abweichung', 'monat_nicht_abschliessbar', 'lohn_abrechnung_ungesehen', 'abwesenheit_offen')) paie,
           (select a.stufe from public.zwilling_autonomie a where a.katalog_id = k.id) zeile,
           public.zwilling_autonomie_grenze(k.id) grenze
      from public.zwilling_katalog k
      cross join lateral (select public.zwilling_selbst_bereich(k.id) b) b
     where k.art = 'aktion'
  ), bw as materialized (
    select x.b, public.zwilling_selbst_wert(x.b) bw from (select distinct z.b from z) x
  ), w as materialized (
    select z.*, bw.bw from z left join bw on bw.b = z.b
  ), g as (
    select n.n, w.*,
           least(coalesce(w.zeile, case when w.herkunft = 'inhaberin' then 2 end, w.bw, n.n), w.grenze) s
      from w cross join generate_series(1, 5) n(n)
  ), r as (
    select g.*, case when s >= 4 then null
                     when modul = 'lohn' or paie then 'lohn'
                     when herkunft = 'inhaberin' then 'eigene'
                     when zeile is not null then 'zeilen'
                     when b = 'projekte' then 'projekte'
                     when bw is not null then 'bereich'
                     else 'stufe' end grund
      from g
  )
  select jsonb_agg(x.j order by x.n) from (
    select n, jsonb_build_object('stufe', n, 'aktionen', count(*),
      'allein', count(*) filter (where s >= 4), 'nach_ja', count(*) filter (where s = 3), 'vorschlag', count(*) filter (where s <= 2),
      'bleiben', count(*) filter (where s < 4),
      'warum', jsonb_build_object('lohn', count(*) filter (where grund = 'lohn'), 'projekte', count(*) filter (where grund = 'projekte'),
                                  'eigene', count(*) filter (where grund = 'eigene'), 'zeilen', count(*) filter (where grund = 'zeilen'),
                                  'bereich', count(*) filter (where grund = 'bereich'), 'stufe', count(*) filter (where grund = 'stufe'))) j
      from r group by n) x;
$$;

create or replace function public.zwilling_selbststaendigkeit_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
  v_global int;
  v_vorschau jsonb;
begin
  ich := public.zwilling_regler_garde();
  if not public.zwilling_autopilot_an() then
    raise exception 'Die Selbstständigkeit ist ausgeschaltet' using errcode = '55000';
  end if;
  v_global := coalesce(public.zwilling_selbst_wert('global'), 2);
  v_vorschau := public.zwilling_selbst_vorschau();
  return jsonb_build_object(
    'global', v_global,
    'version', (select max(s.version) from public.zwilling_selbststaendigkeit s where s.bereich = 'global'),
    'bereiche', (select jsonb_agg(jsonb_build_object('bereich', b.b, 'stufe', public.zwilling_selbst_wert(b.b),
                                                     'wirksam', coalesce(public.zwilling_selbst_wert(b.b), v_global),
                                                     'aktionen', coalesce(n.n, 0))
                                  order by b.o)
                   from unnest(array['planung', 'terrain', 'leistung', 'projekte', 'geld', 'ressourcen', 'konformitaet', 'kommunikation', 'ablaeufe', 'zentral'])
                        with ordinality b(b, o)
                   left join (select public.zwilling_selbst_bereich(k.id) b, count(*)::int n from public.zwilling_katalog k
                               where k.art = 'aktion' group by 1) n on n.b = b.b),
    'lohn', 1,
    'vorschau', v_vorschau,
    'jetzt', v_vorschau -> (v_global - 1),
    'darf', coalesce(public.zwilling_regler_leitung(ich) = 'chefin', false));
end;
$$;

create or replace function public.zwilling_selbststaendigkeit_setzen(p_stufe int, p_domaene text default null, p_grund text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_b text := coalesce(nullif(btrim(coalesce(p_domaene, '')), ''), 'global');
  v_alt int;
  v_v int;
begin
  ich := public.zwilling_regler_garde();
  if public.zwilling_regler_leitung(ich) is distinct from 'chefin' then
    raise exception 'Nur die Geschäftsführung stellt die Selbstständigkeit ein' using errcode = '42501';
  end if;
  if not public.zwilling_autopilot_an() then
    raise exception 'Die Selbstständigkeit ist ausgeschaltet' using errcode = '55000';
  end if;
  if v_b in ('lohn', 'paie') then raise exception 'Lohn bleibt immer Stufe 1' using errcode = '22023'; end if;
  if v_b not in ('global', 'ablaeufe', 'geld', 'kommunikation', 'konformitaet', 'leistung', 'planung', 'ressourcen', 'terrain', 'zentral', 'projekte')
     or (p_stufe is not null and (p_stufe < 1 or p_stufe > 5)) or (v_b = 'global' and p_stufe is null) then
    raise exception 'Ungültige Stufe' using errcode = '22023';
  end if;
  v_alt := public.zwilling_selbst_wert(v_b);
  select coalesce(max(s.version), 0) + 1 into v_v from public.zwilling_selbststaendigkeit s where s.bereich = v_b;
  insert into public.zwilling_selbststaendigkeit (bereich, stufe, version, grund, von)
  values (v_b, p_stufe, v_v, left(nullif(btrim(coalesce(p_grund, '')), ''), 300), ich);
  insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
  values ('autonomie', 'bereich:' || v_b, jsonb_build_object('stufe', v_alt), jsonb_build_object('stufe', p_stufe, 'version', v_v),
          nullif(btrim(coalesce(p_grund, '')), ''), ich, 'chefin');
  return jsonb_build_object('bereich', v_b, 'stufe', p_stufe, 'vorher', v_alt, 'version', v_v);
end;
$$;

do $rv$
declare f text;
begin
  foreach f in array array['zwilling_autopilot_projekte(text)', 'zwilling_autopilot_frei(text)', 'zwilling_selbst_bereich(text)',
    'zwilling_selbst_wert(text)', 'zwilling_selbst_stufe_mit(text, integer)', 'zwilling_autonomie_grenze(text)', 'zwilling_autonomie_stufe(text)',
    'autopilot_bereich(text)', 'autopilot_stufe(text)', 'autopilot_an(text)', 'autopilot_tx(text)', 'zwilling_selbst_vorschau()'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
  foreach f in array array['zwilling_autonomie_setzen(text, integer, text)', 'zwilling_selbststaendigkeit_lesen()',
    'zwilling_selbststaendigkeit_setzen(integer, text, text)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated, service_role', f);
  end loop;
end;
$rv$;
