-- =============================================================================
-- M2.chef-serveur-2 11.11.2026 — AUDIT-1111 Flotte W-04 (MAJEURE).
-- DER MITARBEITER SCHREIBT DIE GELDFELDER SEINES TANKBELEGS NICHT MEHR SELBST —
-- hinter dem Schalter read_from["kraftstoff.beleg_geldfelder_fest"] = 'ein' (AUS).
-- =============================================================================
-- URSACHE : die Regel des Mitarbeiters auf state:fuelreq.belege (20261027035900,
--  eigen_regel « rest frei », status ∈ [eingereicht]) lässt jedes Feld seines
--  eigenen Belegs frei. Der Wächter 20261107152700 (trg_17_lohndroits_kraftstoff_konto)
--  urteilt nur über die bewegungen. Der MA setzt verbuchtDifferenz −20 → −40 und
--  betragAusgezahlt 50 → 70 ; die Prüfung (kraftstoff/repository.js:1817-1820 :
--  delta = neu − b.verbuchtDifferenz) bucht dann +20 € auf sein Konto : die Schuld
--  ist weg (Bank audit-flotte-1111 W-04).
--
-- WAS DER CLIENT SCHREIBT (gemessen, kraftstoff/repository.js) :
--  · belegEinreichen (MA, :727-743) : ein NEUER Beleg (oder die Kachel « fehlt »,
--    die ganz ersetzt wird) trägt betragGesendet = tx.betrag,
--    betragAusgezahlt = rund2(anfrage.betragFreigegeben) sonst tx.betrag,
--    verbuchtDifferenz = min(belegBetrag − betragAusgezahlt, 0) — oder 0, wenn die
--    Vorschuss-Sache schon entschieden ist (differenzGesperrt) — und in DERSELBEN
--    Schreibung die bewegung tankbeleg_differenz in genau dieser Höhe (refId = Beleg).
--  · belegErgaenzen (MA, :1440-1481, Nachreichen) : verbuchtDifferenz = neuDiff
--    (≥ der alte Wert ; 0-Delta oder Gutschrift « korrektur », die 152700 nachrechnet),
--    betragGesendet/betragAusgezahlt UNVERÄNDERT.
--  · NUR der Kraftstoff-Manager (oder Lohn/Revision) setzt : betragGesendet und
--    betragAusgezahlt (annehmen :1314, freigabeKorrigieren :1759), verbuchtDifferenz und
--    status/geprueftVon/geprueftAm (belegPruefen :1826-1830, pruefungWiederOeffnen
--    :2145), erinnerungsStufe/letzteErinnerungAm/erinnerungRufId(s) (erinnern :2411),
--    geloescht/deletedAt/geloeschtVon/loeschGrund (:978), wiederhergestelltAm/-Von,
--    revisionen (:1040, :2145), dateiPapierkorb/dateiGeloescht (ln-Postfach).
--
-- WAS — unter EIN, NUR in einer Mitarbeiter-Sitzung (app_state_ma_sitzung : kein
--  Recht in role_permissions ; Kraftstoff-Manager, Lohn, Revision, service_role
--  und Migrationen sind nie betroffen) :
--  ① ein BESTEHENDER Beleg (Status ≠ fehlt), den die Schreibung ändert :
--     – die Felder des Kraftstoff-Managers (Liste oben, ausser verbuchtDifferenz)
--       bleiben gleich (Wert und Vorhandensein) ;
--     – nur ein Beleg « eingereicht » ändert sich (ein geprüfter wird nicht
--       wieder aufgemacht — pruefungWiederOeffnen ist ein Geste der Verwaltung) ;
--     – verbuchtDifferenz bleibt, ODER wird der Nachreichen-Wert : der alte
--       verbucht-Wert oder min(belegBetrag_neu − Basis, 0) (Basis = betragAusgezahlt,
--       sonst betragGesendet, wie belegBasis), und nie kleiner als der alte
--       (eine kleinere Zahl wäre eine Gutschrift bei der Prüfung).
--  ② ein NEUER Beleg oder die Kachel « fehlt », die ihr Ticket bekommt (Einreichen) :
--     – betragGesendet = tx.betrag, betragAusgezahlt = Basis (wie oben, vom Server
--       aus Transaktion und Anfrage der BESTEHENDEN Zeile gelesen, auf 0,005) ;
--     – verbuchtDifferenz vorhanden und = min(belegBetrag − Basis, 0) oder 0 ;
--     – die NEUEN bewegungen dieser Schreibung mit refId = Beleg ergeben zusammen
--       genau verbuchtDifferenz (sonst : −5 € gebucht, −20 € « verbucht » → die
--       Prüfung schenkt 15 €) ;
--     – die Felder des Kraftstoff-Managers ausser den drei Geldfeldern und
--       differenzGesperrt : fehlen oder wie in der Kachel « fehlt ».
--  Verletzt : 42501, Meldung unten. Nichts geschrieben.
--
-- WIE : neue Prüfung kraftstoff_beleg_geldfelder_pruefen(alt, neu), GEPFROPFT in den
--  GELTENDEN Körper von lohndroits_kraftstoff_konto_garde() (20261107152700, einzige
--  Fassung ; pg_get_functiondef + replace, Motiv genau 1 Mal, sonst Abbruch ; Marke
--  « 429400 beleg_geldfelder_fest » schon da → übersprungen ; Funktion fehlt → notice).
--  Der Aufruf steht NACH der Ausnahme Kraftstoff/Lohn und nach dem Lesen von alt/neu,
--  VOR dem Satz « nur bewegungen ». KEIN neuer Auslöser (trg_17 bleibt, Zahl gleich).
--
-- WER VERLIERT unter EIN (rollenrechte-produktion.json) : nur Konten OHNE jedes Recht
--  (Mitarbeiter) — sie verlieren das Umschreiben der Geldfelder und der Felder des
--  Kraftstoff-Managers auf ihren eigenen Belegen. Einreichen, Nachreichen (Dateien,
--  Betrag), Doppelbeleg-Freigabe verbrauchen : unverändert. administrator,
--  geschaeftsfuehrung, kraftstoff, einsatzleiter (schreiben.kraftstoff), lohn,
--  teamleiter (schreiben.lohn_abzuege) : unberührt.
-- AUS (fehlt / jeder andere Wert) : die Prüfung kehrt in der ersten Zeile zurück —
--  Wort für Wort wie heute.
-- RECHTE : beide Funktionen SECURITY DEFINER, search_path fest ; die Prüfung nur für
--  den Auslöser (revoke public, anon, authenticated) ; die Garde behält Attribute und
--  Grants (create or replace aus pg_get_functiondef).
-- NICHT GEÄNDERT : app_state_ma_schreibregel, Policies, Tabellen, Daten.
-- REJOUABLE : ja. Fiche : docs/schalter/kraftstoff-beleg-geldfelder-fest.md
-- ROLLBACK : sofort : update public.app_config set value = value - 'kraftstoff.beleg_geldfelder_fest' where key = 'read_from';
--   ganz : 20261107152700 (Funktion) neu einspielen, dann
--   drop function if exists public.kraftstoff_beleg_geldfelder_pruefen(jsonb, jsonb);
--   drop function if exists public.kraftstoff_beleg_geldfelder_fest_an();
-- Bank : src/__tests__/zero-flotte-1111/w04-beleg-geldfelder-pglite.test.js
-- =============================================================================

create or replace function public.kraftstoff_beleg_geldfelder_fest_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'kraftstoff.beleg_geldfelder_fest' from public.app_config c where c.key = 'read_from'), '') = 'ein'
$$;
revoke all on function public.kraftstoff_beleg_geldfelder_fest_an() from public, anon;
grant execute on function public.kraftstoff_beleg_geldfelder_fest_an() to authenticated, service_role;

create or replace function public.kraftstoff_beleg_geldfelder_pruefen(p_alt jsonb, p_neu jsonb)
returns void
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  c_msg constant text := 'Keine Berechtigung — Geldfelder eines Tankbelegs (gesendet, ausgezahlt, verbucht) und die Felder der Prüfung setzt nur die Kraftstoff-Verwaltung';
  -- die Felder des Kraftstoff-Managers (kraftstoff/repository.js, siehe Kopf)
  c_km constant text[] := array['betragGesendet', 'betragAusgezahlt', 'geprueftVon', 'geprueftAm',
    'differenzGesperrt', 'erinnerungsStufe', 'letzteErinnerungAm', 'erinnerungRufId', 'erinnerungRufIds',
    'revisionen', 'geloescht', 'deletedAt', 'geloeschtVon', 'loeschGrund', 'wiederhergestelltAm',
    'wiederhergestelltVon', 'dateiPapierkorb', 'dateiGeloescht'];
  nb jsonb; ob jsonb; t jsonb; a jsonb; f text;
  v_basis numeric; v_ges numeric; v_soll numeric; v_verb numeric; v_alt_verb numeric; v_bw numeric;
begin
  if not public.kraftstoff_beleg_geldfelder_fest_an() then return; end if;
  if not public.app_state_ma_sitzung() then return; end if;
  if p_neu is null or jsonb_typeof(p_neu -> 'belege') is distinct from 'array' then return; end if;
  for nb in select x from jsonb_array_elements(p_neu -> 'belege') x where jsonb_typeof(x) = 'object' loop
    ob := null;
    if jsonb_typeof(p_alt -> 'belege') = 'array' then
      select y into ob from jsonb_array_elements(p_alt -> 'belege') y
       where jsonb_typeof(y) = 'object' and y ->> 'id' = nb ->> 'id' limit 1;
    end if;
    if ob is not null and ob = nb then continue; end if;

    if ob is not null and coalesce(ob ->> 'status', '') <> 'fehlt' then
      -- ① ein bestehender Beleg
      if coalesce(ob ->> 'status', '') <> 'eingereicht' then
        raise exception '%', c_msg using errcode = '42501', detail = coalesce(nb ->> 'id', '') || ' : status ' || coalesce(ob ->> 'status', '');
      end if;
      foreach f in array c_km loop
        if (nb -> f) is distinct from (ob -> f) then
          raise exception '%', c_msg using errcode = '42501', detail = coalesce(nb ->> 'id', '') || ' : ' || f;
        end if;
      end loop;
      if (nb -> 'verbuchtDifferenz') is distinct from (ob -> 'verbuchtDifferenz') then
        v_basis := coalesce(public.tankbeleg_doppel_zahl(ob -> 'betragAusgezahlt'), public.tankbeleg_doppel_zahl(ob -> 'betragGesendet'), 0);
        v_alt_verb := coalesce(public.tankbeleg_doppel_zahl(ob -> 'verbuchtDifferenz'),
                               least(round(coalesce(public.tankbeleg_doppel_zahl(ob -> 'belegBetrag'), 0) - v_basis, 2), 0));
        v_soll := least(round(coalesce(public.tankbeleg_doppel_zahl(nb -> 'belegBetrag'), 0) - v_basis, 2), 0);
        v_verb := public.tankbeleg_doppel_zahl(nb -> 'verbuchtDifferenz');
        if v_verb is null or v_verb < v_alt_verb - 0.005
           or (abs(v_verb - v_soll) > 0.005 and abs(v_verb - v_alt_verb) > 0.005) then
          raise exception '%', c_msg using errcode = '42501', detail = coalesce(nb ->> 'id', '') || ' : verbuchtDifferenz';
        end if;
      end if;
      continue;
    end if;

    -- ② Einreichen : ein neuer Beleg, oder die Kachel « fehlt »
    t := null; a := null;
    if jsonb_typeof(p_alt -> 'transaktionen') = 'array' then
      select y into t from jsonb_array_elements(p_alt -> 'transaktionen') y
       where jsonb_typeof(y) = 'object' and y ->> 'id' = nb ->> 'transaktionId' limit 1;
    end if;
    if t is null then
      raise exception '%', c_msg using errcode = '42501', detail = coalesce(nb ->> 'id', '') || ' : Transaktion';
    end if;
    if jsonb_typeof(p_alt -> 'anfragen') = 'array' then
      select y into a from jsonb_array_elements(p_alt -> 'anfragen') y
       where jsonb_typeof(y) = 'object' and y ->> 'id' = t ->> 'anfrageId' limit 1;
    end if;
    v_ges := public.tankbeleg_doppel_zahl(t -> 'betrag');
    v_basis := coalesce(round(public.tankbeleg_doppel_zahl(a -> 'betragFreigegeben'), 2), v_ges);
    if (public.tankbeleg_doppel_zahl(nb -> 'betragGesendet') is null) <> (v_ges is null)
       or abs(coalesce(public.tankbeleg_doppel_zahl(nb -> 'betragGesendet'), 0) - coalesce(v_ges, 0)) > 0.005 then
      raise exception '%', c_msg using errcode = '42501', detail = coalesce(nb ->> 'id', '') || ' : betragGesendet';
    end if;
    if (public.tankbeleg_doppel_zahl(nb -> 'betragAusgezahlt') is null) <> (v_basis is null)
       or abs(coalesce(public.tankbeleg_doppel_zahl(nb -> 'betragAusgezahlt'), 0) - coalesce(v_basis, 0)) > 0.005 then
      raise exception '%', c_msg using errcode = '42501', detail = coalesce(nb ->> 'id', '') || ' : betragAusgezahlt';
    end if;
    v_soll := least(round(coalesce(public.tankbeleg_doppel_zahl(nb -> 'belegBetrag'), 0) - coalesce(v_basis, 0), 2), 0);
    v_verb := public.tankbeleg_doppel_zahl(nb -> 'verbuchtDifferenz');
    if v_verb is null or (abs(v_verb - v_soll) > 0.005 and abs(v_verb) > 0.005) then
      raise exception '%', c_msg using errcode = '42501', detail = coalesce(nb ->> 'id', '') || ' : verbuchtDifferenz';
    end if;
    select coalesce(sum(coalesce(public.tankbeleg_doppel_zahl(z -> 'betrag'), 0)), 0) into v_bw
      from jsonb_array_elements(case when jsonb_typeof(p_neu -> 'bewegungen') = 'array' then p_neu -> 'bewegungen' else '[]'::jsonb end) z
     where jsonb_typeof(z) = 'object' and z ->> 'refId' = nb ->> 'id'
       and not (jsonb_typeof(p_alt -> 'bewegungen') = 'array' and exists (
             select 1 from jsonb_array_elements(p_alt -> 'bewegungen') w
              where jsonb_typeof(w) = 'object' and w ->> 'id' = z ->> 'id'));
    if abs(v_bw - v_verb) > 0.005 then
      raise exception '%', c_msg using errcode = '42501', detail = coalesce(nb ->> 'id', '') || ' : bewegungen ≠ verbuchtDifferenz';
    end if;
    foreach f in array c_km loop
      if f in ('betragGesendet', 'betragAusgezahlt', 'differenzGesperrt') then continue; end if;
      if (nb -> f) is not null and (ob is null or (nb -> f) is distinct from (ob -> f)) then
        raise exception '%', c_msg using errcode = '42501', detail = coalesce(nb ->> 'id', '') || ' : ' || f;
      end if;
    end loop;
  end loop;
end;
$$;
revoke all on function public.kraftstoff_beleg_geldfelder_pruefen(jsonb, jsonb) from public, anon, authenticated;

comment on function public.kraftstoff_beleg_geldfelder_pruefen(jsonb, jsonb) is
  'AUDIT-1111 W-04 (429400) : unter read_from["kraftstoff.beleg_geldfelder_fest"]=ein ändert eine Mitarbeiter-Sitzung weder die Geldfelder (betragGesendet, betragAusgezahlt, verbuchtDifferenz außer dem Nachreichen-Wert) noch die Felder der Prüfung eines bestehenden Belegs ; ein neuer Beleg trägt die vom Server nachgerechneten Werte. Aufgerufen aus lohndroits_kraftstoff_konto_garde (trg_17).';

do $greffe$
declare
  v_marke constant text := '/* 429400 beleg_geldfelder_fest */';
  v_fn    constant text := 'public.lohndroits_kraftstoff_konto_garde()';
  v_motiv constant text := 'if jsonb_typeof(v_neu -> ''bewegungen'') <> ''array'' then return new; end if;';
  v_def text;
  v_n   int;
begin
  if to_regprocedure(v_fn) is null then
    raise notice '429400 : % fehlt — nicht gepfropft', v_fn;
    return;
  end if;
  v_def := pg_get_functiondef(v_fn::regprocedure);
  if strpos(v_def, v_marke) > 0 then
    return;   -- schon gepfropft
  end if;
  v_n := (length(v_def) - length(replace(v_def, v_motiv, ''))) / length(v_motiv);
  if v_n <> 1 then
    raise exception '429400 : Motiv « % » in % gefunden : % Mal (erwartet 1) — Körper geändert, Pfropfen neu prüfen', v_motiv, v_fn, v_n;
  end if;
  execute replace(v_def, v_motiv,
    'perform public.kraftstoff_beleg_geldfelder_pruefen(v_alt, v_neu); ' || v_marke || E'\n  ' || v_motiv);
end
$greffe$;
