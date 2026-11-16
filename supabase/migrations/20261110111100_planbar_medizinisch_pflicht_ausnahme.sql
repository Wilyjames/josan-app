-- =============================================================================
--  HOTFIX SPERRE (10.11.2026) — BAHNARZT UND PSYCHO SPERREN HELFER, BAHNERDER
--  (BAE) UND SAS NICHT.
--
--  ORDRE DU PROPRIÉTAIRE (Wilfrid, 10.11.2026), mot pour mot : « La fonction SAS
--  et Bahnerder et Helfer n'ont pas de Sperre sur le Bahnarzt et le Psycho. Donc,
--  quand on va mettre la Sperre, ça ne doit pas être un facteur bloquant pour ces
--  trois fonctions-là. »
--
--  LA RÈGLE (côté client : src/modules/verwaltung/pflichtAusnahme.js, lue par
--  istVoraussetzung / betroffeneFunktionen de verwaltung/logic.js) : un type
--  PFLICHT dont le nom contient « bahnarzt » ou « psycholog » (minuscules, « ä »
--  lu « a ») ne ferme pas les fonctions 200 Helfer, 250 Bahnerder, 300 SAS. Il
--  ferme toujours les autres ; tout AUTRE Pflicht ferme toujours tout.
--
--  CE QUE CETTE MIGRATION FAIT — trois corps de fonction, rien d'autre :
--
--  ① public.planbar_medizinisch(p_fragen jsonb) — le oui / non du serveur pour
--    les profils qui ne lisent pas le médical (planificateurs, paie). Corps de
--    20261106120500 recopié à l'identique, avec UNE addition : un motif issu
--    d'un tel type porte un champ de plus, « ausser » = les clés des trois
--    fonctions (calculées par app_state_fn_schluessel, comme « fuer »). Le
--    serveur ne connaît pas la fonction demandée (il répond par personne et
--    jour) et le motif ne nomme pas le type : sans ce champ, le client masqué ne
--    peut pas savoir qu'un motif Pflicht vient du Bahnarzt.
--    TOUS LES AUTRES CHAMPS SONT IDENTIQUES : la réponse nouvelle, « ausser »
--    retiré puis motifs dédoublonnés, est l'ancienne (un motif exempté et un
--    motif non exempté de même état restent deux motifs : c'est voulu, le second
--    ferme tout). Un client d'avant ignore le champ ; un client d'après, devant
--    un serveur d'avant, garde le comportement d'avant.
--
--  ② public.ma_voraussetzung_offen(p_ma uuid) et
--  ③ public.ma_gesperrte_funktionen(p_ma uuid) — le miroir en table
--    (mitarbeiter.planbar / gesperrte_funktionen, posés par
--    mitarbeiter_planbar_setzen, qui sonne « Mitarbeiter nicht planbar »). Corps
--    de 20261027030500, même exemption : sans elle le serveur aurait fermé — et
--    sonné — un Helfer que l'écran laisse planifier. Un homme SANS fonction au
--    registre reste jugé comme avant (le Pflicht lui est dû).
--
--  NON TOUCHÉ : signatures, stable / security definer, search_path, gardes,
--  bornes, droits (revoke / grant rejoués à l'identique pour ①, inchangés pour
--  ② ③ : create or replace garde les droits), aucune donnée. AUCUN RECALCUL :
--  mitarbeiter.planbar d'un homme déjà fermé se réaligne à sa prochaine écriture
--  de pièce (trg_60_planbar), comme toute règle du miroir.
--
--  ROLLBACK : rejouer planbar_medizinisch de 20261106120500, et
--  ma_voraussetzung_offen / ma_gesperrte_funktionen de 20261027030500 (puis
--  alter function … set search_path = public, pg_temp, comme 20261103180370).
--  REJOUABLE : create or replace + revoke / grant.
--  Banc : src/__tests__/hotfix-sperre-1011/hotfix-sperre-medizin-pglite.test.js
--         (parité ancien / nouveau, « ausser » sur ces deux types seulement,
--          le miroir) ; src/__tests__/droits-fuites/b2-verwaltung-medizin-pglite
--          reste vert.
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public.planbar_medizinisch(p_fragen jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_vw     jsonb;
  v_sd     jsonb;
  v_regel0 text;
  v_ktx    jsonb;
  v_fenster daterange := public.planbar_medizinisch_fenster();
  v_typen  jsonb := '[]'::jsonb;   -- [{id, pflicht, fuer:[clés], aus}] des types cachés qui sont une Voraussetzung
  v_ausser jsonb;                  -- HOTFIX SPERRE 10.11.2026 : les clés de Helfer, Bahnerder, SAS
  v_med    text[];
  v_docs   jsonb;                  -- maId → ses pièces de ces types, dans l'ordre du dossier, sans les supprimées
  f        jsonb;
  t        jsonb;
  d        jsonb;
  v_aus    jsonb := '[]'::jsonb;
  v_gr     jsonb;
  v_ma     text;
  v_tag    date;
  v_regel  text;
  v_ab     date;
  v_gue    boolean;
  v_pr     text;
  v_zae    boolean;
  b_da     boolean;
  b_zae    boolean;
  b_gue    boolean;
  b_ab     text;
  v_motiv  text;
  v_n      int := 0;
begin
  if not public.planbar_medizinisch_berechtigt() then
    raise exception 'planbar_medizinisch : keine Berechtigung' using errcode = '42501';
  end if;
  if jsonb_typeof(p_fragen) <> 'array' then
    raise exception 'planbar_medizinisch : fragen ist keine Liste' using errcode = '22023';
  end if;
  if jsonb_array_length(p_fragen) > 5000 then
    raise exception 'planbar_medizinisch : höchstens 5000 Fragen je Aufruf' using errcode = '22023';
  end if;
  -- toutes les questions d'abord : une seule hors de l'horizon refuse l'appel entier
  for f in select x from jsonb_array_elements(p_fragen) x loop
    v_n := v_n + 1;
    if jsonb_typeof(f) <> 'object' or btrim(coalesce(f ->> 'maId', '')) = '' or coalesce(f ->> 'datum', '') !~ '^\d{4}-\d{2}-\d{2}$' then
      raise exception 'planbar_medizinisch : Frage % ohne maId oder Datum (JJJJ-MM-TT)', v_n using errcode = '22023';
    end if;
    begin
      v_tag := (f ->> 'datum')::date;
    exception when others then
      raise exception 'planbar_medizinisch : Frage % — Datum ungültig', v_n using errcode = '22023';
    end;
    if not (v_fenster @> v_tag) then
      raise exception 'planbar_medizinisch : Frage % — Datum % außerhalb des Zeitraums % (Lohn des Vormonats bis Planung)', v_n, v_tag, v_fenster
        using errcode = '22023';
    end if;
  end loop;
  begin
    select a.value::jsonb into v_vw from public.app_state a where a.key = 'state:verwaltung';
  exception when others then v_vw := null;
  end;
  begin
    select a.value::jsonb into v_sd from public.app_state a where a.key = 'app:stammdaten';
  exception when others then v_sd := null;
  end;
  v_regel0 := case when v_sd ->> 'dokumentRegel' = 'auch_fehlend' then 'auch_fehlend' else 'nur_abgelaufen' end;
  v_ktx := public.app_state_fn_kontext(coalesce(v_sd, '{}'::jsonb));
  -- HOTFIX SPERRE 10.11.2026 : les fonctions que Bahnarzt et Psycho ne ferment pas, avec la même clé que `fuer`
  v_ausser := jsonb_build_array(public.app_state_fn_schluessel('HELFER', v_ktx), public.app_state_fn_schluessel('BAE', v_ktx),
                                public.app_state_fn_schluessel('SAS', v_ktx));
  -- les types dont les pièces sont cachées (médical, ou non classé), avec leurs clés — calculées ICI
  for t in select x from jsonb_array_elements(case when jsonb_typeof(v_vw -> 'dokumentTypen') = 'array' then v_vw -> 'dokumentTypen' else '[]' end) x loop
    if jsonb_typeof(t) <> 'object' then continue; end if;
    if nullif(t ->> 'kategorie', '') is not null and t ->> 'kategorie' <> 'medizinisch' then continue; end if;
    v_typen := v_typen || jsonb_build_array(jsonb_build_object('id', t ->> 'id', 'pflicht', public.app_state_js_wahr(t -> 'pflicht'),
      -- HOTFIX SPERRE 10.11.2026 : un Pflicht dont le nom contient « bahnarzt » ou « psycholog » (pflichtAusnahme.js)
      'aus', public.app_state_js_wahr(t -> 'pflicht')
             and translate(lower(coalesce(case when jsonb_typeof(t -> 'name') in ('string', 'number', 'boolean') then t ->> 'name' end, '')), 'äÄ', 'aa') ~ '(bahnarzt|psycholog)',
      'fuer', coalesce((select jsonb_agg(k order by n) from (
                 select k, min(n) as n from (
                   select public.app_state_fn_schluessel(case when jsonb_typeof(e) = 'string' then e #>> '{}' when jsonb_typeof(e) in ('number', 'boolean') then e::text else '' end, v_ktx) as k, n
                     from jsonb_array_elements(case when jsonb_typeof(t -> 'voraussetzungFuerFunktionen') = 'array' then t -> 'voraussetzungFuerFunktionen' else '[]' end)
                          with ordinality y(e, n)) z
                  where k is not null group by k) w), '[]'::jsonb)));
  end loop;
  -- istVoraussetzung sans fonctions (« pour quelqu'un ») : Pflicht, ou au moins une fonction visée
  v_typen := coalesce((select jsonb_agg(x.ty order by x.n) from jsonb_array_elements(v_typen) with ordinality x(ty, n)
                        where (x.ty ->> 'pflicht')::boolean or jsonb_array_length(x.ty -> 'fuer') > 0), '[]'::jsonb);
  v_med := array(select y.ty ->> 'id' from jsonb_array_elements(v_typen) y(ty));
  v_docs := coalesce((select jsonb_object_agg(m, ds) from (
              select x.e ->> 'mitarbeiterId' as m, jsonb_agg(x.e order by x.n) as ds
                from jsonb_array_elements(case when jsonb_typeof(v_vw -> 'maDokumente') = 'array' then v_vw -> 'maDokumente' else '[]' end) with ordinality x(e, n)
               where jsonb_typeof(x.e) = 'object' and (x.e ->> 'typId') = any (v_med)
                 and not public.app_state_js_wahr(x.e -> 'deletedAt') and x.e ->> 'mitarbeiterId' is not null
               group by 1) g), '{}'::jsonb);

  for f in select x from jsonb_array_elements(p_fragen) x loop
    v_ma := btrim(f ->> 'maId');
    v_tag := (f ->> 'datum')::date;
    v_regel := v_regel0;   -- TOUR 3 (mineur d) : le régime de la maison (app:stammdaten), jamais celui du client
    v_gr := '[]'::jsonb;
    for t in select x from jsonb_array_elements(v_typen) x loop
      -- l'exemplaire qui compte : celui qui SATISFAIT s'il existe, sinon le plus récent
      b_da := false; b_zae := false; b_gue := false; b_ab := '';
      for d in select x from jsonb_array_elements(coalesce(v_docs -> v_ma, '[]')) x where x ->> 'typId' = t ->> 'id' loop
        if not public.app_state_js_wahr(d -> 'ablaufAm') then
          v_gue := true;
        else
          v_ab := public.app_state_js_tag(d -> 'ablaufAm');
          v_gue := v_ab is null or v_ab >= v_tag;
        end if;
        v_pr := case when public.app_state_js_wahr(d -> 'pruefung') and (d -> 'pruefung' ->> 'status') in ('geprueft', 'unklar', 'ungueltig')
                     then d -> 'pruefung' ->> 'status'
                     when left(case when public.app_state_js_wahr(d -> 'createdAt') then d ->> 'createdAt' else '' end, 10) collate "C" < '2026-08-04' collate "C"
                     then 'geprueft' else 'ungeprueft' end;
        v_zae := v_gue and v_pr = 'geprueft';
        if not b_da or (v_zae and not b_zae)
           or (v_zae = b_zae and (case when public.app_state_js_wahr(d -> 'ablaufAm') then d ->> 'ablaufAm' else '' end) collate "C" > b_ab collate "C") then
          b_da := true; b_zae := v_zae; b_gue := v_gue;
          b_ab := case when public.app_state_js_wahr(d -> 'ablaufAm') then d ->> 'ablaufAm' else '' end;
        end if;
      end loop;
      v_motiv := case when b_da and not b_zae then case when b_gue then 'ungeprueft' else 'abgelaufen' end
                      when not b_da and v_regel = 'auch_fehlend' then 'fehlt'
                      else null end;
      if v_motiv is not null then
        -- betroffeneFunktionen « pour quelqu'un » : un Pflicht ferme tout (aucune nommée), sinon ses fonctions
        v_gr := v_gr || jsonb_build_array(jsonb_build_object('motiv', v_motiv,
                  'funktionen', case when (t ->> 'pflicht')::boolean then '[]'::jsonb else t -> 'fuer' end)
                  -- HOTFIX SPERRE 10.11.2026 : ce motif Pflicht ne ferme pas Helfer, Bahnerder, SAS — le client le lit
                  || case when (t ->> 'aus')::boolean then jsonb_build_object('ausser', v_ausser) else '{}'::jsonb end);
      end if;
    end loop;
    -- deux types en défaut avec le même motif sur les mêmes fonctions : un seul motif (ni type ni nombre)
    v_gr := coalesce((select jsonb_agg(distinct g) from jsonb_array_elements(v_gr) g), '[]'::jsonb);
    v_aus := v_aus || jsonb_build_array(jsonb_build_object('maId', v_ma, 'datum', f ->> 'datum',
               'planbar', jsonb_array_length(v_gr) = 0, 'gruende', v_gr));
  end loop;
  return v_aus;
end;
$$;
revoke all on function public.planbar_medizinisch(jsonb) from public, anon;
grant execute on function public.planbar_medizinisch(jsonb) to authenticated, service_role;

-- ② ---------------------------------------------------------------------------
create or replace function public.ma_voraussetzung_offen(p_ma uuid)
returns boolean
language sql stable
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.dokument_typen t
    where t.aktiv
      -- ① le type conditionne quelqu'un : Pflicht (tout le monde) ou une liste
      --    de fonctions qui touche CELLES de cet homme.
      and (
        -- HOTFIX SPERRE 10.11.2026 : Bahnarzt / Psycho ne sont pas dus à un homme
        -- dont TOUTES les fonctions sont Helfer, Bahnerder ou SAS (liste non vide).
        (t.pflicht and not (
          translate(lower(coalesce(t.name, '')), 'äÄ', 'aa') ~ '(bahnarzt|psycholog)'
          and exists (
            select 1 from unnest(coalesce((select m.funktionen from public.mitarbeiter m where m.id = p_ma), '{}')) f)
          and not exists (
            select 1 from unnest(coalesce((select m.funktionen from public.mitarbeiter m where m.id = p_ma), '{}')) f
            where not coalesce(public.funktions_code(f) in ('200', '250', '300', 'HELFER', 'ARB', 'ARBEITER', 'BAE', 'BE', 'BAHNERDER', 'SAS'), false))))
        or (not coalesce(t.pflicht, false) and exists (
          select 1
          from unnest(coalesce(t.voraussetzung_fuer_funktionen, '{}')) c
          join unnest(coalesce((select m.funktionen from public.mitarbeiter m where m.id = p_ma), '{}')) f
            on public.funktions_code(f) = public.funktions_code(c)
        ))
      )
      -- ② il a déjà été déposé (le « manquant » relève du régime de la maison)
      -- W2 27.10.2026 : « nur_abgelaufen » (le défaut) ne juge qu'un type dont
      -- l'homme a un exemplaire ; « auch_fehlend » ferme aussi sans exemplaire.
      and (exists (
        select 1 from public.ma_dokumente d
        where d.mitarbeiter_id = p_ma and d.typ_id = t.id and d.deleted_at is null)
        or public.dokument_sperrregel() = 'auch_fehlend')
      -- ③ et aucun exemplaire encore valable ne le couvre.
      and not public.dokument_typ_gedeckt(p_ma, t.id)
  );
$$;

-- ③ ---------------------------------------------------------------------------
create or replace function public.ma_gesperrte_funktionen(p_ma uuid)
returns text[]
language plpgsql stable
set search_path = public, pg_temp
as $$
declare
  v_funktionen text[];
  v_gesperrt   text[] := '{}';
  v_typ        record;
  v_regel      text := public.dokument_sperrregel();
begin
  select coalesce(m.funktionen, '{}') into v_funktionen
  from public.mitarbeiter m where m.id = p_ma;
  if v_funktionen is null then
    return '{}';
  end if;

  for v_typ in
    select t.id, t.pflicht, coalesce(t.voraussetzung_fuer_funktionen, '{}') as fuer,
           -- HOTFIX SPERRE 10.11.2026 : Bahnarzt / Psycho
           (t.pflicht and translate(lower(coalesce(t.name, '')), 'äÄ', 'aa') ~ '(bahnarzt|psycholog)') as ausnahme
    from public.dokument_typen t
    where t.aktiv
      and (t.pflicht or array_length(t.voraussetzung_fuer_funktionen, 1) is not null)
  loop
    -- Un type dont un exemplaire valable existe ne ferme rien.
    continue when public.dokument_typ_gedeckt(p_ma, v_typ.id);
    -- …mais il ne ferme que s'il a DÉJÀ été déposé et qu'il est périmé :
    -- « manquant » relève du régime réglé dans l'application.
    -- W2 27.10.2026 : sans exemplaire, ne ferme qu'en régime « auch_fehlend »
    continue when v_regel <> 'auch_fehlend' and not exists (
      select 1 from public.ma_dokumente d
      where d.mitarbeiter_id = p_ma and d.typ_id = v_typ.id and d.deleted_at is null);

    -- HOTFIX SPERRE 10.11.2026 : pour un homme qui a des fonctions, Bahnarzt /
    -- Psycho ferment celles qui ne sont ni Helfer, ni Bahnerder, ni SAS — et
    -- seulement celles-là. Sans fonction au registre : comme avant.
    if v_typ.ausnahme and array_length(v_funktionen, 1) is not null then
      v_gesperrt := array(
        select distinct x from unnest(v_gesperrt || array(
          select f from unnest(v_funktionen) f
          where not coalesce(public.funktions_code(f) in ('200', '250', '300', 'HELFER', 'ARB', 'ARBEITER', 'BAE', 'BE', 'BAHNERDER', 'SAS'), false)
        )) x);
      continue;
    end if;
    if v_typ.pflicht then
      v_gesperrt := v_funktionen;      -- il les ferme toutes
      exit;
    end if;
    v_gesperrt := array(
      select distinct x from unnest(v_gesperrt || array(
        select f from unnest(v_funktionen) f
        where public.funktions_code(f) = any (
          select public.funktions_code(c) from unnest(v_typ.fuer) c)
      )) x);
  end loop;

  return coalesce(v_gesperrt, '{}');
end;
$$;
