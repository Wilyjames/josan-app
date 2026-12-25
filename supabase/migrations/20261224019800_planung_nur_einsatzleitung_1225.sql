-- =============================================================================
-- 20261224019800_planung_nur_einsatzleitung_1225 · COORD (25.12.2026)
-- ORDRE DU CHEF, 25.12. 13:18 : « Tout ce qui touche la planification, que ce soit les véhicules, le matériel, le personnel, ne doit pas être fait
--   automatiquement. Ça doit être comme Vorschlag, mais jamais automatiquement. […] Seul le Einsatzleiter peut planifier. »
-- ICI, sous la clé planung:nur_einsatzleitung_1225 (absente = hier) :
--   1 · vernetzung_stufe : un Ablauf ou une Katalogzeile de planification ne dépasse jamais 3 (préparé, attend un Ja), d'où que vienne son niveau
--       (pas, ligne, Ablauf, chaîne, domaine) ; zwilling_autonomie_grenze dit la même limite aux réglages.
--   2 · le Ja, le Nein et le Rückgängig d'un ordre de planification : Einsatzleitung (et l'Administrator). Les autres lisent « Das entscheidet: Einsatzleitung. »
--       Tout autre ordre : la règle d'hier, mot pour mot (zwilling:ja_nur_zustaendige_1223 allumée ou éteinte).
--   PAIE (ordre du Chef, 25.12. 13:30 : « la planification et le salaire, c'est toujours que des recommandations, mais jamais automatiquement ») : même limite 3
--       pour tout Ablauf de la paie (domaine lohn) et ses Katalogzeilen ; qui dit Ja pour la paie ne change pas.
--   3 · les niveaux ≥ 4 de planification et de paie descendent à 3 ; la valeur d'avant est dans zwilling_regler_verlauf.
-- PAS TOUCHÉ : les simples messages (art « meldung »), les glockes de délais (TÜV, Führerschein, Material zurück), Kraftstoff.
-- INVERSE : supabase/rollback/20261224019800_planung_nur_einsatzleitung_1225_inverse.sql · BANC : src/__tests__/planung-nur-einsatzleitung-1225/pglite.test.js
-- =============================================================================
create or replace function public.zwilling_planung_an()
returns boolean language sql stable security definer set search_path = '' as $f$
  select coalesce((select c.value ->> 'planung:nur_einsatzleitung_1225' from public.app_config c where c.key = 'read_from'), '') = 'an';
$f$;

create or replace function public.zwilling_planung_ablauf(p_ablauf text)
returns boolean language sql immutable security definer set search_path = '' as $f$
  select coalesce(p_ablauf = any (array[
    'D1.app.abwesenheitAbgleich', 'D1.app.aenderungUebertragen', 'D1.app.assistentPlan', 'D1.app.baustelleLoeschen', 'D1.app.einsatzplanungEntfernen', 'D1.app.ersatzKette', 'D1.app.excelImport',
    'D1.app.kastenAusstatten', 'D1.app.kastenDuplizieren', 'D1.app.kontingentFreigabe', 'D1.app.laufendeWoche', 'D1.app.materialPlanen', 'D1.app.materialWoche', 'D1.app.mitAutoPlanen', 'D1.app.optimierung',
    'D1.app.planKonflikt', 'D1.app.planMitAssistent', 'D1.app.planVersand', 'D1.app.schichtLoeschen', 'D1.app.schichtStornieren', 'D1.app.schichttausch', 'D1.app.tagDuplizieren', 'D1.app.unterkunftBedarf',
    'D1.app.wocheAnlegen', 'D1.app.wocheKopieren', 'D1.app.wochenplanAufbauen', 'D1.befehle.fahrgemeinschaft', 'D1.befehle.materialAusgabe', 'D1.befehle.schichtAendern',
    'D1.bestaetigung.ablehnungKorrigieren', 'D1.bestaetigung.abwesenheitKonflikt', 'D1.bestaetigung.einsatzleitungNimmtAuf', 'D1.bestaetigung.planUmbau', 'D1.bestaetigung.wocheBestaetigen',
    'D1.bestaetigung.wochenprojektionSetzen', 'D1.bestaetigung.wocheZuruecknehmen', 'D1.durchfuehrung.fahrerAusfallKaskade', 'D1.einsatzsteuerung.planPerWhatsapp',
    'D1.einsatzsteuerung.planungsregelnEinstellen', 'D1.einsatzsteuerung.schichtDetailPflegen', 'D1.einsatzsteuerung.steuerfall', 'D1.einsatzsteuerung.wochePlanenUndSenden', 'D1.stammdaten.wochenkontingentSetzen',
    'D2.projektierung.besetzung', 'D2.projektierung.pflege', 'D2.projektierung.planErneuern', 'D2.projektierung.schichtAusPlan', 'D2.projektierung.wochenplan', 'D4.anforderungen.anforderungStellen',
    'D4.antraege.entfallenKaskade', 'D4.antraege.tauschEntscheiden', 'D4.notifications.schichtAvisEntscheiden', 'D4.stammdaten.planungNachVertrag', 'D5.autopilotPlanung.tauschImPlanEintragen',
    'D5.fahrgemeinschaft.neuZusammensetzen', 'D5.fuhrpark.fahrzeugVorschlagUebernehmen', 'D5.ketten.erneuerungMaterial', 'D5.ketten.ersatzAbgelehnt', 'D5.ketten.ersatzSchichten', 'D5.ketten.ersatzVorbereiten',
    'D5.plan.abgelehntOhneErsatz', 'D5.q2.abwesenheitErsatz', 'D5.verhalten.abwesenheitErsatz', 'D5.zustand.ausfallSchichtOffen', 'D5.zwillingRegler.planGesendetNachziehen',
    'D5.zwillingRegler.szenarioImPlanUebernehmen', 'fahrgemeinschaft.ablauf.austritt', 'fahrgemeinschaft.ablauf.autopilot', 'fahrgemeinschaft.ablauf.einstellungen', 'fahrgemeinschaft.ablauf.fahrerAusfall',
    'fahrgemeinschaft.ablauf.fahrten', 'fahrgemeinschaft.ablauf.pflege', 'fahrgemeinschaft.ablauf.probleme', 'fahrgemeinschaft.ablauf.storno', 'fahrgemeinschaft.ablauf.vorschlag',
    'fuhrpark.ablauf.anfrage', 'fuhrpark.ablauf.austritt', 'fuhrpark.ablauf.einstellungen', 'fuhrpark.ablauf.flotte', 'material.ablauf.ausgabe', 'material.ablauf.austritt', 'material.ablauf.miete',
    'unterkunft.ablauf.austritt', 'unterkunft.ablauf.belegung', 'unterkunft.ablauf.einstellungen', 'unterkunft.ablauf.entscheidung', 'unterkunft.ablauf.haus', 'unterkunft.ablauf.wochenplanBedarf',
    'unterkunft.ablauf.zuordnung']), false);
$f$;

create or replace function public.zwilling_planung_katalog(p_id text)
returns boolean language sql stable security definer set search_path = '' as $f$
  select exists (select 1 from public.zwilling_katalog k where k.id = p_id and k.art <> 'meldung'
    and (k.domaene = 'ressourcen' or k.modul in ('einsatzsteuerung', 'bestaetigung', 'abwesenheit', 'anforderungen', 'legacy/App.jsx (PlanEdit · Wochenplan)', 'legacy/App.jsx (MaterialView)')));
$f$;

-- la paie : jamais seule, qui dit Ja ne change pas
create or replace function public.zwilling_lohn_ablauf(p_ablauf text)
returns boolean language sql stable security definer set search_path = '' as $f$
  select coalesce(p_ablauf like 'DL.%', false) or exists (select 1 from public.zwilling_ablauf_domaene d where d.ablauf_id = p_ablauf and d.domaene = 'lohn');
$f$;
create or replace function public.zwilling_lohn_katalog(p_id text)
returns boolean language sql stable security definer set search_path = '' as $f$
  select exists (select 1 from public.zwilling_katalog k where k.id = p_id and k.art <> 'meldung' and (k.domaene = 'lohn' or k.modul in ('lohn', 'legacy/App.jsx (Lohn)')));
$f$;
create or replace function public.zwilling_nur_vorschlag(p_ablauf text, p_katalog_id text, p_domaene text)
returns boolean language sql stable security definer set search_path = '' as $f$
  select public.zwilling_planung_ablauf(p_ablauf) or public.zwilling_lohn_ablauf(p_ablauf)
      or public.zwilling_planung_katalog(p_katalog_id) or public.zwilling_lohn_katalog(p_katalog_id)
      or coalesce(p_domaene = 'lohn', false) or (p_ablauf is null and p_katalog_id is null and coalesce(p_domaene in ('plan', 'res'), false));
$f$;

create or replace function public.zwilling_autonomie_grenze(p_id text)
returns integer language sql stable security definer set search_path = '' as $f$
  select case when public.zwilling_planung_an() and public.zwilling_nur_vorschlag(null, p_id, null) then least(g.g, 3) else g.g end
    from (select case when public.autonomie_ohne_deckel_tx() then
        (select case when public.zwilling_stufe5_tx() and public.zwilling_stufe5_schwelle(k.id) is not null then 5 else 4 end
           from public.zwilling_katalog k where k.id = p_id)
      else public.zwilling_autonomie_grenze_mit_deckel_1221(p_id) end as g) g;
$f$;

create or replace function public.vernetzung_stufe(p_ablauf text, p_schritt text default null::text, p_katalog_id text default null::text, p_domaene text default null::text, p_ausgeloest_von text default null::text, p_tiefe integer default 0)
returns jsonb language plpgsql stable security definer set search_path to '' as $function$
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
     and public.zwilling_nur_vorschlag(p_ablauf, p_katalog_id, p_domaene) then
    return v_r || jsonb_build_object('deckel', 3, 'deckel_quelle', 'nur_vorschlag', 'wirksam', 3, 'ohne_einspruch', false);
  end if;
  return v_r;
end;
$function$;

-- ---------- qui dit Ja ----------
create or replace function public.zwilling_ja_alle_zustaendige_an()   -- la clé du 23.12., seule
returns boolean language sql stable security definer set search_path = '' as $f$
  select coalesce((select c.value ->> 'zwilling:ja_nur_zustaendige_1223' from public.app_config c where c.key = 'read_from'), '') = 'an';
$f$;
create or replace function public.zwilling_ja_zustaendige_an()   -- la garde regarde dès qu'une des deux clés le demande
returns boolean language sql stable security definer set search_path = '' as $f$
  select public.zwilling_ja_alle_zustaendige_an() or public.zwilling_planung_an();
$f$;
create or replace function public.zwilling_ja_darf_fuer(p_uid uuid, p_ablauf text, p_schritt text, p_geste text)
returns boolean language plpgsql stable security definer set search_path to '' as $function$
declare
  meine text[] := public.zwilling_konto_profile(p_uid);
  wer text[];
  ersetzt text[] := '{}';
begin
  if public.zwilling_planung_an() and public.zwilling_planung_ablauf(p_ablauf) then return coalesce(meine && array['einsatzleiter', 'master'], false); end if;   -- 20261224019800
  if not public.zwilling_ja_alle_zustaendige_an() then return true; end if;   -- 20261224019800 : clé du 23.12. éteinte = hier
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
$function$;
create or replace function public.zwilling_ja_satz(p_ablauf text, p_schritt text, p_geste text)
returns text language plpgsql stable security definer set search_path to '' as $function$#variable_conflict use_column
begin
  if public.zwilling_planung_an() and public.zwilling_planung_ablauf(p_ablauf) then return 'Das entscheidet: Einsatzleitung.'; end if;   -- 20261224019800
return ( /* Z1 20261224015800 1217dd96e6b64e315e5832879ad9486f : le texte d'hier, mot pour mot */
  select 'Das entscheidet: ' || string_agg(w.name, ', ' order by w.o) || '.'
    from (select u.o, case u.p when 'master' then 'Administrator' when 'chefin' then 'Geschäftsführung' when 'teamleiter' then 'Teamleiter' when 'einsatzleiter' then 'Einsatzleitung'
        when 'statistiker' then 'Statistik und Kosten' when 'kraftstoff' then 'Kraftstoff' when 'fuhrpark' then 'Fuhrpark' when 'verwaltung' then 'Verwaltung' when 'lohn' then 'Lohnbuchhaltung'
        when 'material' then 'Materialwirtschaft' when 'lnb' then 'LN-Management' when 'projektmanager' then 'Projektmanager' when 'unterkunft' then 'Unterkunft'
        when 'fahrgemeinschaft' then 'Fahrgemeinschaft' when 'qm' then 'Qualitätsmanagement' else u.p end as name
      from (select p, min(o) o from unnest(public.zwilling_ja_profile(p_ablauf, p_schritt, p_geste)
              || case when public.zwilling_ja_lohn(p_ablauf, p_schritt, p_geste) then array['chefin'] else array['einsatzleiter', 'chefin'] end) with ordinality x(p, o)
             where p <> 'master' group by p) u) w
/* Z1 ende */ );
end;$function$;

do $r$
declare f text;
begin
  foreach f in array array['zwilling_planung_an()', 'zwilling_planung_ablauf(text)', 'zwilling_planung_katalog(text)', 'zwilling_lohn_ablauf(text)', 'zwilling_lohn_katalog(text)', 'zwilling_nur_vorschlag(text,text,text)', 'zwilling_ja_alle_zustaendige_an()'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
  end loop;
end
$r$;

-- ---------- les niveaux : 4 et 5 → 3, l'avant est gardé ----------
with weg as (
  select a.katalog_id, a.stufe from public.zwilling_autonomie a where a.stufe > 3 and public.zwilling_nur_vorschlag(null, a.katalog_id, null)
), neu as (
  update public.zwilling_autonomie a set stufe = 3, geaendert_am = now() from weg w where w.katalog_id = a.katalog_id returning a.katalog_id
)
insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund)
select 'autonomie', w.katalog_id, jsonb_build_object('stufe', w.stufe), jsonb_build_object('stufe', 3), 'Planung und Lohn nur als Vorschlag (25.12.2026)' from weg w join neu n using (katalog_id);
with weg as (
  select s.ablauf_id, s.stufe from public.zwilling_ablauf_stufe s where s.stufe > 3 and public.zwilling_nur_vorschlag(s.ablauf_id, null, null)
), neu as (
  update public.zwilling_ablauf_stufe s set stufe = 3 from weg w where w.ablauf_id = s.ablauf_id returning s.ablauf_id
)
insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund)
select 'autonomie', w.ablauf_id, jsonb_build_object('stufe', w.stufe, 'ablauf', true), jsonb_build_object('stufe', 3), 'Planung und Lohn nur als Vorschlag (25.12.2026)' from weg w join neu n using (ablauf_id);
