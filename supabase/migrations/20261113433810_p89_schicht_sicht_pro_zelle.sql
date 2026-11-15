-- =============================================================================
-- LAUF 4 · P3 P89 (train 42) — LE JUGE DU SERVEUR LIT state:wa_ohne ET JUGE PAR
-- CELLULE, SOUS L'INTERRUPTEUR read_from["plan:sicht_pro_zelle"] (AUS).
-- Source : M3.plan-b (travail/M4/lignes/T42/P89.sql.txt, inbox/M4 172716Z) ;
-- numéro et mise sous clé : A.mig (VERDICT M6.ctrl 14.11 18:33Z).
-- =============================================================================
-- CE QUI MANQUE AUJOURD'HUI. public.schicht_sicht_fuer_ma (20261107138000,
--  bloc ①) lit l'envoi dans state:wa à la clé « <tag>_<nom normalisé> » : une clé
--  par semaine et par nom. Le client juge PAR CELLULE (planSenden.js
--  waZelleGesendet / listeAufloesen) : state:wa_ohne[<clé>] (20261113432940)
--  liste les cellules ORPHELINES au moment de l'envoi (« b<bi>:t<d>:p<pi>@<maId> ») ;
--  une cellule listée, ou une liste PÉRIMÉE, ne vaut pas « reçu ». Le serveur
--  ignore cette liste : il dit « reçu » là où le client dit « jamais reçu », et il
--  a le dernier mot (woche_bestaetigen, rpc_schicht_antwort, trg_05).
--
-- CE QUE FAIT CE FICHIER (rien ne change tant que l'interrupteur est AUS) :
--  ① plan_sicht_pro_zelle_an() : read_from["plan:sicht_pro_zelle"] = "an".
--  ② schicht_sicht_fuer_ma : le corps de 20261107138000 À L'OCTET (espaces
--     Unicode de la normalisation du nom et commentaires compris), plus les seules
--     lignes « P89 » : 4 variables, v_wk (la clé de semaine, même expression que
--     le bloc ①), et le bloc ①bis APRÈS le chargement de v_week (bloc ②) et AVANT
--     le bloc ③. ①bis, interrupteur AN seulement : la règle mot pour mot celle du
--     client (listeAufloesen, déjà en SQL dans 20261106150200 : liste / hier /
--     gruppe / kand / veraltet / gelistet) ; la Schicht n'est « nie_gesendet »
--     que si TOUTES les lignes de cet homme à ce (bloc, jour) sont listées, ou si
--     la liste est périmée. Liste illisible : on ne refuse rien de ce chef.
--  À AUS, la fonction rend exactement 20261107138000 (banc ① et ⑤).
-- Clé serveur lue par une migration : fiche docs/schalter/plan-sicht-pro-zelle.md
--  et ligne ETAT-CIBLE (t12).
-- DROITS : inchangés (service_role seul pour les deux fonctions).
-- AUCUNE table, policy ni donnée ; AUCUN DELETE, DROP ni TRUNCATE. Rejouable.
-- ORDRE : APRÈS 20261107138000 (la fonction qu'elle recrée) et 20261113432940
--  (state:wa_ohne).
-- RÜCKWEG : interrupteur AUS
--  (update public.app_config set value = value - 'plan:sicht_pro_zelle' where key = 'read_from') ;
--  à AUS, la fonction rend exactement 20261107138000. Aucune donnée à reprendre.
-- Banc : src/__tests__/a-mig-1115/p89-sicht-pro-zelle-pglite.test.js
-- =============================================================================

create or replace function public.plan_sicht_pro_zelle_an()
returns boolean
language sql
stable
security definer set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'plan:sicht_pro_zelle' = 'an'
                     from public.app_config c where c.key = 'read_from'
                      and jsonb_typeof(c.value) = 'object'), false);
$$;
revoke all on function public.plan_sicht_pro_zelle_an() from public, anon, authenticated;
grant execute on function public.plan_sicht_pro_zelle_an() to service_role;

create or replace function public.schicht_sicht_fuer_ma(
  p_source_key text, p_mitarbeiter uuid, p_heute date default null)
returns text
language plpgsql
stable
security definer set search_path = public, pg_temp
as $$
declare
  m        text[];
  v_tag    text;
  v_bi     int;
  v_d      int;
  v_nk     text;
  v_week   jsonb;
  v_wa     jsonb;
  v_st     jsonb;
  v_send   timestamptz;
  v_am     timestamptz;
  v_montag date;
  v_heute  date := coalesce(p_heute, (now() at time zone 'Europe/Berlin')::date);
  v_tagj   jsonb;
  v_kop    jsonb;
  v_regime boolean := false;
  v_wk     text;         -- P89
  v_ohne   jsonb;        -- P89
  v_liste  text;         -- P89
  v_nichts boolean;      -- P89
begin
  if p_source_key is null or p_mitarbeiter is null then return 'nie_gesendet'; end if;
  m := regexp_match(p_source_key, '^plan:(.+):b([0-9]+):t([0-6])$');
  if m is null then return 'nie_gesendet'; end if;
  v_tag := m[1]; v_bi := m[2]::int; v_d := m[3]::int;

  select lower(regexp_replace(
           regexp_replace(x.name, '^[\t\n\v\f\r    -     　﻿]+|[\t\n\v\f\r    -     　﻿]+$', '', 'g'),
           '[\t\n\v\f\r    -     　﻿]+', ' ', 'g')) into v_nk
    from public.mitarbeiter x where x.id = p_mitarbeiter;
  if coalesce(v_nk, '') = '' then return 'nie_gesendet'; end if;
  v_wk := v_tag || '_' || v_nk;   -- P89

  -- ① l'envoi : la clé de state:wa (KV) fait foi quand elle existe …
  begin
    select s.value::jsonb into v_wa from public.app_state s where s.key = 'state:wa';
    if jsonb_typeof(v_wa) = 'object' and v_wa ? (v_tag || '_' || v_nk) then
      v_send := nullif(v_wa ->> (v_tag || '_' || v_nk), '')::timestamptz;
      if v_send is null then return 'nie_gesendet'; end if;
    end if;
  exception when others then return 'nie_gesendet';   -- une valeur illisible ne prouve rien
  end;
  -- … sinon sa table (miroir kv_spiegel « wa »)
  if v_send is null then
    select max(w.gesendet_am) into v_send
      from public.wochenplan_versand w
     where w.woche_tag = v_tag
       and (w.mitarbeiter_id = p_mitarbeiter or w.name_schluessel = v_nk);
  end if;
  if v_send is null then return 'nie_gesendet'; end if;

  -- ② la Schicht n'est pas datée après l'envoi (jour passé excepté)
  begin
    select s.value::jsonb into v_week from public.app_state s where s.key = 'plan:week:' || v_tag;
  exception when others then return 'nach_versand';
  end;
  if v_week is null or jsonb_typeof(v_week -> 'blocks') <> 'array'
     or jsonb_typeof(v_week -> 'blocks' -> v_bi) <> 'object' then
    return 'nach_versand';   -- R-m4 : rien à montrer, rien à confirmer
  end if;

  -- ①bis P89 · LA LISTE DES ORPHELINES (state:wa_ohne) JUGE PAR CELLULE.
  --   Parité stricte avec le client (planSenden.js `waZelleGesendet`,
  --   `listeAufloesen`) et avec 20261106150200.
  begin
    select s.value::jsonb into v_ohne from public.app_state s where s.key = 'state:wa_ohne';
    v_liste := case when jsonb_typeof(v_ohne) = 'object' then v_ohne ->> v_wk end;
  exception when others then v_liste := null;   -- illisible : on ne refuse rien de ce chef
  end;
  if public.plan_sicht_pro_zelle_an() and coalesce(btrim(coalesce(v_liste, '')), '') <> '' then   -- P89 : AUS = 138000
    with zellen as (
      --  Toutes les cellules de la semaine qui portent la clé de cet homme.
      --  Forme packée : blocks[bi].p[pi][d] = [funktion, gemeldet, abgerechnet,
      --  auto, maId, abMaId, …]. Le nom effectif est `abgerechnet` s'il existe,
      --  sinon `gemeldet` ; la maId suit le même choix (lib/woche.js, U0.1).
      select bl.bi, zl.pi, tg.d,
             public.bestaetigung_trim(coalesce(
               case when btrim(coalesce(tg.c ->> 2, '')) <> '' then tg.c ->> 5 else tg.c ->> 4 end, '')) as mid
        from jsonb_array_elements(v_week -> 'blocks') with ordinality bl0(x, n)
        cross join lateral (select (bl0.n - 1)::int as bi, bl0.x as b) bl
        cross join lateral (
          select (p0.n - 1)::int as pi, p0.y as zeile
            from jsonb_array_elements(case when jsonb_typeof(bl.b -> 'p') = 'array' then bl.b -> 'p' else '[]'::jsonb end)
                 with ordinality p0(y, n)) zl
        cross join lateral (
          select (c0.n - 1)::int as d, c0.z as c
            from jsonb_array_elements(case when jsonb_typeof(zl.zeile) = 'array' then zl.zeile else '[]'::jsonb end)
                 with ordinality c0(z, n)) tg
       where jsonb_typeof(tg.c) = 'array'
         and v_tag || '_' || public.namens_schluessel(
               coalesce(nullif(btrim(coalesce(tg.c ->> 2, '')), ''), btrim(coalesce(tg.c ->> 1, '')))) = v_wk
         and coalesce(nullif(btrim(coalesce(tg.c ->> 2, '')), ''), btrim(coalesce(tg.c ->> 1, ''))) <> ''
    ), liste as (
      select btrim(x.eintrag) as eintrag,
             split_part(btrim(x.eintrag), '@', 1) as pos,
             public.bestaetigung_trim(case when position('@' in btrim(x.eintrag)) > 0
               then substr(btrim(x.eintrag), position('@' in btrim(x.eintrag)) + 1) else '' end) as mid
        from regexp_split_to_table(v_liste, ',') x(eintrag)
       where btrim(x.eintrag) <> ''
    ), hier as (
      --  retrouvée littéralement : même position, même maId
      select l.pos, l.mid
        from liste l
       where exists (select 1 from zellen z
                      where 'b' || z.bi || ':t' || z.d || ':p' || z.pi = l.pos and z.mid = l.mid)
    ), gruppe as (
      --  les autres, à replacer par leur contenu : (bloc, jour, maId) → combien
      select regexp_replace(l.pos, ':p[^:]*$', '') as bt, l.mid, count(*) as n
        from liste l
       where not exists (select 1 from hier h where h.pos = l.pos and h.mid = l.mid)
       group by 1, 2
    ), kand as (
      select g.bt, g.mid, g.n, z.bi, z.d, z.pi
        from gruppe g
        left join zellen z on 'b' || z.bi || ':t' || z.d = g.bt and z.mid = g.mid
                          and not exists (select 1 from hier h
                                           where h.pos = 'b' || z.bi || ':t' || z.d || ':p' || z.pi)
    ), veraltet as (
      --  ambigu ou introuvable → sous cette clé, plus rien ne vaut « reçu »
      select 1 from kand k group by k.bt, k.mid, k.n having count(k.pi) <> k.n
    ), gelistet as (
      select h.pos from hier h
      union
      select 'b' || k.bi || ':t' || k.d || ':p' || k.pi from kand k where k.pi is not null
    )
    select exists (select 1 from veraltet)
        or (exists (select 1 from zellen z where z.bi = v_bi and z.d = v_d)
            and not exists (select 1 from zellen z
                             where z.bi = v_bi and z.d = v_d
                               and not exists (select 1 from gelistet g
                                                where g.pos = 'b' || z.bi || ':t' || z.d || ':p' || z.pi)))
      into v_nichts;
    if coalesce(v_nichts, false) then return 'nie_gesendet'; end if;
  end if;

  -- ③ HOTFIX PLAN SENDEN (07.11) : LA COPIE ENVOYÉE JUGE PAR PERSONNE.
  --    Index 17 du jour : { "<nom normalisé>": { s: <sid>, am, i } } (planKopieForm.js).
  --    Une copie vaut pour la Schicht dont elle porte le sid (index 13).
  --    L'homme a reçu cette semaine sous ce régime (une copie à lui, quelque
  --    part) → cette case est confirmable SSI elle porte SA copie ; elle porte
  --    sur ce qui lui a été envoyé. Sinon (case ajoutée après l'envoi) :
  --    'nach_versand', jour passé excepté. Sans copie du tout : la règle ②.
  begin
    v_tagj := v_week -> 'blocks' -> v_bi -> 'd' -> v_d;
    if jsonb_typeof(v_tagj) = 'array' and jsonb_typeof(v_tagj -> 17) = 'object' then
      v_kop := v_tagj -> 17 -> v_nk;
    end if;
    select exists (
      select 1
        from jsonb_array_elements(v_week -> 'blocks') bl(x),
             jsonb_array_elements(case when jsonb_typeof(bl.x -> 'd') = 'array' then bl.x -> 'd' else '[]'::jsonb end) tg(y)
       where jsonb_typeof(tg.y) = 'array' and jsonb_typeof(tg.y -> 17) = 'object'
         and jsonb_typeof(tg.y -> 17 -> v_nk) = 'object'
         and coalesce(tg.y -> 17 -> v_nk ->> 's', '') <> ''
         and tg.y -> 17 -> v_nk ->> 's' = coalesce(tg.y ->> 13, '')) into v_regime;
  exception when others then v_kop := null; v_regime := false;
  end;
  if v_regime then
    if jsonb_typeof(v_kop) = 'object' and coalesce(v_kop ->> 's', '') <> ''
       and v_kop ->> 's' = coalesce(v_tagj ->> 13, '') then
      return 'ok';
    end if;
    begin
      v_montag := ((v_week ->> 'monday')::timestamptz at time zone 'Europe/Berlin')::date;
    exception when others then v_montag := null;
    end;
    if v_montag is not null and v_montag + v_d < v_heute then return 'ok'; end if;
    return 'nach_versand';
  end if;
  begin
    v_st := v_week -> 'blocks' -> v_bi -> 'd' -> v_d -> 16;
    if jsonb_typeof(v_st) = 'object' and v_st -> 'ma' = 'true'::jsonb then
      v_am := nullif(v_st ->> 'plan', '')::timestamptz;
    else
      v_am := nullif(v_st ->> 'am', '')::timestamptz;
    end if;
  exception when others then v_am := null;
  end;
  if v_am is null then return 'ok'; end if;
  begin
    v_montag := ((v_week ->> 'monday')::timestamptz at time zone 'Europe/Berlin')::date;
  exception when others then v_montag := null;
  end;
  if v_montag is not null and v_montag + v_d < v_heute then return 'ok'; end if;
  return case when v_am <= v_send then 'ok' else 'nach_versand' end;
end $$;

revoke all on function public.schicht_sicht_fuer_ma(text, uuid, date) from public, anon, authenticated;
grant execute on function public.schicht_sicht_fuer_ma(text, uuid, date) to service_role;
