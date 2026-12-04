-- =============================================================================
-- 20261204100010 · ZWILLING — EIN GESCHÜTZTER SCHRITT WIRD NICHT VERSCHOBEN, WELCHE KLASSE AUCH IMMER (M10, 04.12 ;
-- revue M3 de 20261203100000 : F1, F3 ; clé zwilling:rejeu_reglage_1203, inchangée).
-- BROUILLON M10 — POSÉ PAR M3 SEULEMENT (staging puis prod), après sa revue, APRÈS 20261203100000. Plage 20261204100000–100090
-- confirmée par M3 (100000 = lot S). Prérequis : 20261203100000 (netz_reglage), 20261202000480 (netz_schutz_wortliste,
-- netz_schutz_klasse_von), 20261202000520 (netz_motor_schutz en vigueur, netz_echt_alles_norm, netz_motor_werte),
-- 20261202000530 (netz_echt_alles_lohnwort en vigueur). 20261203100000 n'est PAS réécrite.
--
-- F1 (revue M3) — LE DÉFAUT : netz_reglage_schutz ne refusait que paie / geld / neu. Or netz_motor_schutz (20261202000520) rend
--   une AUTRE classe avant : « extra » avant le test de paie quand netz:echt_alles est AUS (schutz_extra du réglage, et sous
--   netz:schutz_erweitert les lots jahresabschluss / steuer_finanzamt / ust_bwa / rechnung_verfolgung / ausschreibung_angebot) ;
--   « kunde » avant « geld » (catalogue d'hier ET liste de 000480 : « Rechnung bezahlen », « Mahnung … Zahlung ») ; plan,
--   person, signatur, irreversibel aussi. v_schutz devenait null : le Träger d'une étape Lohn / Geld se déplaçait selon la config.
-- LE CORRECTIF (les deux, l'un garde l'autre) :
--   ① netz_reglage_schutz rend TOUTE classe non nulle (seul un « frei » explicite, ou rien, laisse passer) — paie, puis geld, puis
--     les autres, puis « neu » en dernier (une classe ne se cache plus derrière l'empreinte neuve d'un pas déplacé) ;
--   ② il juge AUSSI, directement, les mots du pas (Ablauf id + nom, fonction id + nom, titre) : netz_echt_alles_lohnwort (paie,
--     la liste de la décision) puis netz_schutz_wortliste (la liste complète de 000480 : paie > plan > person > signatur > kunde >
--     geld > irreversibel), et schutz_extra / les lots, SANS les clés ni l'ordre du moteur. Pourquoi les deux : le moteur dépend
--     de 3 clés et de son ordre ; sous la décision il rend « neu » avant tout pour un pas déplacé ou un Ablauf renommé — le
--     contrôle APRÈS l'écriture et le retour (zurueck) ne verraient alors plus « Kunde » ni « Geld ». Les mots, eux, voient.
--   ③ netz_reglage_anwenden : AVANT l'écriture, toute classe → 22023 (la ligne d'hier, `is not null`, suffit désormais) ; APRÈS
--     l'écriture, toute classe sauf « neu » (l'empreinte neuve du pas déplacé) → 22023, l'exception annule l'écriture.
--   ④ netz_reglage_zurueck : avant et après, toute classe sauf « neu » (comme hier pour « neu ») → 22023, rien d'écrit.
--   La Frist n'est pas concernée (gardé d'hier) : elle ne déplace rien, ne monte aucun niveau, la Leitung la décide avec un motif.
-- F3 (revue M3) : un nr énorme (99999999999) rendait 22003 au cast int ; borné 1–8 (la table : check nr between 1 and 8) AVANT le
--   cast → 22023.
-- CORPS : ceux de 20261203100000, plus les SEULES lignes marquées « -- F1 » / « -- F3 » (banc : prosrc sans ces lignes = hier).
-- Mêmes droits (revoke / grant réémis à l'identique), search_path '', SECURITY DEFINER. Clé AUS : 55000 EN PREMIER
-- (netz_reglage_leitung, inchangée), rien n'est écrit. Aucune table, aucune donnée, aucun niveau touché. 0 DELETE.
-- PAIE : aucune table de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel n'est lue (seuls des mots sur des libellés).
-- Inverse : supabase/rollback/20261204100010_netz_reglage_schutz_2_inverse.sql (JAMAIS JOUÉ D'OFFICE ; corps de 100000 à l'octet).
-- Fiche : docs/schalter/zwilling-rejeu-reglage-1203.md (§ F1 / F2 / F3) · Banc : src/modules/tagesbericht/__tests__/netz-reglage-schutz-1204-pglite.test.js
-- =============================================================================

-- ①b le juge (corps de 20261203100000 + les lignes « -- F1 ») -----------------------------------------
create or replace function public.netz_reglage_schutz(p_ablauf text, p_nr int)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v1 text;
  v2 text;
  v3 text;   -- F1 (revue M3, 04.12) : le test DIRECT des mots (paie, puis la liste complète de 000480) et de schutz_extra — sans l'ordre du moteur ni ses clés (hier : —)
  v_t text;   -- F1 : le texte du pas — Ablauf (id, nom), fonction (id, nom), titre (hier : —)
begin
  begin
    v1 := public.netz_motor_schutz(p_ablauf, p_nr, null);
    if to_regprocedure('public.netz_schutz_klasse_von(text,integer,text)') is not null
       and coalesce((select c.value ->> 'netz:schutz_erweitert_1202' = 'an' from public.app_config c where c.key = 'read_from'), false) then
      v2 := public.netz_schutz_klasse_von(p_ablauf, p_nr, null);
    end if;
    -- F1 : netz_motor_schutz rend une AUTRE classe avant paie / geld (« extra » avant la paie quand netz:echt_alles est AUS ;
    -- F1   « kunde » avant « geld » : « Rechnung bezahlen », « Mahnung … Zahlung ») et « neu » avant tout sous la décision :
    -- F1   les mots de la paie et de l'argent sont donc jugés ICI, directement, sur le pas lui-même (hier : —)
    select coalesce(a.id, '') || ' ' || coalesce(a.name, '') || ' ' || coalesce(s ->> 'funktion_id', '') || ' '   -- F1
           || coalesce(f.name, '') || ' ' || coalesce(s ->> 'titel', '')   -- F1
      into v_t   -- F1
      from public.tagesbericht_ablaeufe a   -- F1
      left join lateral jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s   -- F1
             on (s ->> 'nr') = p_nr::text   -- F1
      left join public.tagesbericht_funktionen f on f.id = s ->> 'funktion_id'   -- F1
     where a.id = p_ablauf   -- F1
     limit 1;   -- F1
    v3 := case when public.netz_echt_alles_lohnwort(v_t) then 'paie' else public.netz_schutz_wortliste(public.netz_echt_alles_norm(v_t)) end;   -- F1
    if v3 is null and (p_ablauf in ('jahresabschluss', 'steuer_finanzamt', 'ust_bwa', 'rechnung_verfolgung', 'ausschreibung_angebot')   -- F1
       or exists (select 1 from jsonb_array_elements_text(case when jsonb_typeof(public.netz_motor_werte() -> 'schutz_extra') = 'array'   -- F1
                                                               then public.netz_motor_werte() -> 'schutz_extra' else '[]'::jsonb end) x   -- F1
                   where x in (p_ablauf, p_ablauf || '#' || p_nr::text))) then   -- F1
      v3 := 'extra';   -- F1
    end if;   -- F1
  exception when others then
    return 'unbekannt';
  end;
  if 'paie' in (v1, v2) then return 'paie'; end if;
  if v3 = 'paie' then return 'paie'; end if;   -- F1
  if 'geld' in (v1, v2) then return 'geld'; end if;
  if v3 = 'geld' then return 'geld'; end if;   -- F1
  -- F1 : TOUTE autre classe (kunde, extra, plan, person, signatur, irreversibel / unumkehrbar, ou une classe future) est un
  -- F1   garde-fou ; rendue AVANT « neu » (un pas déplacé est « neu » par son empreinte : la classe ne s'y cache pas). Seul un
  -- F1   « frei » explicite, ou rien, laisse passer (hier : ces classes rendaient null — le Träger se déplaçait)
  if v1 is not null and v1 not in ('neu', 'frei') then return v1; end if;   -- F1
  if v2 is not null and v2 not in ('neu', 'frei') then return v2; end if;   -- F1
  if v3 is not null then return v3; end if;   -- F1
  if 'neu' in (v1, v2) then return 'neu'; end if;
  return null;
end;
$$;
revoke all on function public.netz_reglage_schutz(text, int) from public, anon, authenticated;
grant execute on function public.netz_reglage_schutz(text, int) to service_role;

-- ② Übernehmen (corps de 20261203100000 + les lignes « -- F1 » / « -- F3 ») ------------------------------
create or replace function public.netz_reglage_anwenden(p_entwurf jsonb, p_grund text, p_ablauf_version int, p_ergebnis jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_reglage_leitung();   -- 55000 (clé AUS) puis 42501
  v_grund text := public.netz_reglage_grund(p_grund);
  v_art text;
  v_ablauf text;
  v_nr int;
  v_quelle text;
  v_a public.tagesbericht_ablaeufe;
  v_alt jsonb;
  v_ziel jsonb;
  v_frist int;
  v_f text;
  v_nach int;
  v_version int;
  v_schutz text;
  k text;
begin
  if p_entwurf is null or jsonb_typeof(p_entwurf) <> 'object' then
    raise exception 'Entwurf ungültig' using errcode = '22023';
  end if;
  for k in select jsonb_object_keys(p_entwurf) loop
    if k not in ('art', 'ablauf_id', 'nr', 'wert', 'quelle') then
      raise exception 'Entwurf ungültig: unbekanntes Feld „%“', k using errcode = '22023';
    end if;
  end loop;
  v_art := p_entwurf ->> 'art';
  if v_art is null or v_art not in ('frist', 'traeger') then
    raise exception 'Entwurf ungültig: nur Frist oder Träger — Stufen und Eskalation über die Steuerung des Netzes' using errcode = '22023';
  end if;
  v_quelle := coalesce(p_entwurf ->> 'quelle', 'hand');
  if v_quelle not in ('lernen', 'entlastung', 'hand') then
    raise exception 'Entwurf ungültig: Quelle' using errcode = '22023';
  end if;
  -- PAS D'APPLICATION SANS SIMULATION : le résumé du rejeu, du même changement
  if p_ergebnis is null or jsonb_typeof(p_ergebnis) <> 'object' or length(p_ergebnis::text) > 4000
     or p_ergebnis ->> 'art' is distinct from v_art
     or coalesce(p_ergebnis ->> 'stichtag', '') !~ '^\d{4}-\d{2}-\d{2}$' or coalesce(p_ergebnis ->> 'von', '') !~ '^\d{4}-\d{2}-\d{2}$' then
    raise exception 'Ohne aktuelle Simulation keine Übernahme' using errcode = '55000';
  end if;
  v_ablauf := p_entwurf ->> 'ablauf_id';
  if jsonb_typeof(p_entwurf -> 'nr') is distinct from 'number' or (p_entwurf ->> 'nr')::numeric <> trunc((p_entwurf ->> 'nr')::numeric) then
    raise exception 'Entwurf ungültig: Schritt' using errcode = '22023';
  end if;
  if (p_entwurf ->> 'nr')::numeric not between 1 and 8 then   -- F3 (revue M3, 04.12) : borné AVANT le cast en int — 99999999999 rendait 22003 (hier : —)
    raise exception 'Entwurf ungültig: Schritt (1–8)' using errcode = '22023';   -- F3
  end if;   -- F3
  v_nr := (p_entwurf ->> 'nr')::numeric::int;
  select * into v_a from public.tagesbericht_ablaeufe a where a.id = v_ablauf and a.archiviert_am is null for update;
  if not found then
    raise exception 'Entwurf ungültig: Ablauf unbekannt oder archiviert' using errcode = '22023';
  end if;
  if p_ablauf_version is distinct from v_a.version then
    raise exception 'Der Ablauf wurde inzwischen geändert — bitte erneut simulieren' using errcode = 'PT409';
  end if;
  v_alt := public.netz_reglage_schritt(v_a.schritte, v_nr);
  if v_alt is null then
    raise exception 'Entwurf ungültig: Schritt unbekannt' using errcode = '22023';
  end if;
  if v_art = 'frist' then
    if jsonb_typeof(p_entwurf -> 'wert') is distinct from 'number' or (p_entwurf ->> 'wert')::numeric <> trunc((p_entwurf ->> 'wert')::numeric)
       or (p_entwurf ->> 'wert')::numeric not between 0 and 30 then
      raise exception 'Entwurf ungültig: Frist in Werktagen (0–30)' using errcode = '22023';
    end if;
    v_frist := (p_entwurf ->> 'wert')::numeric::int;
    if v_frist = (v_alt ->> 'frist_werktage')::int then
      raise exception 'Keine Änderung: das ist schon die geltende Frist' using errcode = '22023';
    end if;
    v_ziel := jsonb_set(v_alt, '{frist_werktage}', to_jsonb(v_frist));
  else
    v_f := p_entwurf ->> 'wert';
    if jsonb_typeof(p_entwurf -> 'wert') is distinct from 'string'
       or not exists (select 1 from public.tagesbericht_funktionen f where f.id = v_f and f.archiviert_am is null) then
      raise exception 'Entwurf ungültig: Funktion unbekannt oder archiviert' using errcode = '22023';
    end if;
    if v_f = v_alt ->> 'funktion_id' then
      raise exception 'Keine Änderung: das ist schon der geltende Träger' using errcode = '22023';
    end if;
    -- R1 (revue M3, 04.12) : une étape Lohn / Geld ne se déplace pas (règle dure) ; non classée ou juge en échec : refusé
    v_schutz := public.netz_reglage_schutz(v_ablauf, v_nr);
    if v_schutz is not null then
      raise exception 'Schutz (%): dieser Schritt wird nicht verschoben — ein Mensch entscheidet', v_schutz using errcode = '22023';
    end if;
    v_ziel := (v_alt - 'aufgabe_id') || jsonb_build_object('funktion_id', v_f);   -- l'ancre suivait l'ancienne fonction
  end if;
  v_nach := public.netz_reglage_schreiben(v_a, v_nr, v_ziel);
  -- R1 : et pas VERS la paie / l'argent (le texte de l'étape porte la fonction) ; l'exception annule l'écriture du modèle
  if v_art = 'traeger' then
    v_schutz := public.netz_reglage_schutz(v_ablauf, v_nr);
    if v_schutz is not null and v_schutz <> 'neu' then   -- F1 (revue M3, 04.12) : le pas devenu protégé, quelle que soit la classe ; « neu » = l'empreinte neuve du pas déplacé (hier : paie, geld, unbekannt)
      raise exception 'Schutz (%): dieser Schritt wird nicht verschoben — ein Mensch entscheidet', v_schutz using errcode = '22023';   -- F1
    end if;   -- F1
    if v_schutz in ('paie', 'geld', 'unbekannt') then
      raise exception 'Schutz (%): dieser Schritt wird nicht verschoben — ein Mensch entscheidet', v_schutz using errcode = '22023';
    end if;
  end if;
  perform pg_advisory_xact_lock(hashtext('netz_reglage_versionen'));
  select coalesce(max(version), 0) + 1 into v_version from public.netz_reglage_versionen;
  insert into public.netz_reglage_versionen (version, art, feld, ablauf_id, nr, alt, neu, ablauf_version_vorher, ablauf_version_nachher,
                                             quelle, ergebnis, grund, geaendert_von)
  values (v_version, 'anwenden', v_art, v_ablauf, v_nr, v_alt, v_ziel, v_a.version, v_nach, v_quelle, p_ergebnis, v_grund, v_wer);
  return jsonb_build_object('version', v_version, 'ablauf_id', v_ablauf, 'ablauf_version', v_nach);
end;
$$;
revoke all on function public.netz_reglage_anwenden(jsonb, text, int, jsonb) from public, anon;
grant execute on function public.netz_reglage_anwenden(jsonb, text, int, jsonb) to authenticated, service_role;

-- ③ Zurücksetzen (corps de 20261203100000 + les lignes « -- F1 ») ------------------------------------
create or replace function public.netz_reglage_zurueck(p_version int, p_grund text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_reglage_leitung();
  v_grund text := public.netz_reglage_grund(p_grund);
  v public.netz_reglage_versionen;
  v_a public.tagesbericht_ablaeufe;
  v_jetzt jsonb;
  v_ziel jsonb;
  v_nach int;
  v_version int;
  v_schutz text;
begin
  select * into v from public.netz_reglage_versionen x where x.version = p_version;
  if not found then
    raise exception 'Version unbekannt' using errcode = '22023';
  end if;
  select * into v_a from public.tagesbericht_ablaeufe a where a.id = v.ablauf_id and a.archiviert_am is null for update;
  if not found then
    raise exception 'Ablauf unbekannt oder archiviert' using errcode = '22023';
  end if;
  v_jetzt := public.netz_reglage_schritt(v_a.schritte, v.nr);
  if v_jetzt is null or v_jetzt is distinct from v.neu then
    raise exception 'Der Schritt wurde inzwischen geändert — bitte neu laden' using errcode = 'PT409';
  end if;
  v_ziel := v.alt;
  -- R1 (revue M3, 04.12) : revenir sur un Träger déplace aussi l'étape — une étape Lohn / Geld (aujourd'hui, ou par son retour)
  -- ne bouge pas ; juge en échec : refusé. (« neu » permis ici : le retour rend l'empreinte d'hier.)
  v_schutz := case when v.feld = 'traeger' then public.netz_reglage_schutz(v.ablauf_id, v.nr) end;   -- F1 (revue M3, 04.12) : toute classe, pas seulement paie / geld / unbekannt (hier : —)
  if v_schutz is not null and v_schutz <> 'neu' then   -- F1 : « neu » permis comme hier (le pas déplacé n'a plus l'empreinte classée ; le retour la rend)
    raise exception 'Schutz (%): dieser Schritt wird nicht verschoben — ein Mensch entscheidet', v_schutz using errcode = '22023';   -- F1
  end if;   -- F1
  if v.feld = 'traeger' and public.netz_reglage_schutz(v.ablauf_id, v.nr) in ('paie', 'geld', 'unbekannt') then
    raise exception 'Schutz: dieser Schritt wird nicht verschoben — ein Mensch entscheidet' using errcode = '22023';
  end if;
  v_nach := public.netz_reglage_schreiben(v_a, v.nr, v_ziel);
  if v.feld = 'traeger' then
    v_schutz := public.netz_reglage_schutz(v.ablauf_id, v.nr);
    if v_schutz is not null and v_schutz <> 'neu' then   -- F1 : le pas rendu, protégé quelle que soit la classe (hier : paie, geld, unbekannt)
      raise exception 'Schutz (%): dieser Schritt wird nicht verschoben — ein Mensch entscheidet', v_schutz using errcode = '22023';   -- F1
    end if;   -- F1
    if v_schutz in ('paie', 'geld', 'unbekannt') then
      raise exception 'Schutz (%): dieser Schritt wird nicht verschoben — ein Mensch entscheidet', v_schutz using errcode = '22023';
    end if;
  end if;
  perform pg_advisory_xact_lock(hashtext('netz_reglage_versionen'));
  select coalesce(max(version), 0) + 1 into v_version from public.netz_reglage_versionen;
  insert into public.netz_reglage_versionen (version, art, feld, ablauf_id, nr, alt, neu, ablauf_version_vorher, ablauf_version_nachher,
                                             zurueck_auf, quelle, ergebnis, grund, geaendert_von)
  values (v_version, 'zurueck', v.feld, v.ablauf_id, v.nr, v_jetzt, v_ziel, v_a.version, v_nach, v.version, 'hand', null, v_grund, v_wer);
  return jsonb_build_object('version', v_version, 'ablauf_id', v.ablauf_id, 'ablauf_version', v_nach);
end;
$$;
revoke all on function public.netz_reglage_zurueck(int, text) from public, anon;
grant execute on function public.netz_reglage_zurueck(int, text) to authenticated, service_role;
