-- =============================================================================
-- M1.ba-02 · 12.11.2026 — DÉFAUT 2 « ACCORD EN DOUBLE (state:conf2) » : la
-- procuration « stellvertretend » refusée par AD-5 sur les tables passait
-- encore par app_state state:conf2 (puis le miroir DEFINER la recopiait).
-- SCÉNARIO (a) de ba-02, accepté par A (M1, 08:43Z) + décision d'A (09:07Z) :
-- même interrupteur qu'AD-5, read_from["bestaetigung.stellvertretend_nur_app"].
-- =============================================================================
-- CONSTAT : AD-5 (20261111429700) pose des policies RESTRICTIVE sur
--  schicht_bestaetigungen / wochen_bestaetigungen, et signale lui-même le chemin
--  non fermé : app_state « state:conf2 » s'ouvre à plan.write (matrice
--  20261103180000:151), et la garde ps01 (conf2_vorbei_garde, 20261107180000)
--  ne refuse la procuration qu'à une session MA. Un porteur de plan.write SANS
--  schreiben.bestaetigung (Teamleiter selon le Rechte-Editor, fuhrpark,
--  kraftstoff, ln_manager, materialwirtschaft) pose donc stellvertretend dans
--  conf2, et le miroir (SECURITY DEFINER, RLS non appliquée) l'écrit en table.
-- RÈGLE (interrupteur EIN, session client sans schreiben.bestaetigung) :
--  une entrée est « stellvertretend » si `stellvertretend` est vrai OU si
--  `erfasst_von` est non vide (même lecture que ps01). Dans chaque clé
--  <tag>_<nom> :
--   ① une entrée stellvertretend NOUVELLE (son contenu hors `ts`/`quelle`
--     n'existait sous AUCUNE Schicht de cette clé dans l'ancienne valeur) :
--     REFUSÉE ;
--   ② une entrée stellvertretend qui reprend un contenu existant mais avec un
--     `ts` qui RECULE : REFUSÉE (un ts reculé ferait gagner la v1, ps01) ;
--   ③ une entrée stellvertretend existante dont le CONTENU change sous sa
--     Schicht (st, erfasst_von, stellvertretend retiré, …) et dont l'ancien
--     contenu ne reparaît nulle part dans la clé : REFUSÉE ;
--   ④ la RENUMÉROTATION (positionsUmbau, repository.js:535-590) : le même
--     contenu sous une autre Schicht : PASSE ; une ligne du plan supprimée
--     (l'entrée disparaît) : PASSE — c'est l'édition du plan, pas un accord ;
--   ⑤ (R2, A.chef-train/A.mig 12.11) DÉPLACÉE, JAMAIS DUPLIQUÉE : pour un même
--     contenu (hors `ts`/`quelle`), le nombre de Schichten qui le portent dans
--     la clé ne monte pas. Une COPIE sur une autre Schicht (la source la
--     garde) : REFUSÉE ; un déplacement (la source le perd) : PASSE.
--  Avec schreiben.bestaetigung (authorize) : tout passe. Hors session client
--  (service_role, semis, RPC DEFINER) : rien n'est jugé.
--  AUS (clé absente ou ≠ 'ein') : la garde rend `new` sans rien lire → l'app
--  d'aujourd'hui MOT POUR MOT.
-- CE QUI NE CHANGE PAS : ps01 (conf2_vorbei_garde, trg_15y), le miroir, les
--  policies d'AD-5, role_permissions. Aucun droit retiré sans l'interrupteur.
--  Aucune donnée, aucun DELETE.
-- REJOUABLE : create or replace ; drop trigger if exists + create trigger.
-- ROLLBACK :
--   drop trigger if exists trg_15z_conf2_ad5_stellvertretend on public.app_state;
--   drop function if exists public.conf2_stellvertretend_ad5_garde();
--   select public.dokumente_probe_wachen_angleichen();
-- BANC : src/__tests__/conf2-1112/conf2-stellvertretend-ad5-pglite.test.js
-- =============================================================================
create or replace function public.conf2_stellvertretend_ad5_garde()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_alt  jsonb;
  v_neu  jsonb;
  r      record;
begin
  if new.key is distinct from 'state:conf2' then return new; end if;
  -- AUS : rien n'est lu, rien n'est jugé (l'app d'aujourd'hui)
  if not public.bestaetigung_stellvertretend_nur_app_an() then return new; end if;
  -- hors session client (semis, service_role, RPC serveur) : rien à juger
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  -- le droit du domaine (Rechte-Editor) : tout passe
  if public.authorize('schreiben.bestaetigung') then return new; end if;
  begin v_neu := coalesce(new.value, '{}')::jsonb; exception when others then return new; end;
  begin
    v_alt := coalesce(case when tg_op = 'UPDATE' then old.value
                           else (select s.value from public.app_state s where s.key = new.key) end, '{}')::jsonb;
  exception when others then v_alt := '{}'::jsonb;
  end;
  if v_neu = 'null'::jsonb then v_neu := '{}'::jsonb; end if;
  if v_alt = 'null'::jsonb then v_alt := '{}'::jsonb; end if;
  if jsonb_typeof(v_neu) <> 'object' or jsonb_typeof(v_alt) <> 'object' then return new; end if;
  v_neu := public.app_state_ma_karte_norm(v_neu);
  v_alt := public.app_state_ma_karte_norm(v_alt);

  for r in
    with n as (
      select w.key wk, s.key sk, s.value sv
        from jsonb_each(v_neu) w, jsonb_each(case when jsonb_typeof(w.value -> 'schichten') = 'object' then w.value -> 'schichten' else '{}'::jsonb end) s
       where jsonb_typeof(s.value) = 'object'
    ), a as (
      select w.key wk, s.key sk, s.value sv
        from jsonb_each(v_alt) w, jsonb_each(case when jsonb_typeof(w.value -> 'schichten') = 'object' then w.value -> 'schichten' else '{}'::jsonb end) s
       where jsonb_typeof(s.value) = 'object'
    ), st as (
      -- « stellvertretend » : la même lecture que ps01 (a.)
      select x.*, ((x.sv ? 'stellvertretend' and x.sv -> 'stellvertretend' not in ('false'::jsonb, 'null'::jsonb, '""'::jsonb, '0'::jsonb))
                   or btrim(coalesce(x.sv ->> 'erfasst_von', '')) <> '') ist_st
        from (select 'n' seite, * from n union all select 'a' seite, * from a) x
    )
    -- ①/② : une entrée stellvertretend du NOUVEL état sans contenu identique (hors ts/quelle)
    --       dans l'ANCIEN état de la même clé, ou seulement avec un ts plus récent
    select 'neu' art, nn.wk, nn.sk,
           exists (select 1 from st aa where aa.seite = 'a' and aa.wk = nn.wk and aa.ist_st
                     and (aa.sv - 'ts' - 'quelle') = (nn.sv - 'ts' - 'quelle')) inhalt_da,
           exists (select 1 from st aa where aa.seite = 'a' and aa.wk = nn.wk and aa.ist_st
                     and (aa.sv - 'ts' - 'quelle') = (nn.sv - 'ts' - 'quelle')
                     and coalesce(nn.sv ->> 'ts', '') >= coalesce(aa.sv ->> 'ts', '')) ts_ok
      from st nn
     where nn.seite = 'n' and nn.ist_st
       and not exists (select 1 from st aa where aa.seite = 'a' and aa.wk = nn.wk and aa.sk = nn.sk and aa.sv = nn.sv)
    union all
    -- ③ : une entrée stellvertretend de l'ANCIEN état dont la Schicht porte maintenant un
    --     autre contenu, et dont le contenu ne reparaît nulle part dans la clé
    select 'umgeschrieben' art, aa.wk, aa.sk, false, false
      from st aa
      join st nn on nn.seite = 'n' and nn.wk = aa.wk and nn.sk = aa.sk
     where aa.seite = 'a' and aa.ist_st
       and (nn.sv - 'ts' - 'quelle') is distinct from (aa.sv - 'ts' - 'quelle')
       and not exists (select 1 from st n2 where n2.seite = 'n' and n2.wk = aa.wk
                         and (n2.sv - 'ts' - 'quelle') = (aa.sv - 'ts' - 'quelle'))
    union all
    -- ⑤ (R2) : un contenu stellvertretend porté par PLUS de Schichten qu'avant dans la
    --     même clé (copie : la source le garde). Le contenu absent d'avant reste ①.
    select 'kopiert' art, k.wk, k.sk, false, false
      from (select nn.wk, min(nn.sk) sk, (nn.sv - 'ts' - 'quelle') inh, count(*) zahl
              from st nn where nn.seite = 'n' and nn.ist_st
             group by nn.wk, (nn.sv - 'ts' - 'quelle')) k
     where k.zahl > (select count(*) from st aa where aa.seite = 'a' and aa.ist_st and aa.wk = k.wk
                       and (aa.sv - 'ts' - 'quelle') = k.inh)
       and exists (select 1 from st aa where aa.seite = 'a' and aa.ist_st and aa.wk = k.wk
                     and (aa.sv - 'ts' - 'quelle') = k.inh)
  loop
    if r.art = 'neu' and not r.inhalt_da then
      raise exception 'Keine Berechtigung — eine stellvertretende Bestätigung trägt nur ein, wer « Bestätigungen (stellvertretend) » darf.'
        using errcode = '42501', detail = r.wk || ' / ' || r.sk;
    elsif r.art = 'neu' and not r.ts_ok then
      raise exception 'Keine Berechtigung — der Zeitpunkt einer stellvertretenden Bestätigung geht nicht zurück.'
        using errcode = '42501', detail = r.wk || ' / ' || r.sk;
    elsif r.art = 'kopiert' then
      raise exception 'Keine Berechtigung — eine stellvertretende Bestätigung wird verschoben, nicht kopiert.'
        using errcode = '42501', detail = r.wk || ' / ' || r.sk;
    elsif r.art = 'umgeschrieben' then
      raise exception 'Keine Berechtigung — eine stellvertretende Bestätigung ändert nur, wer « Bestätigungen (stellvertretend) » darf.'
        using errcode = '42501', detail = r.wk || ' / ' || r.sk;
    end if;
  end loop;
  return new;
end;
$$;
revoke all on function public.conf2_stellvertretend_ad5_garde() from public, anon, authenticated;
comment on function public.conf2_stellvertretend_ad5_garde() is
  'conf2 double accord (ba-02, 12.11.2026) : sous read_from["bestaetigung.stellvertretend_nur_app"] = ''ein'', une procuration stellvertretend NOUVELLE ou RÉÉCRITE dans state:conf2 exige schreiben.bestaetigung ; la renumérotation (même contenu déplacé, jamais dupliqué) passe. AUS = rien.';

-- Après ps01 (trg_15y_conf2_vorbei), avant trg_16 (la part du domaine).
drop trigger if exists trg_15z_conf2_ad5_stellvertretend on public.app_state;
create trigger trg_15z_conf2_ad5_stellvertretend
  before insert or update on public.app_state
  for each row when (new.key = 'state:conf2')
  execute function public.conf2_stellvertretend_ad5_garde();

-- La sonde (dokumente_wache_probe) recopie les déclencheurs BEFORE UPDATE de app_state :
-- réalignée ici, comme 20261108250600, pour que l'ordre de pose ne change rien.
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
