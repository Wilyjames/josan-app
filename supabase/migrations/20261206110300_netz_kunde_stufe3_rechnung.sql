-- =============================================================================
-- 20261206110300 · NETZ — « KUNDE » NIVEAU 3 : LA FACTURATION ET LES ÉTAPES DE PAIE RESTENT ≤ 1 (M40-W2, 06.12 ; décision M3
-- 13:12Z après le OUI de la propriétaire à netz:kunde_stufe3_1204). BROUILLON W2 — POSÉ PAR M3 SEULEMENT.
-- Prérequis : 20261204200310 (netz_kunde_stufe3_*, en vigueur), 20261204200300 (netz_motor_schutz par étape), 20261204200000.
--
-- POURQUOI : mesuré par M3 en prod (lecture seule) : sous la clé AN, 46 gestes monteraient à 3, dont des gestes de FACTURATION
--   que le mot d'argent (bloc « geld » de netz_schutz_wortliste, recopié dans netz_kunde_stufe3_geldwort) ne voit pas :
--   Rechnung, Storno, Lexoffice, abrechnen (einsatz_zur_rechnung, storno_ausgangsrechnung, baustellenende, nachtrag…) ;
--   et des étapes d'Abläufe que le juge classe « paie » (abwesenheit_ersatz#3, projekt_controlling#4, unterkunft_problem#1/#4).
-- LA DÉCISION (M3) : SOUS LA CLÉ netz:kunde_stufe3_1204 SEULEMENT —
--   ① un geste reste ≤ 1 si son texte (le texte que netz_kunde_stufe3_geld juge déjà) porte une racine de facturation :
--      rechnung (Ausgangs-, Schluss-, Nachtragsrechnung…), storno, lexoffice, abrechn, faktur, gutschrift ;
--      → une fonction NEUVE netz_kunde_stufe3_rechnungswort(text), appelée par netz_kunde_stufe3_geld seulement. Le bloc
--        recopié netz_kunde_stufe3_geldwort reste À L'OCTET (le banc T14 le compare à netz_schutz_wortliste) et la liste
--        globale netz_schutz_wortliste n'est PAS touchée : la paie et le reste ne bougent pas ;
--   ② une ÉTAPE d'un Ablauf dont le juge rend « paie » (netz_motor_schutz(ablauf, null, null)) reste ≤ 1.
--   NON de RK (16:11Z) → décisions M3 (DECISIONS-M40, 16:1xZ), même clé :
--   R1 les signaux schritt:<id>#<n>, ende:<id>, kette:<id> se résolvent vers leur Ablauf (et leur étape) et passent par ①, ② et ③ ;
--      glocke:/regel:/ereignis: restent jugés sur leur propre texte ;
--   ③ une étape (ou un tel signal) d'un Ablauf que le juge rend « geld » au niveau de l'Ablauf reste ≤ 1 (argent ≤ 1 du 04.12) ;
--   racines : « abrechn » devient « abrech » (abrechenbar) ; « angebot » s'ajoute (ausschreibung_angebot#6 et voisins).
--   R2 : renumérotée 20261206110000 → 20261206110300 (minute 03).
--   Les deux règles sont derrière netz_kunde_stufe3_tx() DANS netz_kunde_stufe3_geld : clé AUS, la fonction rend ce qu'elle
--   rendait (aussi pour netz_stufe3_grund de 20261204200320, qui l'appelle pour nommer le motif « kunde » / « geld »).
-- LE JUMEAU : netz_geld_stufe1_verlauf (branche des deux clés AN seulement) porte en plus `kunde_geld`, la liste des gestes
--   « kunde » que le moteur garde ≤ 1 (ablauf:…, schritt:…#n, signal:… pseudonymisé) ; reglerSimulation#geldGeste la lit
--   (absente : le jumeau d'hier). Le jumeau est ainsi AUSSI STRICT que le moteur, gestes à gestes.
-- REDÉFINIES : netz_kunde_stufe3_geld, netz_geld_stufe1_verlauf — corps de 20261204200310 + lignes « -- W2 1206 » (sans ces
--   lignes, et la virgule rendue à « end)); », le corps de départ À L'OCTET : le banc compare). NEUVE : netz_kunde_stufe3_rechnungswort.
-- Clé AUS : moteur, verlauf et proposition d'hier À L'OCTET. PAIE : rien lu (seule la CLASSE du juge, comme le moteur).
--   search_path '', SECURITY DEFINER, droits réémis À L'IDENTIQUE (service_role seul). 0 DELETE. Aucune table.
-- Inverse : supabase/rollback/20261206110300_netz_kunde_stufe3_rechnung_inverse.sql (JAMAIS JOUÉ D'OFFICE ; 55000 sous la clé).
-- Fiche : docs/schalter/netz-kunde-stufe3-1204.md · Banc : src/lib/zwilling/__tests__/netz-kunde-stufe3-rechnung-1206-pglite.test.js
-- =============================================================================

-- ① la racine de facturation (neuve) ---------------------------------------------------------------------------------------
create or replace function public.netz_kunde_stufe3_rechnungswort(p_text text)
returns boolean
language plpgsql
immutable
security definer
set search_path = ''
as $$
declare
  v text := lower(coalesce(p_text, ''));
begin
  v := replace(replace(replace(replace(v, 'ä', 'ae'), 'ö', 'oe'), 'ü', 'ue'), 'ß', 'ss');
  v := replace(replace(replace(v, 'Ä', 'ae'), 'Ö', 'oe'), 'Ü', 'ue');
  return v ~ '(rechnung|storno|lexoffice|abrech|faktur|gutschrift|angebot)';
end;
$$;
revoke all on function public.netz_kunde_stufe3_rechnungswort(text) from public, anon, authenticated;
grant execute on function public.netz_kunde_stufe3_rechnungswort(text) to service_role;

-- ② netz_kunde_stufe3_geld : le corps EN VIGUEUR (20261204200310) + les lignes « -- W2 1206 » ----------------------------
create or replace function public.netz_kunde_stufe3_geld(p_ablauf text, p_nr int, p_signal text, p_schutz text)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_a public.tagesbericht_ablaeufe;
  v_text text := coalesce(p_ablauf, '') || ' ' || coalesce(p_signal, '');
  v_sab text;   -- W2 1206 : l'Ablauf d'un signal schritt:/ende:/kette: (sous la clé seulement)
  v_snr int;   -- W2 1206 : son étape (schritt:<id>#<n>)
begin
  if p_schutz = 'geld' then
    return true;
  end if;
  if public.netz_kunde_stufe3_tx() and p_ablauf is null and p_signal ~ '^schritt:[^#]+#[0-9]+$' then   -- W2 1206 R1 (RK, décision M3 16:1xZ) : le signal d'une étape se résout vers son Ablauf et son étape (hier : texte du signal seul)
    v_sab := substring(p_signal from '^schritt:([^#]+)#');   -- W2 1206
    v_snr := substring(p_signal from '#([0-9]+)$')::int;   -- W2 1206
  elsif public.netz_kunde_stufe3_tx() and p_ablauf is null and p_signal ~ '^(ende|kette):.+$' then   -- W2 1206 : ende:<id> et kette:<id> se résolvent vers leur Ablauf
    v_sab := regexp_replace(p_signal, '^(ende|kette):', '');   -- W2 1206
  end if;   -- W2 1206
  if public.netz_kunde_stufe3_tx() and ((p_ablauf is not null and p_nr is not null) or v_sab is not null)   -- W2 1206 ② et ③ : sous la clé, une étape (ou le signal d'une étape, d'une fin, d'une chaîne) d'un Ablauf
     and public.netz_motor_schutz(coalesce(p_ablauf, v_sab), null, null) in ('paie', 'geld') then   -- W2 1206 que le juge rend « paie » ou « geld » AU NIVEAU DE L'ABLAUF reste ≤ 1 (hier : —)
    return true;   -- W2 1206
  end if;   -- W2 1206
  perform public.netz_schutz_cache(true);
  if (p_ablauf is not null and coalesce(current_setting('josan.nsk_' || md5('ablauf:' || p_ablauf), true), '') = 'geld')
     or (p_ablauf is not null and p_nr is not null
         and coalesce(current_setting('josan.nsk_' || md5('schritt:' || p_ablauf || '#' || p_nr::text), true), '') = 'geld')
     or (p_signal is not null and coalesce(current_setting('josan.nsk_' || md5('signal:' || p_signal), true), '') = 'geld') then
    return true;
  end if;
  if p_ablauf is not null then
    select * into v_a from public.tagesbericht_ablaeufe a where a.id = p_ablauf;
    if v_a.id is null then
      return true;   -- modèle illisible : dans le doute, de l'argent
    end if;
    v_text := v_text || ' ' || coalesce(v_a.name, '') || ' '
      || coalesce((select string_agg(coalesce(s ->> 'funktion_id', '') || ' ' || coalesce(s ->> 'titel', ''), ' ')
                     from jsonb_array_elements(case when jsonb_typeof(v_a.schritte) = 'array' then v_a.schritte else '[]'::jsonb end) s
                    where p_nr is null or (s ->> 'nr') = p_nr::text), '');
  end if;
  if v_sab is not null then   -- W2 1206 : le signal résolu lit le texte de son Ablauf (nom, fonction et titre de l'étape — toutes les étapes pour ende:/kette:)
    select * into v_a from public.tagesbericht_ablaeufe a where a.id = v_sab;   -- W2 1206
    if v_a.id is null then return true; end if;   -- W2 1206 : Ablauf illisible : dans le doute, de l'argent (comme pour un geste)
    v_text := v_text || ' ' || coalesce(v_a.name, '') || ' ' || coalesce((select string_agg(coalesce(s ->> 'funktion_id', '') || ' ' || coalesce(s ->> 'titel', ''), ' ')   -- W2 1206
      from jsonb_array_elements(case when jsonb_typeof(v_a.schritte) = 'array' then v_a.schritte else '[]'::jsonb end) s where v_snr is null or (s ->> 'nr') = v_snr::text), '');   -- W2 1206
  end if;   -- W2 1206
  if public.netz_kunde_stufe3_tx() and public.netz_kunde_stufe3_rechnungswort(v_text) then return true; end if;   -- W2 1206 ① : sous la clé, une racine de facturation (Rechnung, Storno, Lexoffice, abrech…, Faktur, Gutschrift, Angebot) reste ≤ 1 (hier : —)
  return public.netz_kunde_stufe3_geldwort(v_text);
end;
$$;
revoke all on function public.netz_kunde_stufe3_geld(text, int, text, text) from public, anon, authenticated;
grant execute on function public.netz_kunde_stufe3_geld(text, int, text, text) to service_role;

-- ③ netz_geld_stufe1_verlauf : le corps EN VIGUEUR (20261204200310) + les lignes « -- W2 1206 » -------------------------
create or replace function public.netz_geld_stufe1_verlauf(p_salz text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if public.netz_geld_stufe1_an() and public.netz_kunde_stufe3_an() then   -- lot T14 (04.12) netz:kunde_stufe3_1204 : les sujets classés « geld » seuls, et le drapeau kunde_frei pour le jumeau (hier : —)
    return jsonb_build_object('geld_stufe1', jsonb_build_object('an', true, 'kunde_frei', true, 'geld', case when left(public.netz_schutz_cache(false), 1) <> 't' then '[]'::jsonb else coalesce((   -- lot T14
      select jsonb_agg(k.art || ':' || case when k.art = 'signal' and k.element ~ '[0-9A-Fa-f]{8}' then public.netz_zwilling_pseudo(k.element, p_salz) else k.element end order by k.art, k.element)   -- lot T14
        from public.netz_schutz_klassen k where coalesce(current_setting('josan.nsk_' || md5(k.art || ':' || k.element), true), '') = 'geld'), '[]'::jsonb) end,   -- lot T14 · W2 1206 : la virgule pour kunde_geld (hier : « end)); »)
      'kunde_geld', coalesce((select jsonb_agg(x.k order by x.k) from (   -- W2 1206 : les gestes « kunde » que le moteur garde ≤ 1 sous la clé (netz_kunde_stufe3_geld : classe, mot d'argent, facturation, étape d'un Ablauf « paie »), pour que le jumeau soit aussi strict que lui
        select case when n.nr is null then 'ablauf:' || a.id else 'schritt:' || a.id || '#' || n.nr::text end k   -- W2 1206
          from public.tagesbericht_ablaeufe a   -- W2 1206
         cross join lateral (select null::int nr union all select (s ->> 'nr')::int from jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s where (s ->> 'nr') ~ '^[1-8]$') n   -- W2 1206
         where a.archiviert_am is null and public.netz_motor_schutz(a.id, n.nr, null) = 'kunde' and public.netz_kunde_stufe3_geld(a.id, n.nr, null, 'kunde')   -- W2 1206
        union all   -- W2 1206
        select 'signal:' || case when k.element ~ '[0-9A-Fa-f]{8}' then public.netz_zwilling_pseudo(k.element, p_salz) else k.element end   -- W2 1206
          from public.netz_schutz_klassen k   -- W2 1206
         where k.art = 'signal' and public.netz_motor_schutz(null, null, k.element) = 'kunde' and public.netz_kunde_stufe3_geld(null, null, k.element, 'kunde')) x), '[]'::jsonb)));   -- W2 1206
  end if;   -- lot T14
  if not public.netz_geld_stufe1_an() then
    return '{}'::jsonb;
  end if;
  if left(public.netz_schutz_cache(false), 1) <> 't' then
    return jsonb_build_object('geld_stufe1', jsonb_build_object('an', true, 'geld', '[]'::jsonb));
  end if;
  return jsonb_build_object('geld_stufe1', jsonb_build_object('an', true, 'geld', coalesce((
    select jsonb_agg(k.art || ':' || case when k.art = 'signal' and k.element ~ '[0-9A-Fa-f]{8}' then public.netz_zwilling_pseudo(k.element, p_salz) else k.element end
                     order by k.art, k.element)
      from public.netz_schutz_klassen k
     where coalesce(current_setting('josan.nsk_' || md5(k.art || ':' || k.element), true), '') in ('geld', 'kunde')), '[]'::jsonb)));
end;
$$;
revoke all on function public.netz_geld_stufe1_verlauf(text) from public, anon, authenticated;
grant execute on function public.netz_geld_stufe1_verlauf(text) to service_role;
