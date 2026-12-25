-- INVERSE de 20261224019800 (COORD, 25.12.2026) : éteindre d'abord planung:nur_einsatzleitung_1225. Les fonctions d'avant, mot pour mot ; les niveaux d'avant relus dans zwilling_regler_verlauf. Rejouable.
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
  return v_r;
end;
$function$
;
CREATE OR REPLACE FUNCTION public.zwilling_autonomie_grenze(p_id text)
 RETURNS integer
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select case when public.autonomie_ohne_deckel_tx() then
    (select case when public.zwilling_stufe5_tx() and public.zwilling_stufe5_schwelle(k.id) is not null then 5 else 4 end
       from public.zwilling_katalog k where k.id = p_id)
  else public.zwilling_autonomie_grenze_mit_deckel_1221(p_id) end;
$function$
;
CREATE OR REPLACE FUNCTION public.zwilling_ja_darf_fuer(p_uid uuid, p_ablauf text, p_schritt text, p_geste text)
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  meine text[] := public.zwilling_konto_profile(p_uid);
  wer text[];
  ersetzt text[] := '{}';
begin
  if meine && array['master', 'chefin'] then return true; end if;
  if public.zwilling_ja_lohn(p_ablauf, p_schritt, p_geste) then return 'lohn' = any (meine); end if;
  if 'einsatzleiter' = any (meine) then return true; end if;
  wer := public.zwilling_ja_profile(p_ablauf, p_schritt, p_geste);
  if wer && meine then return true; end if;
  if exists (select 1 from public.zwilling_vertretung v where v.profil = any (wer) and v.vertretung = any (meine)) then return true; end if;
  if cardinality(meine) > 0 and exists (select 1 from public.zwilling_profil_traeger t where t.konto = p_uid and t.profil = any (wer) and t.entfernt_am is null) then return true; end if;
  if to_regprocedure('public.zwilling_ersetzt_profile(uuid)') is not null then   -- 141000 : Profile ohne aktives Konto
    execute 'select public.zwilling_ersetzt_profile($1)' into ersetzt using p_uid;
  end if;
  return coalesce(wer && ersetzt, false);
end
$function$
;
CREATE OR REPLACE FUNCTION public.zwilling_ja_satz(p_ablauf text, p_schritt text, p_geste text)
 RETURNS text
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$#variable_conflict use_column
begin return ( /* Z1 20261224015800 1217dd96e6b64e315e5832879ad9486f : le texte d'hier, mot pour mot */
  select 'Das entscheidet: ' || string_agg(w.name, ', ' order by w.o) || '.'
    from (select u.o, case u.p when 'master' then 'Administrator' when 'chefin' then 'Geschäftsführung' when 'teamleiter' then 'Teamleiter' when 'einsatzleiter' then 'Einsatzleitung'
        when 'statistiker' then 'Statistik und Kosten' when 'kraftstoff' then 'Kraftstoff' when 'fuhrpark' then 'Fuhrpark' when 'verwaltung' then 'Verwaltung' when 'lohn' then 'Lohnbuchhaltung'
        when 'material' then 'Materialwirtschaft' when 'lnb' then 'LN-Management' when 'projektmanager' then 'Projektmanager' when 'unterkunft' then 'Unterkunft'
        when 'fahrgemeinschaft' then 'Fahrgemeinschaft' when 'qm' then 'Qualitätsmanagement' else u.p end as name
      from (select p, min(o) o from unnest(public.zwilling_ja_profile(p_ablauf, p_schritt, p_geste)
              || case when public.zwilling_ja_lohn(p_ablauf, p_schritt, p_geste) then array['chefin'] else array['einsatzleiter', 'chefin'] end) with ordinality x(p, o)
             where p <> 'master' group by p) u) w
/* Z1 ende */ );
end;$function$
;
CREATE OR REPLACE FUNCTION public.zwilling_ja_zustaendige_an()
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$#variable_conflict use_column
begin return ( /* Z1 20261224015800 742c8cf2c98510a257a082d833749f28 : le texte d'hier, mot pour mot */
  select coalesce((select c.value ->> 'zwilling:ja_nur_zustaendige_1223' from public.app_config c where c.key = 'read_from'), '') = 'an'
/* Z1 ende */ );
end;$function$
;
drop function if exists public.zwilling_ja_alle_zustaendige_an();
drop function if exists public.zwilling_nur_vorschlag(text, text, text);
drop function if exists public.zwilling_lohn_ablauf(text);
drop function if exists public.zwilling_lohn_katalog(text);
drop function if exists public.zwilling_planung_ablauf(text);
drop function if exists public.zwilling_planung_katalog(text);
drop function if exists public.zwilling_planung_an();
-- seulement ce qui est encore à 3 : un réglage posé depuis par une personne reste
update public.zwilling_autonomie a set stufe = (v.vorher ->> 'stufe')::int, geaendert_am = now()
  from (select distinct on (ziel) ziel, vorher from public.zwilling_regler_verlauf where grund = 'Planung und Lohn nur als Vorschlag (25.12.2026)' and not vorher ? 'ablauf' order by ziel, id) v
 where v.ziel = a.katalog_id and a.stufe = 3;
update public.zwilling_ablauf_stufe s set stufe = (v.vorher ->> 'stufe')::int
  from (select distinct on (ziel) ziel, vorher from public.zwilling_regler_verlauf where grund = 'Planung und Lohn nur als Vorschlag (25.12.2026)' and vorher ? 'ablauf' order by ziel, id) v
 where v.ziel = s.ablauf_id and s.stufe = 3;
