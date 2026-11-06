-- =============================================================================
-- R1 / ZF-06 (audit remontée + audit Zeiterfassung, 06.11.2026) — BLOQUANT PAIE
-- LA GARDE DE state:ist RECONNAÎT UN DÉPLACEMENT PUR.
-- =============================================================================
-- CONSTAT (banc src/__tests__/audit-remontee/r1-zf06-garde-server-pglite.test.js,
-- repris de C.aud-zeit 808c762b0) : après « Zeile löschen », l'app réindexe
-- state:ist (clé <semaine>_<bloc>_<jour>_<rangée>, lib/zeileEinsatzNachziehen.js).
-- La garde trg_15z (app_state_ist_pruefung_garde, 20261104080000) juge CASE PAR
-- CASE : à la clé k arrive la case de la rangée du dessous, avec SA Meldung ou
-- SA Prüfung → « la Meldung reste » / « la Prüfung ne se pose pas » → refus
-- 42501 pour l'Einsatzleitung. La rangée est déjà effacée : les heures
-- glissaient précisément sur les cases déclarées ou vérifiées. Même refus pour
-- la duplication et la suppression d'un Kasten (le Kasten change de rang).
--
-- CE QUI CHANGE : pour une session NON-MA seulement, une case qui arrive à k
-- IDENTIQUE (jsonb =) à une case de l'ancienne carte, à une clé k2 :
--   · même semaine, même jour ;
--   · même Kasten et rangée k2 > rangée k (Zeile löschen : celle du dessous
--     remonte), OU même rangée et autre Kasten (duplication / suppression) ;
--   · que la case a QUITTÉE (la nouvelle carte ne la porte plus, identique, à k2)
--     — un déplacement, jamais une copie ;
-- passe sans les deux contrôles Meldung/Prüfung. Rien d'autre ne change : la
-- session Mitarbeiter garde toutes ses règles ; une case modifiée, même d'un
-- caractère, est jugée comme avant ; une copie est jugée comme avant.
-- RISQUE NOMMÉ : un profil Dispo peut ainsi déplacer une case intacte selon ces
-- seuls motifs — exactement ce que fait un effacement de rangée qu'il a le
-- droit de faire ; il ne peut ni la changer ni la dupliquer.
--
-- ROLLBACK : rejouer la définition de app_state_ist_pruefung_garde de
--   20261104080000_audit_g2_ist_garde_und_person.sql, puis
--   drop function if exists public.app_state_ist_reine_verschiebung(jsonb, jsonb, text, jsonb);
-- =============================================================================

create or replace function public.app_state_ist_reine_verschiebung(p_alt jsonb, p_neu jsonb, p_k text, p_b jsonb)
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce((
    select true
      from jsonb_each(case when jsonb_typeof(p_alt) = 'object' then p_alt else '{}'::jsonb end) a(k, v),
           lateral (select regexp_match(p_k, '^(.*)_(\d+)_(\d+)_(\d+)$') m,
                           regexp_match(a.k, '^(.*)_(\d+)_(\d+)_(\d+)$') q) x
     where x.m is not null and x.q is not null
       and a.k <> p_k
       and jsonb_typeof(p_b) = 'object' and a.v = p_b
       and (p_neu -> a.k) is distinct from a.v
       and x.q[1] = x.m[1] and x.q[3]::int = x.m[3]::int
       and ((x.q[2]::int = x.m[2]::int and x.q[4]::int > x.m[4]::int)
            or (x.q[4]::int = x.m[4]::int and x.q[2]::int <> x.m[2]::int))
     limit 1), false)
$$;
revoke all on function public.app_state_ist_reine_verschiebung(jsonb, jsonb, text, jsonb) from public, anon, authenticated;

create or replace function public.app_state_ist_pruefung_garde()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_ma     boolean;
  v_alt    jsonb;
  v_neu    jsonb;
  v_k      text;
  v_a      jsonb;
  v_b      jsonb;
  v_neu_an boolean := false;
begin
  if public.app_state_grundschluessel(new.key) <> 'state:ist' then return new; end if;
  -- hors session client (semis, service_role) : rien à juger
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  v_ma := public.app_state_ma_sitzung();
  if v_ma and not coalesce((select s.scharf from public.app_state_ma_schalter s limit 1), false) then return new; end if;
  begin
    v_alt := public.app_state_ma_json(case when tg_op = 'UPDATE' then old.value
                                           else (select s.value from public.app_state s where s.key = new.key) end);
    v_neu := public.app_state_ma_json(new.value);
  exception when others then return new;   -- trg_15 juge déjà la forme
  end;
  if jsonb_typeof(v_alt) is distinct from 'object' then v_alt := '{}'::jsonb; end if;
  if jsonb_typeof(v_neu) is distinct from 'object' then v_neu := '{}'::jsonb; end if;
  for v_k in select k from (select jsonb_object_keys(v_alt) k union select jsonb_object_keys(v_neu)) x loop
    v_a := case when jsonb_typeof(v_alt -> v_k) = 'object' then v_alt -> v_k end;
    v_b := case when jsonb_typeof(v_neu -> v_k) = 'object' then v_neu -> v_k end;
    continue when v_a is not distinct from v_b;
    if v_ma then
      if v_a is not null and jsonb_typeof(v_a -> 'geprueft') = 'object' then
        raise exception 'Keine Berechtigung — vom Lohn-Manager geprüfte Ist-Zeit ist für das Mitarbeiterkonto nur lesend (%)', v_k
          using errcode = '42501';
      end if;
      if v_b is not null and v_b ? 'geprueft' then
        raise exception 'Keine Berechtigung — die Prüfung setzt nur der Lohn-Manager (%)', v_k
          using errcode = '42501';
      end if;
      -- AUD-D07-G2-005 (04.11.2026) : le salarié DÉCLARE son Ist, il ne le
      -- libère pas. « ok » (= payé sur l'Ist) ne naît, ni ne survit à un
      -- changement d'heures, sous une session Mitarbeiter (R3.3 · F5 :
      -- seulement un profil sonder.ist_freigabe). Une case « ok » posée par
      -- la Dispo et laissée telle quelle (mêmes von/bis) reste lisible et
      -- réécrivable à l'identique.
      if v_b is not null and coalesce(v_b ->> 'st', '') = 'ok'
         and (v_a is null or coalesce(v_a ->> 'st', '') <> 'ok'
              or (v_a -> 'von') is distinct from (v_b -> 'von')
              or (v_a -> 'bis') is distinct from (v_b -> 'bis')) then
        raise exception 'Keine Berechtigung — Ist-Zeiten bestätigt nur die Einsatzleitung, nicht das Mitarbeiterkonto (%)', v_k
          using errcode = '42501';
      end if;
    else
      -- R1 / ZF-06 (06.11.2026) : un DÉPLACEMENT PUR (réindexation après
      -- « Zeile löschen », duplication ou suppression d'un Kasten) n'est ni
      -- une correction de Meldung ni une Prüfung : la case arrive INTACTE
      -- d'une position voisine, qu'elle a quittée.
      if v_b is not null and public.app_state_ist_reine_verschiebung(v_alt, v_neu, v_k, v_b) then
        continue;
      end if;
      if v_b is not null and jsonb_typeof(v_b -> 'geprueft') = 'object'
         and (v_b -> 'geprueft') is distinct from (v_a -> 'geprueft')
         and not public.hat_recht('sonder.zeit_abrechnen') then
        raise exception 'Keine Berechtigung — die Prüfung der Ist-Zeit setzt nur, wer Zeiten abrechnet (%)', v_k
          using errcode = '42501';
      end if;
      -- La Meldung du Sakra/de l'équipe reste à côté de la correction : un
      -- profil ne l'écrit ni ne la change ; un écrivain qui l'omet la garde.
      if v_b is not null and (v_b -> 'meldung') is distinct from (v_a -> 'meldung') then
        if v_b ? 'meldung' then
          raise exception 'Keine Berechtigung — die Meldung von Sakra/Team bleibt, korrigiert wird daneben (%)', v_k
            using errcode = '42501';
        end if;
        v_neu := jsonb_set(v_neu, array[v_k], v_b || jsonb_build_object('meldung', v_a -> 'meldung'));
        v_neu_an := true;
      end if;
    end if;
  end loop;
  if v_neu_an then new.value := v_neu::text; end if;
  return new;
end $function$;
revoke all on function public.app_state_ist_pruefung_garde() from public, anon, authenticated;
