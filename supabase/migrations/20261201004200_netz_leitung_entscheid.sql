-- =============================================================================
-- 20261201004200 · NETZ — LE BILDSCHIRM DE LA LEITUNG : décider les propositions du moteur (lot « netz-leitung-entscheid »,
-- demande de M3, 01.12, M9). BROUILLON M9 — POSÉ PAR M3 SEULEMENT, après son GO. Prérequis : 20261201001000…004100
-- (posées telles quelles, plus jamais modifiées).
--
-- UNE CLÉ read_from NEUVE, AUS (absente) : netz:leitung_entscheid_1201. Garde canonique :
--   coalesce((select value->>'netz:leitung_entscheid_1201' from public.app_config where key='read_from'),'') = 'an'
-- AUS = les deux portes neuves répondent 55000 AVANT toute autre lecture (ni rôle, ni moteur, ni table du moteur) et
-- n'écrivent rien. AN = en plus les gardes EXISTANTES de la Leitung : netz_motor_leitung() (tagesbericht_ablauf_konto() =
-- 'leitung' ET netz:motor_1201, sinon 42501). Écran : clé CLIENT netz:leitung_bildschirm_1201 (src/modules/tagesbericht/
-- schalter.js, netzLeitungAn), AUS.
--
-- OBJETS NEUFS (aucune table, aucune colonne, aucune fonction existante redéfinie ; le nombre de fonctions netz_motor_%
-- reste 28 — les noms neufs sont netz_leitung_%) :
--   netz_leitung_entscheid_an()  — la clé (service_role seul) ;
--   netz_leitung_wer()           — la clé (55000) PUIS netz_motor_leitung() (42501) ; → auth.uid() (service_role seul) ;
--   netz_leitung_person(text, uuid) — « ich » / « motor » / le rôle (profiles.drole) / « andere » : JAMAIS un uuid
--                                  (doctrine du banc netz-steuerung-1201 ⑥) (service_role seul) ;
--   netz_leitung_lesen()         — PORTE de lecture (authenticated) : testmodus, stufen_an, dernier passage, les compteurs
--                                  vorgeschlagen / wuerde_laeuten / glocken de letzte_zaehler, le nombre d'étapes ouvertes ;
--                                  `offen` = les gestes vorgeschlagen / wartet (non simulés : ce que netz_motor_lesen liste) ;
--                                  `schritte` = les étapes OUVERTES (netz_motor_vorgaenge offen) qui portent au moins une
--                                  fermeture refusée (zustand abgelehnt / eingespruch ; fakt_weg_am, qui et quand) — c'est sur
--                                  elles que « nicht mehr verfolgen » a un sens (fiche netz-motor-1201, « Für den
--                                  Leitungs-Bildschirm ») ; `entschieden` = les 30 dernières décisions humaines (qui = « ich »
--                                  ou un rôle). PSEUDONYMISÉ : aucune forme d'uuid dans la réponse — ni personne (traeger,
--                                  erledigt_von, empfaenger : rôle / « ich » / un nombre), ni geste, ni étape : un geste est
--                                  désigné par un JETON `ref` = netz_zwilling_pseudo(id, sel) (« pt_ » + 12 hex) ; anlass,
--                                  signal, ablauf_id, funktion_id passent par netz_zwilling_pseudo avec le même sel. Le sel
--                                  est STABLE pour la personne qui lit ('netz_leitung:' || auth.uid()) : le jeton lu est
--                                  celui que la décision reconnaît ;
--   netz_leitung_entscheiden(text, text) — PORTE de décision (authenticated) : (ref, wahl) ; retrouve LE geste non simulé
--                                  dont le jeton (même sel, même personne) est ref, puis APPELLE netz_motor_entscheiden(id,
--                                  wahl) TELLE QU'ELLE EST (001600 : ja / nein / nicht_mehr_verfolgen ; ja refusé 55000 en
--                                  mode test ; journal erledigt_von / geschlossen_von = auth.uid() de la Leitung, son propre
--                                  JWT). Réponse sans uuid (ref, zustand, vorgang, grund).
-- POURQUOI UN WRAPPER plutôt que netz_motor_entscheiden directement : (a) la clé neuve doit pouvoir tout couper (AUS =
-- 55000, rien lu ni écrit) sans toucher la RPC posée ; (b) l'écran ne voit jamais un uuid, il ne peut donc décider que
-- par le jeton. Aucun motif exigé : netz_motor_entscheiden n'en prend pas (seuls stufe_setzen / einstellungen_setzen en
-- exigent, et cet écran ne les appelle pas). Aucune décision groupée, aucun automatisme : une porte = un geste.
-- AUCUN passage testmodus=false ni netz:echtbetrieb_freigabe ici (réservé à la décision écrite de la propriétaire).
-- PAIE : aucune table de Lohn, Urlaub, Abwesenheit, Zeitbefund, Stundenzettel n'est lue. Aucun DELETE, aucun DROP.
-- Inverse : supabase/rollback/20261201004200_netz_leitung_entscheid_inverse.sql (JAMAIS JOUÉ D'OFFICE ; 55000 tant qu'une
-- clé netz:* est "an" ; retire les cinq fonctions neuves ; aucune donnée touchée).
-- Fiche : docs/schalter/netz-leitung-entscheid-1201.md
-- Banc : src/lib/zwilling/__tests__/netz-leitung-entscheid-1201-pglite.test.js
-- =============================================================================

create or replace function public.netz_leitung_entscheid_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select value->>'netz:leitung_entscheid_1201' from public.app_config where key='read_from'),'') = 'an';
$$;
revoke all on function public.netz_leitung_entscheid_an() from public, anon, authenticated;
grant execute on function public.netz_leitung_entscheid_an() to service_role;

create or replace function public.netz_leitung_wer()
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.netz_leitung_entscheid_an() then
    raise exception 'Der Leitungs-Bildschirm des Netzes ist ausgeschaltet' using errcode = '55000';
  end if;
  return public.netz_motor_leitung();   -- 42501 : pas la Leitung, ou le moteur éteint
end;
$$;
revoke all on function public.netz_leitung_wer() from public, anon, authenticated;
grant execute on function public.netz_leitung_wer() to service_role;

create or replace function public.netz_leitung_person(p_wer text, p_ich uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when p_wer is null then null
    when p_wer = 'motor' then 'motor'
    when p_ich is not null and p_wer = p_ich::text then 'ich'
    else coalesce((select nullif(pr.drole, '') from public.profiles pr where pr.id::text = p_wer and pr.drole !~* '[0-9a-f]{8}-?[0-9a-f]{4}'), 'andere')
  end;
$$;
revoke all on function public.netz_leitung_person(text, uuid) from public, anon, authenticated;
grant execute on function public.netz_leitung_person(text, uuid) to service_role;

create or replace function public.netz_leitung_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_leitung_wer();   -- 55000 (clé neuve AUS) avant toute lecture ; puis 42501 (Leitung, moteur)
  v_salz text := 'netz_leitung:' || v_wer::text;
  u public.netz_motor_uhr;
  z jsonb;
begin
  select * into u from public.netz_motor_uhr where id = 1;
  z := coalesce(u.letzte_zaehler, '{}'::jsonb);
  return jsonb_build_object(
    'testmodus', public.netz_motor_testmodus(),
    'stufen_an', public.netz_motor_schalter('netz:stufen_1201'),
    'letzter_lauf', u.letzter_lauf, 'letzter_modus', u.letzter_modus,
    'zaehler', jsonb_build_object('vorgeschlagen', z -> 'vorgeschlagen', 'wuerde_laeuten', z -> 'wuerde_laeuten', 'glocken', z -> 'glocken'),
    'vorgaenge_offen', (select count(*) from public.netz_motor_vorgaenge v where v.stand = 'offen'),
    'offen', coalesce((select jsonb_agg(jsonb_build_object(
               'ref', public.netz_zwilling_pseudo(a.id::text, v_salz), 'aktion', a.aktion,
               'schritt', public.netz_zwilling_pseudo(a.vorgang_id::text, v_salz),
               'ablauf_id', public.netz_zwilling_pseudo(a.ablauf_id, v_salz), 'nr', a.nr,
               'anlass', public.netz_zwilling_pseudo(a.anlass, v_salz), 'signal', public.netz_zwilling_pseudo(a.signal, v_salz),
               'palier', a.palier, 'grund', a.grund, 'stufe', a.stufe, 'schutz', a.schutz, 'zustand', a.zustand,
               'empfaenger', coalesce(cardinality(a.empfaenger), 0), 'faellig_ab', a.faellig_ab, 'erstellt_am', a.erstellt_am)
               order by a.erstellt_am desc, a.id)
             from (select * from public.netz_motor_aktionen x where not x.simuliert and x.zustand in ('vorgeschlagen', 'wartet')
                   order by x.erstellt_am desc, x.id limit 200) a), '[]'::jsonb),
    'schritte', coalesce((select jsonb_agg(jsonb_build_object(
               'ref', public.netz_zwilling_pseudo(v.id::text, v_salz),
               'aktion_ref', (select public.netz_zwilling_pseudo(b.id::text, v_salz) from public.netz_motor_aktionen b
                               where b.vorgang_id = v.id and not b.simuliert and b.aktion = 'schliessen' and b.zustand in ('abgelehnt', 'eingespruch')
                               order by b.erledigt_am desc nulls last, b.id limit 1),
               'ablauf_id', public.netz_zwilling_pseudo(v.ablauf_id, v_salz), 'nr', v.nr,
               'anlass', public.netz_zwilling_pseudo(v.anlass, v_salz), 'signal', public.netz_zwilling_pseudo(v.signal, v_salz),
               'funktion_id', public.netz_zwilling_pseudo(v.funktion_id, v_salz), 'herkunft', v.herkunft,
               'traeger', public.netz_leitung_person(v.traeger::text, v_wer), 'traeger_art', v.traeger_art,
               'frist', v.frist, 'eroeffnet_am', v.eroeffnet_am,
               'abgelehnt', (select jsonb_agg(jsonb_build_object('ref', public.netz_zwilling_pseudo(b.id::text, v_salz), 'zustand', b.zustand,
                               'grund', b.grund, 'erledigt_am', b.erledigt_am, 'von', public.netz_leitung_person(b.erledigt_von, v_wer),
                               'fakt_weg_am', b.fakt_weg_am) order by b.erledigt_am, b.id)
                             from public.netz_motor_aktionen b
                             where b.vorgang_id = v.id and not b.simuliert and b.aktion = 'schliessen' and b.zustand in ('abgelehnt', 'eingespruch')))
               order by v.frist nulls last, v.eroeffnet_am, v.id)
             from (select * from public.netz_motor_vorgaenge x where x.stand = 'offen'
                     and exists (select 1 from public.netz_motor_aktionen b where b.vorgang_id = x.id and not b.simuliert
                                   and b.aktion = 'schliessen' and b.zustand in ('abgelehnt', 'eingespruch'))
                   order by x.frist nulls last, x.eroeffnet_am, x.id limit 200) v), '[]'::jsonb),
    'entschieden', coalesce((select jsonb_agg(jsonb_build_object(
               'ref', public.netz_zwilling_pseudo(a.id::text, v_salz), 'aktion', a.aktion,
               'ablauf_id', public.netz_zwilling_pseudo(a.ablauf_id, v_salz), 'nr', a.nr,
               'anlass', public.netz_zwilling_pseudo(a.anlass, v_salz), 'zustand', a.zustand, 'grund', a.grund,
               'erledigt_am', a.erledigt_am, 'von', public.netz_leitung_person(a.erledigt_von, v_wer))
               order by a.erledigt_am desc, a.id)
             from (select * from public.netz_motor_aktionen x where not x.simuliert and x.erledigt_von is not null and x.erledigt_von <> 'motor'
                   order by x.erledigt_am desc nulls last, x.id limit 30) a), '[]'::jsonb));
end;
$$;
revoke all on function public.netz_leitung_lesen() from public, anon;
grant execute on function public.netz_leitung_lesen() to authenticated, service_role;

create or replace function public.netz_leitung_entscheiden(p_ref text, p_wahl text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_leitung_wer();   -- 55000 (clé neuve AUS) avant toute lecture ; puis 42501 (Leitung, moteur)
  v_salz text := 'netz_leitung:' || v_wer::text;
  v_ids uuid[];
  r jsonb;
begin
  if p_ref is null or p_ref !~ '^pt_[0-9a-f]{12}$' then
    raise exception 'Bezug ungültig' using errcode = '22023';
  end if;
  if p_wahl is null or p_wahl not in ('ja', 'nein', 'nicht_mehr_verfolgen') then
    raise exception 'Entscheidung ungültig (ja, nein, nicht_mehr_verfolgen)' using errcode = '22023';
  end if;
  select array_agg(a.id) into v_ids from public.netz_motor_aktionen a
   where not a.simuliert and public.netz_zwilling_pseudo(a.id::text, v_salz) = p_ref;
  if coalesce(cardinality(v_ids), 0) <> 1 then
    raise exception 'Aktion unbekannt' using errcode = '22023';
  end if;
  r := public.netz_motor_entscheiden(v_ids[1], p_wahl);   -- la RPC posée (001600), telle quelle : contrôle, journal, testmodus
  return jsonb_build_object('ref', p_ref, 'zustand', r -> 'zustand')
      || case when r ? 'vorgang' then jsonb_build_object('vorgang', r -> 'vorgang', 'grund', r -> 'grund') else '{}'::jsonb end;
end;
$$;
revoke all on function public.netz_leitung_entscheiden(text, text) from public, anon;
grant execute on function public.netz_leitung_entscheiden(text, text) to authenticated, service_role;
