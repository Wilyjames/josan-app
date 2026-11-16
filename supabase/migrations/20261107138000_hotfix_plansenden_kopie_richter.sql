-- =============================================================================
-- 07.11.2026 · HOTFIX « PLAN SENDEN » (ordre de Wilfrid) — LE JUGE DU SERVEUR
-- LIT LA COPIE ENVOYÉE, PAR PERSONNE.
-- =============================================================================
-- WORTLAUT (07.11) : « la modification ne doit pas effacer ce qui avait deja ete
--  envoyer anterieurement...tant que la modification n es pas envoyer...ce qui a
--  ete envoyer anterieurement reste valide...et le plan senden n envoie que la
--  modification ».
-- CONSTAT PROD (KW46, nombres seulement) : un envoi 06.11 16:30Z, les
--  confirmations entre 16:30 et 16:36 ; à 16:36:09 le retrait d'UNE AUTRE
--  personne du Kasten re-date le Kasten-jour (`stand`, index 16, posé par jour
--  et sur toutes les lignes) : le juge ② de 20261106150600 compare cette date à
--  l'envoi et dit 'nach_versand' pour des cases dont rien de ce que l'homme voit
--  n'a changé.
-- LE CLIENT (coord/hotfix-plansenden-copie, src/lib/planKopie.js) garde à chaque
--  « Plan senden » une COPIE par homme et par case (index 17 du jour,
--  src/lib/planKopieForm.js) et juge sur elle : visibilité, « veraltet », et la
--  case montrée (la copie quand la case a changé depuis l'envoi).
-- CE FICHIER : public.schicht_sicht_fuer_ma — RECRÉÉE À L'IDENTIQUE de
--  20261106150600, plus le bloc ③ : sous le régime de la copie, une case est
--  'ok' SSI elle porte la copie de l'homme (même sid) ; sans copie à lui pour
--  cette case → 'nach_versand' (jour passé : 'ok'). Un homme sans aucune copie
--  dans la semaine (envoi d'avant le hotfix) : la règle ② inchangée.
--  woche_bestaetigen, rpc_schicht_antwort et le déclencheur trg_05 appellent ce
--  juge : rien d'autre ne change. Aucune table, aucune policy, aucune donnée,
--  AUCUN DELETE.
-- ORDRE : pose AVEC le client (avant lui, le bloc ③ ne trouve aucune copie et
--  rend la règle ② : sans effet).
-- REJOUABLE : create or replace.
-- ROLLBACK : rejouer la fonction schicht_sicht_fuer_ma de 20261106150600.
-- Banc : src/__tests__/hotfix-plansenden/kopie-richter-server-pglite.test.js
--  (rouge sans ce fichier, vert avec ; parité avec le client).
-- =============================================================================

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
