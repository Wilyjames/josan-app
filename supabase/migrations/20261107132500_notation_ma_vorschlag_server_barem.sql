-- =============================================================================
-- 20261107132500 · LAUF 4 · lot notation-brett — N-1, N-2 (BLOQUANTS droits), N-3 (Wortlaut 32), N-4 (adresse).
-- Audit C.aud-doku (origin/coord/audit-dokumente @ aef34a0ac, AUDIT-dokumente.md).
-- =============================================================================
-- CONSTAT
--   N-1  Le Mitarbeiter réécrivait le `delta` de SA proposition de malus encore
--        ouverte (−5 → +1, notiz « pünktlich ») par app_state_eigen_schreiben :
--        la part notenVorschlaege (20261027040100 l.572) était « schreiben:eigen »
--        sans champ protégé, et la règle trg_15 (20261027035900 l.1090) admettait
--        toute modification d'une entrée à lui. ereignisEntscheiden posait ensuite
--        ce delta tel quel.
--   N-2  Il déposait lui-même une « proposition » {quelle:puenktlichkeit,
--        status:vorgeschlagen, delta:40} : rien ne bornait delta.
--   N-3  Sa projection portait delta, status:angenommen, begruendung et le barème
--        `regeln` : la note est interne (Wortlaut n°32).
--
-- LE GESTE LÉGITIME QUI RESTE : le check-in du téléphone (antraege#checkinBuchen)
--   écrit d'abord SON check-in (state:sonstige_antraege.checkins), puis
--   notation#puenktlichkeitBuchen dépose UNE proposition pour ce check-in.
--
-- LA RÈGLE (serveur)
--   ① trg_15 (app_state_ma_schreibregel state:notation) : notenVorschlaege
--      « nur_neu » — le MA ne modifie plus aucune entrée existante (N-1) ; il
--      ajoute, ne retire pas (kein_weg, inchangé).
--   ② trg_14n_notation_ma_vorschlag (BEFORE, avant trg_15) : une proposition
--      AJOUTÉE par une session Mitarbeiter doit nommer par refId UN check-in
--      à lui (state:sonstige_antraege), d'une Schicht qui note (ni zu_frueh ni
--      andere_schicht), sans proposition déjà faite pour ce refId. Le serveur
--      RÉÉCRIT alors les champs de la note depuis ce check-in et le barème du
--      serveur (state:notation.regeln, même calcul que notation/logic.js
--      puenktlichkeitDelta) : delta, minutenVerspaetung, notiz, status,
--      mitarbeiterId, et vide la décision. Ce que l'écran envoie pour ces
--      champs ne compte pas (N-2). Sans check-in à lui : refus 42501.
--   ③ app_state_eigen_spec state:notation : notenVorschlaege ne montre plus
--      que l'identité de la proposition (id, mitarbeiterId, quelle, refId,
--      refTabelle, baustelle, am, createdAt) — ni delta, ni status, ni
--      begruendung, ni minutes ; la part `regeln` sort de la projection (N-3).
--      Le client du MA ne calcule plus le barème : le serveur le fait (②).
--
-- RESTE (noté, hors lot) : les minutes du check-in sont calculées par le
--   téléphone (antraege/logic.js puenktlichkeit) ; un check-in falsifié reste
--   un check-in, que la Dispo corrige par checkinKorrigieren. Le barème, lui,
--   n'est plus entre ses mains.
--
-- Bancs : src/__tests__/notation-brett/notation-ma-eigen-schreiben-pglite.test.js
--   (N1, N4, N5 rouges sans ce fichier) ; notation-ma-vorschlag-legitim-pglite.test.js.
-- ROLLBACK :
--   drop trigger if exists trg_14n_notation_ma_vorschlag on public.app_state;
--   drop function if exists public.notation_ma_vorschlag_barem();
--   drop function if exists public.notation_puenktlichkeit_delta(numeric, jsonb);
--   update public.app_state_ma_schreibregel set regel = regel #- '{teile,notenVorschlaege,nur_neu}' where muster = 'state:notation';
--   rejouer la part state:notation de 20261027040100 (teile) — la clé « dispo » (20261029180500) reste.
-- =============================================================================

-- ① trg_15 : plus de modification d'une proposition par le MA.
update public.app_state_ma_schreibregel
   set regel = jsonb_set(regel, '{teile,notenVorschlaege,nur_neu}', 'true'::jsonb),
       notiz = 'Notation : sa reponse a une Stellungnahme ; la proposition de ponctualite de son propre check-in, deposee une fois, jamais modifiee (notation-brett 07.11 : le serveur pose delta et minutes, 20261107132500).'
 where muster = 'state:notation'
   and regel #> '{teile,notenVorschlaege}' is not null;

-- ③ la projection MA : sans points ni barème.
-- ④ (N-4, Majeur) : la Stellungnahme garde `erstelltVon` — le RÔLE Dispo qui l'a
--    demandée (StellungnahmeBereich : erstelltVon = akteur = drole, App.jsx) —
--    pour que la cloche « Stellungnahme beantwortet » partie du téléphone aille
--    à ce rôle (notation/repository.js stellungnahmeAntworten) et non toujours à
--    l'Einsatzleiter. Le MA ne le change pas (eigen_aenderbar : antworten seul).
update public.app_state_eigen_spec
   set spec = jsonb_set(spec, '{teile}', (
         select coalesce(jsonb_agg(
                  case when x.t ->> 'feld' = 'notenVorschlaege'
                       then x.t || '{"eigen_felder": ["id", "mitarbeiterId", "quelle", "refId", "refTabelle", "baustelle", "am", "createdAt"]}'::jsonb
                       when x.t ->> 'feld' = 'stellungnahmen' and jsonb_typeof(x.t -> 'eigen_felder') = 'array'
                            and not (x.t -> 'eigen_felder') ? 'erstelltVon'
                       then jsonb_set(x.t, '{eigen_felder}', (x.t -> 'eigen_felder') || '["erstelltVon"]'::jsonb)
                       else x.t end order by x.o), '[]'::jsonb)
           from jsonb_array_elements(spec -> 'teile') with ordinality x(t, o)
          where x.t ->> 'feld' is distinct from 'regeln')),
       notiz = 'MA : les Stellungnahmen ou il est nomme (objet, chantier, date, statut, SA reponse — jamais les autres noms, le recit ni la Schuldfrage, n°32) ; de ses propositions de ponctualite (Check-in) seulement leur identite. Ni note, ni delta, ni decision, ni bareme (notation-brett 07.11, 20261107132500).'
 where grundschluessel = 'state:notation';

-- ② le barème du serveur — miroir de notation/logic.js puenktlichkeitDelta et
-- notationRegelnMitStandard (bonus 1, toleranz 5, leicht 15 → −2, au-delà −5).
create or replace function public.notation_puenktlichkeit_delta(p_minuten numeric, p_regeln jsonb)
returns numeric
language plpgsql
immutable
set search_path to 'public', 'pg_temp'
as $$
declare
  r  jsonb := case when jsonb_typeof(p_regeln) = 'object' then p_regeln else '{}'::jsonb end;
  p  jsonb;
  m  numeric := coalesce(p_minuten, 0);
  zahl jsonb;
begin
  if (r #> '{aktiv,puenktlichkeit}') = 'false'::jsonb then return 0; end if;
  p := '{"bonus": 1, "toleranzMinuten": 5, "leichtMinuten": 15, "leichtDelta": -2, "starkDelta": -5}'::jsonb
       || coalesce((select jsonb_object_agg(x.key, x.value) from jsonb_each(
                      case when jsonb_typeof(r -> 'puenktlichkeit') = 'object' then r -> 'puenktlichkeit' else '{}'::jsonb end) x
                     where jsonb_typeof(x.value) = 'number'), '{}'::jsonb);
  if m <= 0 then return (p ->> 'bonus')::numeric; end if;
  if m <= (p ->> 'toleranzMinuten')::numeric then return 0; end if;
  if m <= (p ->> 'leichtMinuten')::numeric then return (p ->> 'leichtDelta')::numeric; end if;
  return (p ->> 'starkDelta')::numeric;
end;
$$;
revoke all on function public.notation_puenktlichkeit_delta(numeric, jsonb) from public, anon, authenticated;

create or replace function public.notation_ma_vorschlag_barem()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_alt    jsonb;
  v_neu    jsonb;
  v_pf     text := case when new.key like 'demo:%' then 'demo:' else '' end;
  v_ids    text[];
  v_akte   record;
  v_sonst  jsonb;
  v_altids text[];
  v_altref text[];
  v_liste  jsonb := '[]'::jsonb;
  e        jsonb;
  c        jsonb;
  v_min    numeric;
  v_delta  numeric;
  v_ref    text;
  v_gesehen text[] := '{}';
begin
  if not public.app_state_ma_sitzung() then return new; end if;
  begin
    v_neu := new.value::jsonb;
    v_alt := case when tg_op = 'UPDATE' then old.value::jsonb
                  else (select s.value::jsonb from public.app_state s where s.key = new.key) end;
  exception when others then
    return new;   -- illisible : trg_15 refuse (« der Speicher ist nicht lesbar »)
  end;
  if jsonb_typeof(v_neu) <> 'object' or jsonb_typeof(v_neu -> 'notenVorschlaege') <> 'array' then return new; end if;
  select coalesce(array_agg(x ->> 'id'), '{}'), coalesce(array_agg(x ->> 'refId') filter (where coalesce(x ->> 'refId', '') <> ''), '{}')
    into v_altids, v_altref
    from jsonb_array_elements(case when jsonb_typeof(v_alt -> 'notenVorschlaege') = 'array'
                                   then v_alt -> 'notenVorschlaege' else '[]'::jsonb end) x;
  if not exists (select 1 from jsonb_array_elements(v_neu -> 'notenVorschlaege') x
                  where jsonb_typeof(x) <> 'object' or not ((x ->> 'id') = any (v_altids))) then
    return new;   -- aucune proposition ajoutée : trg_15 juge le reste
  end if;
  select a.ma_id, a.ma_name into v_akte from public.app_state_ma_akte() a;
  v_ids := array_remove(array[v_akte.ma_id], null) || coalesce(public.app_state_eigene_ids(), '{}'::text[]);
  begin
    select s.value::jsonb into v_sonst from public.app_state s where s.key = v_pf || 'state:sonstige_antraege';
  exception when others then v_sonst := null;
  end;
  for e in select x from jsonb_array_elements(v_neu -> 'notenVorschlaege') with ordinality y(x, o) order by o loop
    if jsonb_typeof(e) = 'object' and (e ->> 'id') = any (v_altids) then
      v_liste := v_liste || jsonb_build_array(e);
      continue;
    end if;
    v_ref := nullif(btrim(coalesce(e ->> 'refId', '')), '');
    if jsonb_typeof(e) <> 'object' or coalesce(e ->> 'id', '') = '' or v_ref is null then
      raise exception 'Keine Berechtigung — ein Notenvorschlag des Mitarbeiterkontos braucht seinen Check-in'
        using errcode = '42501';
    end if;
    if v_ref = any (v_altref) or v_ref = any (v_gesehen) then
      raise exception 'Keine Berechtigung — für diesen Check-in liegt schon ein Notenvorschlag vor'
        using errcode = '42501';
    end if;
    c := null;
    select x into c
      from jsonb_array_elements(case when jsonb_typeof(v_sonst -> 'checkins') = 'array' then v_sonst -> 'checkins' else '[]'::jsonb end) x
     where jsonb_typeof(x) = 'object' and x ->> 'id' = v_ref
       and btrim(coalesce(x ->> 'mitarbeiterId', '')) = any (v_ids)
     limit 1;
    if c is null or coalesce(c ->> 'stufe', '') in ('zu_frueh', 'andere_schicht') then
      raise exception 'Keine Berechtigung — der Notenvorschlag nennt keinen eigenen Check-in'
        using errcode = '42501';
    end if;
    v_min := case when jsonb_typeof(c -> 'minuten') = 'number' then (c ->> 'minuten')::numeric else 0 end;
    v_delta := public.notation_puenktlichkeit_delta(v_min, v_alt -> 'regeln');
    v_gesehen := v_gesehen || v_ref;
    v_liste := v_liste || jsonb_build_array(e || jsonb_build_object(
      'mitarbeiterId', c -> 'mitarbeiterId', 'quelle', 'puenktlichkeit', 'status', 'vorgeschlagen',
      'delta', to_jsonb(v_delta), 'minutenVerspaetung', to_jsonb(v_min), 'refTabelle', 'checkins',
      'notiz', 'Check-in: ' || case when v_min <= 0 then 'pünktlich' else v_min::text || ' Min. später' end,
      'entschiedenAm', null, 'entschiedenVon', null, 'begruendung', null, 'ereignisId', null));
  end loop;
  new.value := jsonb_set(v_neu, '{notenVorschlaege}', v_liste)::text;
  return new;
end;
$$;
revoke all on function public.notation_ma_vorschlag_barem() from public, anon, authenticated;

drop trigger if exists trg_14n_notation_ma_vorschlag on public.app_state;
create trigger trg_14n_notation_ma_vorschlag
  before insert or update on public.app_state
  for each row when (new.key in ('state:notation', 'demo:state:notation'))
  execute function public.notation_ma_vorschlag_barem();
