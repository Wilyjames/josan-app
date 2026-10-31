-- =============================================================================
-- K1-UMZUG-D5 (vormals U5, 31.10.2026) — JEDE DOMÄNE IHRE ZEILE, Los D5 :
-- app:stammdaten, state:verwaltung, state:personalakte, state:qualis,
-- state:fuhrpark, state:dispoprofiles. DOMÄNENSPEZIFISCHES SQL für die
-- gemeinsame Schreib-Tür je Zeile (KERN von K1-UMZUG-U1, KV-PLAN „Étape 6“).
-- =============================================================================
-- STAND. Die Tür ist die des KERN (K1-UMZUG-U1, KERN-Migration (u1_kern_schreib_zeile),
-- kv_zeilen_setzen) ; keine eigene generische Tür. Diese Migration liefert NUR,
-- was je Domäne zu wissen ist : die Teile (Quelle der Anmeldung
-- 20261031500100) und die Parität je Zeile gegen die Spiegel-Tabellen.
-- Kein Schalter wird gesetzt, keine Daten berührt.
--
-- MANIFEST
--   Schalter    app_config.read_from["schreib_zeile.<d>"] = "ein" (KERN),
--               Standard AUS. <d> = Spiegel-Domäne : stammdaten, verwaltung, personalakte, qualis,
--               fuhrpark, dispoprofile.
--   NEU         d5_schreib_zeile_spec(text)                    IMMUTABLE
--               d5_schreib_zeile_gleich(text, text, text, text) STABLE DEFINER
--   Rechte      unverändert. role_permissions, RLS, Policies bestehender
--               Tabellen : nicht berührt. Die Tür des KERN ist INVOKER und
--               schreibt die KV-Kopie mit der RLS des Aufrufers
--               (app_state_schreibbar : app:stammdaten wie heute, ein
--               Mitarbeiter-Konto bleibt beim Eigen-Weg / Refus).
--   Daten       keine.
--
-- ① d5_schreib_zeile_spec(p_key) : die Teile des Werts in der Form von
--   kv_eintrag_spec / kv4_spiegeln ({teil, pfad, form, struktur?}) plus
--   `tabelle` (wo die Zeile liegt, null = keine Entitätstabelle : CAS je
--   Eintrag nur im KV) und `domaene` (Spiegel-Domäne = Schalter-Suffix).
--   demo:-Schlüssel sind nie ein Ziel. Ein Feld des Werts, das hier fehlt,
--   ist nicht je Zeile ausdrückbar : der Client bleibt beim heutigen Weg.
--   BEWUSST BLOB (Write-Skew, Regeln über mehrere Einträge, Lösung (a)) :
--   fuhrpark.zuordnungen (ein Halter je Fahrzeug, Perioden ohne
--   Überlappung, zweites Fahrzeug nur mit Grund) — jede Geste, die
--   Zuordnungen ändert, schreibt den ganzen Wert mit dem CAS des Schlüssels.
--   Die übrigen Regeln : 20261031500200.
-- ② d5_schreib_zeile_gleich(p_key, p_teil, p_id, p_neu) : PARITÄT JE ZEILE
--   nach dem Schreiben : hat der Spiegel die Entitätstabelle genau so
--   abgelegt ? (Bänke, Runbook ; kv_zeilen_paritaet des KERN prüft kv_zeilen.) true/false ; null = nicht prüfbar (keine Tabelle für den
--   Teil, Spiegel der Teil-Domäne aus, Eintrag ohne Mitarbeiter/Typ, den der
--   Spiegel bewusst nur zählt, Entfernen dort, wo der Spiegel nie entfernt).
--   Die Identität je Tabelle ist die des Spiegels :
--     stammdaten  mitarbeiter        mitarbeiter.source_key = sd_id, Felder wie
--                                    kvs_stammdaten_paritaet (kein daten)
--     verwaltung  urlaubKonto        urlaub_konto (ma_von_source(id), jahr).daten
--                 maDokumente        ma_dokumente.source_key = id (.daten, deleted_at)
--                 dokumentTypen(+PK) dokument_typen.source_key = id (.daten, aktiv)
--     personalakte dokumente         personalakte_kv_dokumente (kv4)
--                 medizinischZugriffe medizinisch_zugriffe.source_key = key|id
--     qualis      ''                 ma_kv_qualis (kv4)
--     fuhrpark    fahrzeuge          fahrzeuge.source_key = id (.daten)
--                 übrige             fuhrpark_kv_eintraege (kv4)
--     dispoprofile ''                dispo_profile.email = id (.daten)
--   Nur wer den Schlüssel lesen darf (app_state_lesbar), bekommt eine Antwort ;
--   sonst null. Kein Inhalt geht hinaus, nur ja/nein.
--
-- ma_dokumente : trg_60_planbar spielt wie geschrieben (Entscheid des
-- Inhabers 27.10, KV-PLAN „Décisions du propriétaire du 27.10“) — die Tür
-- ändert daran nichts, der Spiegel schreibt die Zeile wie heute.
--
-- ROLLBACK :
--   drop function if exists public.d5_schreib_zeile_gleich(text, text, text, text);
--   drop function if exists public.d5_schreib_zeile_spec(text);
-- =============================================================================

create or replace function public.d5_schreib_zeile_spec(p_key text)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select case p_key
    when 'app:stammdaten' then '{"domaene": "stammdaten", "teile": [
        {"teil": "mitarbeiter", "pfad": ["mitarbeiter"], "form": "liste", "struktur": ["id"], "tabelle": "mitarbeiter"},
        {"teil": "austritte", "pfad": ["austritte"], "form": "objekt", "tabelle": "mitarbeiter"},
        {"teil": "baustellenAdr", "pfad": ["baustellenAdr"], "form": "objekt", "tabelle": null},
        {"teil": "rollen", "pfad": ["rollen"], "form": "objekt", "tabelle": null},
        {"teil": "schreibrechte", "pfad": ["schreibrechte"], "form": "objekt", "tabelle": null},
        {"teil": "nachweisSaetze", "pfad": ["nachweisSaetze"], "form": "objekt", "tabelle": null},
        {"teil": "psa", "pfad": ["psa"], "form": "objekt", "tabelle": null},
        {"teil": "kunden", "pfad": ["kunden"], "form": "wert", "tabelle": null},
        {"teil": "funktionen", "pfad": ["funktionen"], "form": "wert", "tabelle": null},
        {"teil": "pausenregel", "pfad": ["pausenregel"], "form": "wert", "tabelle": null},
        {"teil": "imports", "pfad": ["imports"], "form": "wert", "tabelle": null},
        {"teil": "preis", "pfad": ["preis"], "form": "wert", "tabelle": null},
        {"teil": "chefTel", "pfad": ["chefTel"], "form": "wert", "tabelle": null},
        {"teil": "dispoPin", "pfad": ["dispoPin"], "form": "wert", "tabelle": null},
        {"teil": "verbrauch", "pfad": ["verbrauch"], "form": "wert", "tabelle": null},
        {"teil": "fuelBudget", "pfad": ["fuelBudget"], "form": "wert", "tabelle": null},
        {"teil": "urlaubTage", "pfad": ["urlaubTage"], "form": "wert", "tabelle": null},
        {"teil": "istToleranz", "pfad": ["istToleranz"], "form": "wert", "tabelle": null},
        {"teil": "zielStunden", "pfad": ["zielStunden"], "form": "wert", "tabelle": null},
        {"teil": "dokumentRegel", "pfad": ["dokumentRegel"], "form": "wert", "tabelle": null}]}'::jsonb
    when 'state:verwaltung' then '{"domaene": "verwaltung", "teile": [
        {"teil": "urlaubKonto", "pfad": ["urlaubKonto"], "form": "objekt", "struktur": ["jahr"], "tabelle": "urlaub_konto"},
        {"teil": "maDokumente", "pfad": ["maDokumente"], "form": "liste", "struktur": ["mitarbeiterId", "typId"], "tabelle": "ma_dokumente"},
        {"teil": "dokumentTypen", "pfad": ["dokumentTypen"], "form": "liste", "tabelle": "dokument_typen"},
        {"teil": "dokumentTypenPapierkorb", "pfad": ["dokumentTypenPapierkorb"], "form": "liste", "tabelle": "dokument_typen"},
        {"teil": "maFunktionen", "pfad": ["maFunktionen"], "form": "objekt", "tabelle": null},
        {"teil": "schulungen", "pfad": ["schulungen"], "form": "liste", "tabelle": null},
        {"teil": "schulungenPapierkorb", "pfad": ["schulungenPapierkorb"], "form": "liste", "tabelle": null},
        {"teil": "psaArtikel", "pfad": ["psaArtikel"], "form": "liste", "tabelle": null},
        {"teil": "psaArtikelPapierkorb", "pfad": ["psaArtikelPapierkorb"], "form": "liste", "tabelle": null},
        {"teil": "psaBestellungen", "pfad": ["psaBestellungen"], "form": "liste", "tabelle": null},
        {"teil": "psaBestellungenPapierkorb", "pfad": ["psaBestellungenPapierkorb"], "form": "liste", "tabelle": null},
        {"teil": "kostenPositionen", "pfad": ["kostenPositionen"], "form": "liste", "tabelle": null},
        {"teil": "kostenPapierkorb", "pfad": ["kostenPapierkorb"], "form": "liste", "tabelle": null},
        {"teil": "medizinischZugriffe", "pfad": ["medizinischZugriffe"], "form": "liste", "tabelle": null},
        {"teil": "urlaubFreigaben", "pfad": ["urlaubFreigaben"], "form": "objekt", "tabelle": null},
        {"teil": "uebertragVerfallGebucht", "pfad": ["uebertragVerfallGebucht"], "form": "objekt", "tabelle": null},
        {"teil": "urlaubVorlage", "pfad": ["urlaubVorlage"], "form": "wert", "tabelle": null},
        {"teil": "dokumentTypenStandardVersion", "pfad": ["dokumentTypenStandardVersion"], "form": "wert", "tabelle": null},
        {"teil": "dokumentTypenDublettenVersion", "pfad": ["dokumentTypenDublettenVersion"], "form": "wert", "tabelle": null}]}'::jsonb
    when 'state:personalakte' then '{"domaene": "personalakte", "teile": [
        {"teil": "dokumente", "pfad": ["dokumente"], "form": "objekt", "tabelle": "personalakte_kv_dokumente"},
        {"teil": "medizinischZugriffe", "pfad": ["medizinischZugriffe"], "form": "liste", "tabelle": "medizinisch_zugriffe"}]}'::jsonb
    when 'state:qualis' then '{"domaene": "qualis", "teile": [
        {"teil": "", "pfad": [], "form": "liste", "struktur": ["maId"], "tabelle": "ma_kv_qualis"}]}'::jsonb
    when 'state:fuhrpark' then '{"domaene": "fuhrpark", "teile": [
        {"teil": "fahrzeuge", "pfad": ["fahrzeuge"], "form": "liste", "tabelle": "fahrzeuge"},
        {"teil": "einstellungen", "pfad": ["einstellungen"], "form": "wert", "tabelle": "fuhrpark_kv_eintraege"},
        {"teil": "ereignisse", "pfad": ["ereignisse"], "form": "liste", "tabelle": "fuhrpark_kv_eintraege"},
        {"teil": "kfzKosten", "pfad": ["kfzKosten"], "form": "liste", "tabelle": "fuhrpark_kv_eintraege"},
        {"teil": "versicherungen", "pfad": ["versicherungen"], "form": "liste", "tabelle": "fuhrpark_kv_eintraege"},
        {"teil": "fuehrerscheine", "pfad": ["fuehrerscheine"], "form": "objekt", "tabelle": "fuhrpark_kv_eintraege"},
        {"teil": "protokolle", "pfad": ["protokolle"], "form": "liste", "tabelle": "fuhrpark_kv_eintraege"},
        {"teil": "dokumente", "pfad": ["dokumente"], "form": "liste", "tabelle": "fuhrpark_kv_eintraege"},
        {"teil": "fahrzeugAnfragen", "pfad": ["fahrzeugAnfragen"], "form": "liste", "tabelle": "fuhrpark_kv_eintraege"}]}'::jsonb
    when 'state:dispoprofiles' then '{"domaene": "dispoprofile", "teile": [
        {"teil": "", "pfad": [], "form": "objekt", "tabelle": "dispo_profile"}]}'::jsonb
  end
$$;
revoke all on function public.d5_schreib_zeile_spec(text) from public, anon;
grant execute on function public.d5_schreib_zeile_spec(text) to authenticated, service_role;
comment on function public.d5_schreib_zeile_spec(text) is
  'K1-UMZUG-D5 : Teile je Schluessel (Form kv_eintrag_spec + tabelle, domaene) fuer die Schreib-Tuer je Zeile des KERN ; nie demo:.';

create or replace function public.d5_schreib_zeile_gleich(p_key text, p_teil text, p_id text, p_neu text)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_spec jsonb := public.d5_schreib_zeile_spec(p_key);
  s      jsonb;
  v_neu  jsonb := case when p_neu is null then null else p_neu::jsonb end;
  v_weg  boolean;
  v_d    jsonb;
  v_da   boolean;
  v_ma   uuid;
  v_jahr int;
  m      public.mitarbeiter%rowtype;
begin
  if v_spec is null then
    raise exception 'd5_schreib_zeile_gleich : kein Schlüssel von D5 (%)', p_key using errcode = '22023';
  end if;
  select x into s from jsonb_array_elements(v_spec -> 'teile') x where x ->> 'teil' = coalesce(p_teil, '');
  if s is null then
    raise exception 'd5_schreib_zeile_gleich : Teil % unbekannt', p_teil using errcode = '22023';
  end if;
  if not coalesce(public.app_state_lesbar(p_key), false) then return null; end if;
  if (s ->> 'tabelle') is null then return null; end if;
  if not public.kv_spiegel_an(v_spec ->> 'domaene') then return null; end if;
  v_weg := v_neu is null or jsonb_typeof(v_neu) = 'null';
  p_id := coalesce(p_id, '');

  -- kv4-Tabellen (quelle, teil, eintrag_id, daten) : genau die Zeile
  if (s ->> 'tabelle') in ('ma_kv_qualis', 'personalakte_kv_dokumente', 'fuhrpark_kv_eintraege') then
    execute format('select daten from public.%I where quelle = $1 and teil = $2 and eintrag_id = $3', s ->> 'tabelle')
      into v_d using p_key, coalesce(p_teil, ''), p_id;
    return case when v_weg then v_d is null else v_d is not distinct from v_neu end;
  end if;

  if s ->> 'tabelle' = 'dispo_profile' then
    select t.daten into v_d from public.dispo_profile t where t.email = p_id;
    return case when v_weg then v_d is null else v_d is not distinct from v_neu end;
  end if;

  if s ->> 'tabelle' = 'fahrzeuge' then
    select t.daten, true into v_d, v_da from public.fahrzeuge t where t.source_key = p_id;
    -- entfernt : der Spiegel löscht nur Zeilen, die er selbst trägt (daten not null)
    return case when v_weg then v_d is null else v_d is not distinct from v_neu end;
  end if;

  if s ->> 'tabelle' = 'medizinisch_zugriffe' then
    select t.daten into v_d from public.medizinisch_zugriffe t where t.source_key = 'state:personalakte|' || p_id;
    return case when v_weg then v_d is null else v_d is not distinct from v_neu end;
  end if;

  if s ->> 'tabelle' = 'urlaub_konto' then
    if v_weg then return null; end if;                       -- der Spiegel entfernt kein Konto
    v_ma := public.ma_von_source(p_id);
    if v_ma is null or jsonb_typeof(v_neu) <> 'object' then return null; end if;   -- ohne_mitarbeiter : nur gezählt
    v_jahr := coalesce(nullif(v_neu ->> 'jahr', '')::int, extract(year from current_date)::int);
    select u.daten into v_d from public.urlaub_konto u where u.mitarbeiter_id = v_ma and u.jahr = v_jahr;
    return v_d is not distinct from v_neu;
  end if;

  if s ->> 'tabelle' in ('ma_dokumente', 'dokument_typen') then
    if not public.kv_spiegel_an('verwaltung_dokumente') then return null; end if;   -- zweiter Schalter des Spiegels
    if s ->> 'tabelle' = 'dokument_typen' then
      if v_weg then return null; end if;                     -- Wechsel Liste/Papierkorb : zwei Einträge, eine Zeile
      select t.daten, t.aktiv into v_d, v_da from public.dokument_typen t where t.source_key = p_id;
      return v_d is not distinct from v_neu and v_da is not distinct from (p_teil = 'dokumentTypen');
    end if;
    if v_weg then
      return not exists (select 1 from public.ma_dokumente d where d.source_key = p_id and d.deleted_at is null);
    end if;
    if jsonb_typeof(v_neu) <> 'object' or public.ma_von_source(v_neu ->> 'mitarbeiterId') is null
       or not exists (select 1 from public.dokument_typen t where t.source_key = v_neu ->> 'typId') then
      return null;                                           -- ohne_mitarbeiter / ohne_typ : nur gezählt
    end if;
    select d.daten into v_d from public.ma_dokumente d where d.source_key = p_id;
    return v_d is not distinct from v_neu;
  end if;

  if s ->> 'tabelle' = 'mitarbeiter' then
    if p_teil <> 'mitarbeiter' or v_weg then return null; end if;   -- Austritte / Wegfall : der Spiegel löscht keine Zeile
    if jsonb_typeof(v_neu) <> 'object' or btrim(coalesce(public.sd_text(v_neu, 'name'), '')) = '' then return null; end if;
    select * into m from public.mitarbeiter t where t.source_key = p_id;
    if not found then return false; end if;
    return m.deleted_at is null and
      row(btrim(public.sd_text(v_neu, 'name')), public.sd_text(v_neu, 'tel'), public.sd_text(v_neu, 'email'),
          public.sd_text(v_neu, 'start'), public.sd_datum(v_neu, 'eintritt'), public.sd_datum(v_neu, 'austritt'),
          public.sd_text(v_neu, 'personalnr'), public.sd_zahl(v_neu, 'urlaubTage'),
          coalesce(public.sd_bool(v_neu, 'aktiv'), m.aktiv), coalesce(public.sd_liste(v_neu, 'funktionen'), m.funktionen))
      is not distinct from
      row(btrim(m.name), m.tel, m.email, m.start_adresse, m.eintritt, m.austritt, m.personalnr, m.urlaub_tage,
          m.aktiv, m.funktionen);
  end if;
  return null;
end;
$$;
revoke all on function public.d5_schreib_zeile_gleich(text, text, text, text) from public, anon;
grant execute on function public.d5_schreib_zeile_gleich(text, text, text, text) to authenticated, service_role;
comment on function public.d5_schreib_zeile_gleich(text, text, text, text) is
  'K1-UMZUG-D5 : Paritaet je Zeile nach der Schreib-Tuer (Spiegel-Identitaet je Tabelle) ; true/false, null = nicht pruefbar ; nur fuer Leser des Schluessels.';
