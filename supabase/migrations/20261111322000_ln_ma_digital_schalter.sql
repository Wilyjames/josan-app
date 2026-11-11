-- =============================================================================
-- REV-LN 1111 · P002-4 (parcours 002, BLOQUANT) — « digital erfasst ✓ » DU
-- MITARBEITER : LA PORTE LE REFUSAIT À CHAQUE TAP.
-- =============================================================================
-- BEFUND. Le Plan du Mitarbeiter (maDesign2 planGesten.lnDigital, Plan.jsx ;
-- ancien MaPlan d'App.jsx) offre « digital erfasst ✓ », qui écrit
-- st = « digital » dans state:ln. La garde de contenu 20261107192500
-- (app_state_ln_ma_inhalt_garde) n'admet pour une session Mitarbeiter que
-- « hochgeladen » → 42501 « das Mitarbeiterkonto reicht ein (hochgeladen),
-- es prüft nicht » à chaque tap ; la ligne reste « fehlt ».
--
-- TRANCHÉ (délégation de Wilfrid du 10.11, voie la plus prudente et
-- réversible) : la porte PEUT admettre « digital » (un dépôt, pas une
-- Prüfung : mapStatus le lit « eingereicht », l'LN-Management juge ensuite)
-- — mais derrière un INTERRUPTEUR à AUS. Tant qu'il est AUS, rien ne change
-- au serveur, et le client ne doit pas offrir le bouton (il lit
-- ln_ma_digital_an() par src/modules/ln/maDigital.js).
--
-- WAS GESETZT WIRD
--  ① ln_ma_digital_an() : lit app_config.read_from["ln_ma_digital"] ;
--    « ein » = an ; absent = AUS. Lisible par authenticated (un booléen, rien
--    d'autre) : le Plan du Mitarbeiter en a besoin pour offrir ou non le bouton.
--  ② app_state_ln_ma_inhalt_garde : la DERNIÈRE définition (20261107192500),
--    signature, SECURITY DEFINER, search_path, revoke inchangés ; une seule
--    clause élargie : st « digital » passe comme « hochgeladen » QUAND ①.
--    Toutes les autres gardes (accepté en lecture seule, refus non retiré,
--    pruefer/pruefTs interdits, anzahlAblehnungen gardé) inchangées.
--  Le déclencheur trg_15w_app_state_ln_ma_inhalt n'est pas touché.
--
-- AUCUN DROIT n'est élargi tant que l'interrupteur est AUS. Aucune donnée
-- supprimée. Rejouable (create or replace).
--
-- BASCULE (POUR WILFRID) — runbook docs/schalter/ln-ma-digital.md :
--   update public.app_config set value = value || '{"ln_ma_digital": "ein"}'::jsonb where key = 'read_from';
-- RETOUR :
--   update public.app_config set value = value - 'ln_ma_digital' where key = 'read_from';
-- Banc : src/__tests__/rev-ln-1111/ln-digital-ma-pglite.test.js
-- =============================================================================

create or replace function public.ln_ma_digital_an()
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select coalesce((select (c.value ->> 'ln_ma_digital') = 'ein'
                     from public.app_config c
                    where c.key = 'read_from' and jsonb_typeof(c.value) = 'object'
                    limit 1), false);
$$;
comment on function public.ln_ma_digital_an() is
  'REV-LN 1111 · P002-4 : Schalter « digital erfasst » des Mitarbeiters. app_config.read_from["ln_ma_digital"] = "ein" → an ; absent = AUS.';
revoke all on function public.ln_ma_digital_an() from public, anon;
grant execute on function public.ln_ma_digital_an() to authenticated, service_role;

create or replace function public.app_state_ln_ma_inhalt_garde()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  c_akz    constant text[] := array['geprueft', 'whatsapp', 'excel'];
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_alt    jsonb;
  v_neu    jsonb;
  v_k      text;
  v_a      jsonb;
  v_b      jsonb;
  v_neu_an boolean := false;
begin
  if public.app_state_grundschluessel(new.key) <> 'state:ln' then return new; end if;
  -- hors session client (semis, service_role) : rien à juger
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  if not public.app_state_ma_sitzung() then return new; end if;
  if not coalesce((select s.scharf from public.app_state_ma_schalter s limit 1), false) then return new; end if;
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
    continue when (v_alt -> v_k) is not distinct from (v_neu -> v_k);
    if v_a is not null and coalesce(v_a ->> 'st', '') = any (c_akz) then
      raise exception 'Keine Berechtigung — ein akzeptierter Leistungsnachweis ist für das Mitarbeiterkonto nur lesend (%)', v_k
        using errcode = '42501';
    end if;
    if v_b is null then
      if v_a is not null and coalesce(v_a ->> 'st', '') = 'abgelehnt' then
        raise exception 'Keine Berechtigung — ein abgelehnter Leistungsnachweis wird korrigiert, nicht entfernt (%)', v_k
          using errcode = '42501';
      end if;
      continue;   -- retrait d'un dépôt encore ouvert (lnRepository.entfernen)
    end if;
    if coalesce(v_b ->> 'st', '') <> 'hochgeladen'
       and not (coalesce(v_b ->> 'st', '') = 'digital' and public.ln_ma_digital_an()) then
      raise exception 'Keine Berechtigung — das Mitarbeiterkonto reicht ein (hochgeladen), es prüft nicht (%)', v_k
        using errcode = '42501';
    end if;
    if (v_b ? 'pruefer' and (v_b -> 'pruefer') is distinct from (v_a -> 'pruefer'))
       or (v_b ? 'pruefTs' and (v_b -> 'pruefTs') is distinct from (v_a -> 'pruefTs')) then
      raise exception 'Keine Berechtigung — die Prüfung setzt nur das LN-Management (%)', v_k
        using errcode = '42501';
    end if;
    -- S-085 : le compte des refus survit au dépôt ; le MA ne le pose ni ne l'efface.
    if (v_b -> 'anzahlAblehnungen') is distinct from (v_a -> 'anzahlAblehnungen') then
      v_b := v_b - 'anzahlAblehnungen';
      if v_a ? 'anzahlAblehnungen' then
        v_b := v_b || jsonb_build_object('anzahlAblehnungen', v_a -> 'anzahlAblehnungen');
      end if;
      v_neu := jsonb_set(v_neu, array[v_k], v_b);
      v_neu_an := true;
    end if;
  end loop;
  if v_neu_an then new.value := v_neu::text; end if;
  return new;
end $function$;
revoke all on function public.app_state_ln_ma_inhalt_garde() from public, anon, authenticated;
