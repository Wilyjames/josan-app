-- =============================================================================
-- INVERSE de 20261204100010_netz_reglage_schutz_2.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que read_from["zwilling:rejeu_reglage_1203"] = "an" : il rouvre le défaut F1 (un Träger « Kunde » /
-- « extra » / Rechnung bezahlen se déplacerait) — clé AUS d'abord.
-- Rend netz_reglage_schutz, netz_reglage_anwenden et netz_reglage_zurueck avec les corps de 20261203100000 À L'OCTET (copie
-- exacte ci-dessous) et les mêmes droits. Aucune table, aucune donnée. 0 DELETE.
-- =============================================================================
do $inv$
begin
  if coalesce((select c.value ->> 'zwilling:rejeu_reglage_1203' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Inverse 20261204100010 refusé : zwilling:rejeu_reglage_1203 est an' using errcode = '55000';
  end if;
end
$inv$;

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
begin
  begin
    v1 := public.netz_motor_schutz(p_ablauf, p_nr, null);
    if to_regprocedure('public.netz_schutz_klasse_von(text,integer,text)') is not null
       and coalesce((select c.value ->> 'netz:schutz_erweitert_1202' = 'an' from public.app_config c where c.key = 'read_from'), false) then
      v2 := public.netz_schutz_klasse_von(p_ablauf, p_nr, null);
    end if;
  exception when others then
    return 'unbekannt';
  end;
  if 'paie' in (v1, v2) then return 'paie'; end if;
  if 'geld' in (v1, v2) then return 'geld'; end if;
  if 'neu' in (v1, v2) then return 'neu'; end if;
  return null;
end;
$$;
revoke all on function public.netz_reglage_schutz(text, int) from public, anon, authenticated;
grant execute on function public.netz_reglage_schutz(text, int) to service_role;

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
  if v.feld = 'traeger' and public.netz_reglage_schutz(v.ablauf_id, v.nr) in ('paie', 'geld', 'unbekannt') then
    raise exception 'Schutz: dieser Schritt wird nicht verschoben — ein Mensch entscheidet' using errcode = '22023';
  end if;
  v_nach := public.netz_reglage_schreiben(v_a, v.nr, v_ziel);
  if v.feld = 'traeger' then
    v_schutz := public.netz_reglage_schutz(v.ablauf_id, v.nr);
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
