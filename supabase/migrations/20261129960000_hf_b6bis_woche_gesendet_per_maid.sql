-- =============================================================================
-- 20261129960000 · HOTFIX 29.11.2026 — B6bis (1/2) : UNE SEMAINE ENVOYÉE À UNE maId N'EST PLUS VIDÉE QUAND LA CASE
--   CHANGE DE GRAPHIE AVANT LA FIN. M9, sur décision de la coordination (β + γ + δ).
-- =============================================================================
-- CONSTAT (banc src/__tests__/hf-ma-sicht-1129/b6bis-graphie-nach-versand-pglite.test.js, rouge ①③⑥⑦ sur
--   eab71a3d38) : l'envoi n'écrivait que « <tag>_<nom de la case> » ; la Dispo réécrit la case sous une autre
--   graphie (même maId) avant la fin de la semaine → ni la fiche (433655) ni aucun nom de case actuel (901800)
--   ne retrouve la clé : la semaine à venir ENVOYÉE est rendue vide.
-- (β) « Plan senden » écrit désormais EN PLUS « <tag>#<maId> » → { am, s: [sid des jours partis] } pour chaque
--   maId destinataire que porte une case partie (src/modules/einsatzsteuerung/planSenden.js, waMaIdEintraege).
--   Les clés par nom restent écrites exactement comme avant. Forme sans collision : le tag ne porte ni « _ »
--   ni « # » ; une clé par nom porte « _ » juste après le tag ; « <tag>_… » ne lit jamais « <tag>#… ».
-- CE QUE CE FICHIER POSE (rejouable ; aucune donnée ; aucune table ; aucun déclencheur ; signature, SECURITY
--   DEFINER, search_path et droits inchangés) :
--   public.app_state_b6_woche_sichtbar(text, text) : le corps de 20261129901800 À L'IDENTIQUE, plus UN cas
--   « vrai » (bloc marqué « 960000 B6bis », AJOUT seul) : state:wa porte une clé vraie « <tag>#<m> » où m est une
--   maId de la session (v_ids : app_state_ma_akte().ma_id + app_state_eigene_ids(), ceux de 901800) ET une case
--   de CETTE semaine porte m (app_state_ma_woche_zellen, la personne effective de la case).
-- CE QUI NE CHANGE PAS : une semaine jamais envoyée reste vide ; une clé « # » d'une autre semaine, d'une autre
--   maId, ou une case sans maId : rien ; les anciens envois (sans clé « # ») gardent la règle par nom (la lacune
--   y reste, voulu) ; la variante b ; app_state_ma_projektion ; les droits (fermée à
--   anon/authenticated). Interrupteur : celui de 433655 (read_from["ma:schichten_nur_versendet"]) — AUS, vrai.
-- PAIRE : 20261129960100 (app_state_ma_wkarte_sicht : la part state:wa du MA rend aussi SES clés « # »).
-- INVERSE (JAMAIS JOUÉ D'OFFICE) : supabase/rollback/20261129960000_hf_b6bis_woche_gesendet_per_maid_inverse.sql
--   (le corps de 20261129901800, octet pour octet).
-- =============================================================================

create or replace function public.app_state_b6_woche_sichtbar(p_key text, p_name text)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_pf  text := case when p_key like 'demo:%' then 'demo:' else '' end;
  v_tag text;
  v_m   text[];
  v_mo  date;
  v_wa  jsonb;
  v_ids text[];   -- 901800 HF
  v_w   jsonb;    -- 901800 HF
begin
  if not coalesce((select c.value ->> 'ma:schichten_nur_versendet' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return true;   -- AUS : aujourd'hui
  end if;
  v_tag := regexp_replace(p_key, '^(demo:)?plan:week:', '');
  if v_tag <> '' and v_tag <> p_key then
    begin
      select a.value::jsonb into v_wa from public.app_state a where a.key = v_pf || 'state:wa';
    exception when others then v_wa := null;
    end;
    if p_name is not null and jsonb_typeof(v_wa) = 'object' and exists (
         select 1 from jsonb_each(v_wa) x(k, v)
          where left(x.k, length(v_tag) + 1) = v_tag || '_'
            and public.app_state_ma_namensschluessel(substr(x.k, length(v_tag) + 2)) = p_name
            and x.v not in ('null'::jsonb, 'false'::jsonb, '""'::jsonb, '0'::jsonb)) then
      return true;
    end if;
    -- 901800 HF : envoyée sous le nom d'une case qui porte SA maId (fiche renommée après l'envoi, fiche sans nom)
    if jsonb_typeof(v_wa) = 'object' then
      select array_remove(array[a.ma_id], null) || coalesce(public.app_state_eigene_ids(), '{}'::text[])
        into v_ids from public.app_state_ma_akte() a;
      if cardinality(v_ids) > 0 then
        begin
          select s.value::jsonb into v_w from public.app_state s where s.key = p_key;
        exception when others then v_w := null;
        end;
        if jsonb_typeof(v_w) = 'object' and exists (
             select 1
               from public.app_state_ma_woche_zellen(v_w) z
               join jsonb_each(v_wa) x(k, v)
                 on left(x.k, length(v_tag) + 1) = v_tag || '_'
                and public.app_state_ma_namensschluessel(substr(x.k, length(v_tag) + 2)) = public.app_state_ma_namensschluessel(z.name)
              where z.maid = any (v_ids)
                and x.v not in ('null'::jsonb, 'false'::jsonb, '""'::jsonb, '0'::jsonb)) then
          return true;
        end if;
        -- 960000 B6bis : envoyée à SA maId (« <tag>#<maId> », planSenden.js waMaIdKey), une case de CETTE semaine porte cette maId
        if jsonb_typeof(v_w) = 'object' and exists (
             select 1
               from public.app_state_ma_woche_zellen(v_w) z
              where z.maid = any (v_ids)
                and coalesce(v_wa -> (v_tag || '#' || z.maid), 'null'::jsonb) not in ('null'::jsonb, 'false'::jsonb, '""'::jsonb, '0'::jsonb)) then
          return true;
        end if;
      end if;
    end if;
  end if;
  -- variante b : une semaine entièrement passée reste visible (lecture seule à l'écran)
  v_m := regexp_match(v_tag, '^([0-9]{1,2})\.([0-9]{1,2})-([0-9]{1,2})\.([0-9]{1,2})\.([0-9]{2})$');
  if v_m is null then return false; end if;
  begin
    v_mo := make_date(case when v_m[2]::int > v_m[4]::int then 1999 + v_m[5]::int else 2000 + v_m[5]::int end,
                      v_m[2]::int, v_m[1]::int);
  exception when others then return false;
  end;
  return v_mo + 6 < (now() at time zone 'Europe/Berlin')::date;
end;
$$;
revoke all on function public.app_state_b6_woche_sichtbar(text, text) from public, anon, authenticated;
