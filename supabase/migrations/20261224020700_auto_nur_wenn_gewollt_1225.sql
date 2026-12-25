-- =============================================================================
-- 20261224020700_auto_nur_wenn_gewollt_1225 · COORD (25.12.2026) · après 019800, 019900, 020000, 020300, 020400 ; même clé planung:nur_einsatzleitung_1225
-- ORDRE DU CHEF, 25.12. vers 14:55 : « Il doit pouvoir tout faire, du planning et du salaire, mais il faut qu'on le lui demande. Et il faut laisser aussi la possibilité de pouvoir
--   les paramétrer dans tous les modes, même automatique. […] de façon standard, il ne doit rien faire automatiquement. »
-- AVANT : 3 était un plafond, personne ne pouvait régler l'automatique. MAINTENANT : 3 est le standard.
--   · un niveau 4 ou 5 posé EXPRÈS (la ligne d'un Ablauf, d'un pas, du catalogue, sa chaîne ; ou le Bereich Planung / Ressourcen avec sa propre valeur) vaut ;
--   · un niveau seulement HÉRITÉ (le standard global, le Bereich d'une autre matière) reste borné à 3 pour la planification et la paie ;
--   · la paie se règle comme le reste (avant : 3 au plus). Qui a le droit de régler, et qui dit Ja : inchangé.
-- STANDARD GARDÉ : aucune ligne n'est montée ici. Une ligne du catalogue sans valeur reçoit 3 (elle aurait hérité 4) ; « lösen » ramène à 3.
-- INVERSE : supabase/rollback/20261224020700_auto_nur_wenn_gewollt_1225_inverse.sql · BANC : src/__tests__/planung-nur-einsatzleitung-1225/auto-gewollt-pglite.test.js
-- =============================================================================
create or replace function public.zwilling_auto_gewollt(p_quelle text, p_domaene text)
returns boolean language sql stable security definer set search_path = '' as $f$
  select coalesce(p_quelle in ('schritt', 'katalogzeile', 'ablauf', 'kette'), false)
      or (p_quelle = 'domaene' and coalesce(p_domaene in ('plan', 'res'), false) and coalesce(public.zwilling_selbst_wert(public.autopilot_bereich(p_domaene)), 0) >= 4);
$f$;
revoke all on function public.zwilling_auto_gewollt(text, text) from public, anon, authenticated;

CREATE OR REPLACE FUNCTION public.vernetzung_stufe(p_ablauf text, p_schritt text DEFAULT NULL::text, p_katalog_id text DEFAULT NULL::text, p_domaene text DEFAULT NULL::text, p_ausgeloest_von text DEFAULT NULL::text, p_tiefe integer DEFAULT 0)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_dom text;
  v_r jsonb;   -- 670000 D2
  v_ber text;   -- 670000 D2
begin
  if coalesce(p_tiefe, 0) = 0 and public.zwilling_bereich_stopp_an() then
    v_dom := coalesce(nullif(btrim(coalesce(p_domaene, '')), ''),
                      (select d.domaene from public.zwilling_ablauf_domaene d where d.ablauf_id = p_ablauf));
    if v_dom is not null and v_dom <> 'lohn' and exists (select 1 from public.zwilling_bereich_stopp s where s.domaene = v_dom) then
      return jsonb_build_object('stufe', 0, 'quelle', 'stopp', 'deckel', 0, 'deckel_quelle', 'stopp', 'wirksam', 0, 'ohne_einspruch', false);
    end if;
  end if;
  v_r := public.vernetzung_stufe_basis(p_ablauf, p_schritt, p_katalog_id, p_domaene, p_ausgeloest_von, p_tiefe);
  -- 670000 D2 : le Stopp de la Selbstständigkeit (niveau du Bereich = 1) est un PLAFOND — ni la ligne d'un pas, ni la
  -- Katalogzeile, ni l'Ablauf ne le dépassent. Clé fix:selbst_stopp_deckel_1219 AUS : v_r tel quel (hier).
  if coalesce(p_tiefe, 0) = 0 and public.zwilling_selbst_stopp_deckel_an() and coalesce((v_r ->> 'wirksam')::int, 0) > 1 then
    v_dom := coalesce(v_dom, nullif(btrim(coalesce(p_domaene, '')), ''),
                      (select d.domaene from public.zwilling_ablauf_domaene d where d.ablauf_id = p_ablauf));
    v_ber := coalesce(public.autopilot_bereich(v_dom), case when v_dom = 'projekte' then 'projekte' end,
                      case when v_dom is null and p_katalog_id is not null then public.zwilling_selbst_bereich(p_katalog_id) end);   -- Katalogzeile seule : son Bereich
    if v_ber is not null and public.zwilling_selbst_wert(v_ber) = 1 then
      return v_r || jsonb_build_object('deckel', 1, 'deckel_quelle', 'selbst_stopp', 'wirksam', 1);
    end if;
  end if;
  -- 20261224019800 : la planification et la paie restent une proposition
  if coalesce(p_tiefe, 0) = 0 and coalesce((v_r ->> 'wirksam')::int, 0) > 3 and public.zwilling_planung_an()
     and public.zwilling_nur_vorschlag(p_ablauf, p_katalog_id, p_domaene)
     and not public.zwilling_auto_gewollt(v_r ->> 'quelle', p_domaene) then   -- 20261224020700 : 3 est le standard, un niveau choisi exprès passe
    return v_r || jsonb_build_object('deckel', 3, 'deckel_quelle', 'nur_vorschlag', 'wirksam', 3, 'ohne_einspruch', false);
  end if;
  return v_r;
end;
$function$;

-- vrai si cet ordre n'a PAS de niveau « seul » voulu
create or replace function public.zwilling_auto_fehlt(p_ablauf text, p_schritt text)
returns boolean language sql stable security definer set search_path = '' as $f$
  select coalesce((public.vernetzung_stufe(p_ablauf, p_schritt, null, (select d.domaene from public.zwilling_ablauf_domaene d where d.ablauf_id = p_ablauf), null, 0) ->> 'wirksam')::int, 0) < 4;
$f$;
revoke all on function public.zwilling_auto_fehlt(text, text) from public, anon, authenticated;

CREATE OR REPLACE FUNCTION public.autopilot_stufen_lesen()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  -- 560000 FIX-403 (18.12.2026) : sous read_from["fix:403_rest_1218"] = "an", un compte que la garde ci-dessous refuse reçoit la forme VIDE au lieu de 42501 ; sinon le chemin d'avant
  if coalesce((select c.value ->> 'fix:403_rest_1218' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    begin
    if auth.uid() is null or not exists (select 1 from public.profiles p where p.id = auth.uid() and coalesce(p.aktiv, true)) then
      raise exception 'Nur mit Profil' using errcode = '42501';
    end if;
    exception when insufficient_privilege then return '{}'::jsonb;
    end;
  end if;
  if auth.uid() is null or not exists (select 1 from public.profiles p where p.id = auth.uid() and coalesce(p.aktiv, true)) then
    raise exception 'Nur mit Profil' using errcode = '42501';
  end if;
  if not public.zwilling_autopilot_an() then return '{}'::jsonb; end if;
  return (select jsonb_object_agg(d, public.autopilot_stufe(d))
            from unnest(array['netz', 'plan', 'terrain', 'ln', 'geld', 'res', 'verw', 'komm']) d)
    || jsonb_build_object('gewollt', (select coalesce(jsonb_agg(g), '[]'::jsonb) from unnest(array['plan', 'res']) g where public.zwilling_auto_gewollt('domaene', g)));   -- 20261224020700
end;
$function$;

CREATE OR REPLACE FUNCTION public.zwilling_ablauf_stufe_setzen(p_ablauf text, p_stufe integer, p_grund text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  ich uuid;
  g text := btrim(coalesce(p_grund, ''));
  k record;
  v_alt int;
  v_ziel int;
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
  if not public.vernetzung_kette_an() then raise exception 'Ketten-Regler ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  if public.planspiel_tief_zu(ich) then
    raise exception 'Nur die Geschäftsführung stellt einen Ablauf ein' using errcode = '42501';
  end if;
  if char_length(g) < 3 or char_length(g) > 300 then raise exception 'Grund fehlt (3 bis 300 Zeichen)' using errcode = '22023'; end if;
  select * into k from public.zwilling_ablauf_kette where ablauf_id = p_ablauf;
  if not found then raise exception 'Unbekannter Ablauf' using errcode = '22023'; end if;
  if k.paie and not public.vernetzung_wirkung_an('lohn') then raise exception 'Lohn bleibt beim Menschen' using errcode = '0A000'; end if;   -- LOT 55 : paie reliée (clé vernetzung:wirkung_lohn_1217) → réglable
  if p_stufe is null or p_stufe < 0 or p_stufe > 5 then raise exception 'Ungültige Stufe' using errcode = '22023'; end if;
  v_ziel := p_stufe;   -- 20261224020700 (ordre du Chef, 25.12.) : la paie se règle dans tous les modes
  select stufe into v_alt from public.zwilling_ablauf_stufe where ablauf_id = p_ablauf;
  insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle, gesetzt_von, gesetzt_am, grund) values (p_ablauf, v_ziel, 'eigen', ich, now(), g)
  on conflict (ablauf_id) do update set stufe = excluded.stufe, quelle = 'eigen', gesetzt_von = excluded.gesetzt_von, gesetzt_am = excluded.gesetzt_am, grund = excluded.grund;
  insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
  values ('autonomie', 'ablauf:' || p_ablauf, jsonb_build_object('stufe', v_alt), jsonb_build_object('stufe', v_ziel, 'quelle', 'eigen'), g, ich, coalesce(public.zwilling_regler_leitung(ich), 'chefin'));
  return jsonb_build_object('ablauf', p_ablauf, 'stufe', v_ziel, 'vorher', v_alt, 'quelle', 'eigen') || case when v_ziel < p_stufe then jsonb_build_object('gedeckelt', true, 'gewuenscht', p_stufe) else '{}'::jsonb end;
end;
$function$;

CREATE OR REPLACE FUNCTION public.zwilling_ankuendigung_zu_ja()
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare n int := 0;
begin
  if not exists (select 1 from public.zwilling_auftraege where status in ('einspruch_frist', 'faellig') and stufe >= 4) or not public.zwilling_planung_an() then return 0; end if;
  update public.zwilling_auftraege a set status = 'wartet_ja', stufe = 3, einspruch_bis = null, entschieden_von = null, entschieden_am = null
   where a.status in ('einspruch_frist', 'faellig') and a.stufe >= 4 and coalesce(a.reserviert_bis, '-infinity') <= now() and public.zwilling_nur_vorschlag(a.ablauf, null, null) and public.zwilling_auto_fehlt(a.ablauf, a.schritt);
  get diagnostics n = row_count;
  return n;
end;
$function$;

CREATE OR REPLACE FUNCTION public.zwilling_autonomie_grenze(p_id text)
 RETURNS integer
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select g.g   -- 20261224020700 : la limite des réglages est de nouveau entière
    from (select case when public.autonomie_ohne_deckel_tx() then
        (select case when public.zwilling_stufe5_tx() and public.zwilling_stufe5_schwelle(k.id) is not null then 5 else 4 end
           from public.zwilling_katalog k where k.id = p_id)
      else public.zwilling_autonomie_grenze_mit_deckel_1221(p_id) end as g) g;
$function$;

CREATE OR REPLACE FUNCTION public.zwilling_nur_vorschlag_halten()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if new.stufe >= 4 and new.status in ('einspruch_frist', 'faellig') and public.zwilling_planung_an() and public.zwilling_nur_vorschlag(new.ablauf, null, null) and public.zwilling_auto_fehlt(new.ablauf, new.schritt) then
    new.stufe := 3; new.status := 'wartet_ja'; new.einspruch_bis := null;
  end if;
  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION public.zwilling_stopp_haelt(a zwilling_auftraege)
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v jsonb := public.vernetzung_stufe(a.ablauf, a.schritt, null, null, null, 0);
  v_dom text;
begin
  if v ->> 'quelle' = 'stopp' then return true; end if;
  if a.stufe >= 4 and public.zwilling_planung_an() and public.zwilling_nur_vorschlag(a.ablauf, null, null) and public.zwilling_auto_fehlt(a.ablauf, a.schritt) then return true; end if;   -- 20261224020000 : jamais seul
  if a.stufe < 4 or not public.zwilling_selbst_stopp_deckel_an() then return false; end if;
  if v ->> 'deckel_quelle' = 'selbst_stopp' then return true; end if;
  v_dom := (select d.domaene from public.zwilling_ablauf_domaene d where d.ablauf_id = a.ablauf);
  return coalesce(public.zwilling_selbst_wert(coalesce(public.autopilot_bereich(v_dom), case when v_dom = 'projekte' then 'projekte' end)) = 1, false);
end;
$function$;

CREATE OR REPLACE FUNCTION public.zwilling_stufe_loesen(p_ziel text, p_grund text, p_kette integer DEFAULT NULL::integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  ich uuid;
  g text := btrim(coalesce(p_grund, ''));
  v_art text := split_part(coalesce(p_ziel, ''), ':', 1);
  v_id text := substr(coalesce(p_ziel, ''), length(split_part(coalesce(p_ziel, ''), ':', 1)) + 2);
  v_alt int;
  v_paie boolean;
begin
  if not coalesce((select c.value ->> 'fix:stufe_loesen_1223' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Diese Funktion ist ausgeschaltet' using errcode = '55000';
  end if;
  perform public.planspiel_tief_garde();   -- RECHTE-1223
  ich := public.zwilling_regler_garde();
  if public.planspiel_tief_zu(ich) then
    raise exception 'Nur die Geschäftsführung stellt die Selbstständigkeit ein' using errcode = '42501';
  end if;
  if char_length(g) < 3 or char_length(g) > 300 then raise exception 'Grund fehlt (3 bis 300 Zeichen)' using errcode = '22023'; end if;
  if v_art = 'ablauf' then
    if not public.vernetzung_kette_an() then raise exception 'Ketten-Regler ist aus' using errcode = '55000'; end if;
    select k.paie into v_paie from public.zwilling_ablauf_kette k where k.ablauf_id = v_id;
    if not found then raise exception 'Unbekannter Ablauf' using errcode = '22023'; end if;
    if v_paie and not public.vernetzung_wirkung_an('lohn') then raise exception 'Lohn bleibt beim Menschen' using errcode = '0A000'; end if;
    if p_kette is not null and (p_kette < 0 or p_kette > 5) then raise exception 'Ungültige Stufe' using errcode = '22023'; end if;
    select s.stufe into v_alt from public.zwilling_ablauf_stufe s where s.ablauf_id = v_id for update;
    if p_kette is null then
      delete from public.zwilling_ablauf_stufe where ablauf_id = v_id;
    else
      insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle, gesetzt_von, gesetzt_am, grund) values (v_id, p_kette, 'kette', ich, now(), g)
      on conflict (ablauf_id) do update set stufe = excluded.stufe, quelle = 'kette', gesetzt_von = excluded.gesetzt_von, gesetzt_am = excluded.gesetzt_am, grund = excluded.grund;
    end if;
  elsif v_art = 'zeile' then
    if p_kette is not null then raise exception 'Ungültige Stufe' using errcode = '22023'; end if;
    if not exists (select 1 from public.zwilling_katalog k where k.id = v_id) then raise exception 'Ungültige Zeile' using errcode = '22023'; end if;
    select a.stufe into v_alt from public.zwilling_autonomie a where a.katalog_id = v_id for update;
    delete from public.zwilling_autonomie where katalog_id = v_id;
    update public.zwilling_stufe5 set aktiv = false where katalog_id = v_id and aktiv;
  else
    raise exception 'Unbekanntes Ziel' using errcode = '22023';
  end if;
  if v_alt is not null then
    insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
    values ('autonomie', case when v_art = 'ablauf' then 'ablauf:' || v_id else v_id end, jsonb_build_object('stufe', v_alt),
            jsonb_build_object('stufe', p_kette, 'quelle', case when p_kette is null then 'bereich' else 'kette' end), g, ich, coalesce(public.zwilling_regler_leitung(ich), 'chefin'));
  end if;
  return jsonb_build_object('ziel', p_ziel, 'vorher', v_alt, 'stufe', p_kette, 'geloest', v_alt is not null);
end;
$function$;

-- ---------- le standard 3 est écrit dans les lignes du catalogue ----------
insert into public.zwilling_autonomie (katalog_id, stufe, geaendert_am)
select k.id, 3, now() from public.zwilling_katalog k
 where k.art = 'aktion' and public.zwilling_nur_vorschlag(null, k.id, null) and public.zwilling_autonomie_stufe(k.id) > 3
   and not exists (select 1 from public.zwilling_autonomie a where a.katalog_id = k.id);
-- une ligne nouvelle, ou dont le réglage est retiré, retombe sur 3, jamais sur le 4 hérité
create or replace function public.zwilling_autonomie_standard()
returns trigger language plpgsql security definer set search_path = '' as $f$
declare v_id text := case when tg_op = 'DELETE' then to_jsonb(old) ->> 'katalog_id' else to_jsonb(new) ->> 'id' end;
begin
  if public.zwilling_planung_an() and public.zwilling_nur_vorschlag(null, v_id, null)
     and exists (select 1 from public.zwilling_katalog k where k.id = v_id and k.art = 'aktion') and public.zwilling_autonomie_stufe(v_id) > 3 then
    insert into public.zwilling_autonomie (katalog_id, stufe, geaendert_am) values (v_id, 3, now()) on conflict (katalog_id) do nothing;
  end if;
  return null;
end;
$f$;
revoke all on function public.zwilling_autonomie_standard() from public, anon, authenticated;
drop trigger if exists zwilling_autonomie_standard on public.zwilling_katalog;
create trigger zwilling_autonomie_standard after insert on public.zwilling_katalog for each row execute function public.zwilling_autonomie_standard();
drop trigger if exists zwilling_autonomie_standard on public.zwilling_autonomie;
create trigger zwilling_autonomie_standard after delete on public.zwilling_autonomie for each row execute function public.zwilling_autonomie_standard();
