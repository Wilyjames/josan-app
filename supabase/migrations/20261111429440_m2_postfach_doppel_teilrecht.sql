-- =============================================================================
-- M2.chef-serveur-2 11.11.2026 — AUDIT-1111 Flotte W-02 (MAJEURE).
-- DER POSTFACH (Teilrecht « dateien ») DARF DEN REFUS EINES DOPPELBELEGS FESTHALTEN
-- UND SEINE FREIGABE VERBRAUCHEN. KEIN SCHALTER (Begründung unten).
-- =============================================================================
-- URSACHE : die Part « dateien » von state:fuelreq (app_state_teilrecht, Zeile
--  20261027050000:538-543 ; rest « gleich ») nennt weder doppelVersuche noch
--  doppelFreigaben. Profile, die state:fuelreq nur über diese Part schreiben (fuhrpark,
--  teamleiter, einsatzleiter, lnb, verwaltung, lohn — Baustellen-Postfach) :
--   · doppelVersuchMerken (kraftstoff/repository.js:3517) → 42501, vom Client mit
--     console.warn verschluckt : keine Glocke, nichts im Leitstand ;
--   · tankbelegDirektAnlegen mit Freigabe (:887-897, freigabeVerbrauchen) → 42501 :
--     eine Freigabe des Leitstands kann nie verbraucht werden — obwohl der Text des
--     Refus « der Kraftstoff-Manager gibt ihn frei » verspricht.
--
-- WAS — zwei Teile werden der Regel « dateien » HINZUGEFÜGT (jsonb_set ; der Rest der
--  Regel bleibt, wie er in der Base steht) :
--   · doppelVersuche  : {liste, nur_neu, kein_weg, neu: status = offen} — nur ANHÄNGEN,
--     ein neuer Versuch im Status « offen » (was doppelVersuchMerken schreibt) ; einen
--     bestehenden ändern oder entfernen : weiter 42501.
--   · doppelFreigaben : {liste, kein_neu, kein_weg, fremd: rest gleich, nur verbrauchtVon
--     / verbrauchtAm frei} — nur VERBRAUCHEN (freigabeVerbrauchen nimmt die Freigabe
--     heraus und hängt sie verbraucht wieder an : gleiche id, zwei Felder mehr). Keine
--     neue Freigabe, keine entfernt, kein anderes Feld. trg_11 (20261027120000) prüft
--     zusätzlich : verbrauchtVon wird nur EINMAL gesetzt (sonst kraftstoff.doppelbeleg_
--     freigeben verlangt), und ein zweiter Beleg geht nur gegen eine Freigabe, deren
--     verbrauchtVon SEINE id ist.
--  Eine RPC wäre nicht enger : das Schreiben läuft heute schon über diese Regel-Sprache
--  (app_state_ma_pruefen), die Teile sind Zeile für Zeile beschrieben.
--  RESTRISIKO (benannt) : ein Postfach-Profil kann eine noch nicht verbrauchte Freigabe
--  mit einer fremden Beleg-id « verbrauchen » (sie ist dann weg, der Kraftstoff-Manager
--  muss neu freigeben) — kein Geld, keine Freigabe ohne Recht.
--
-- KEIN SCHALTER — Begründung : der Geste von heute wird IMMER verweigert (der Client
--  verschluckt den Refus) ; nichts wird entzogen ; geöffnet werden nur die zwei Gesten,
--  die der Client schon macht (Merken, Verbrauchen), nur anhängen / nur zwei Felder.
-- WER GEWINNT (Teilrecht dateien : app_state_bereich_droles « dateien » oder
--  schreiben.dateien) : die Profile des Postfachs. Niemand verliert. Kraftstoff (« frei »)
--  und Mitarbeiter (trg_15) : unberührt.
-- NICHT GEÄNDERT : andere Zeilen von app_state_teilrecht, Funktionen, Policies, Daten.
-- REJOUABLE : ja (nur wenn die Teile fehlen).
-- ROLLBACK : update public.app_state_teilrecht set regel = regel #- '{teile,doppelVersuche}' #- '{teile,doppelFreigaben}'
--   where grundschluessel = 'state:fuelreq' and bereich = 'dateien';
-- Bank : src/__tests__/zero-flotte-1111/w02-postfach-doppel-pglite.test.js
-- =============================================================================

do $teil$
declare
  v_n int;
begin
  if to_regclass('public.app_state_teilrecht') is null then
    raise notice '429440 : app_state_teilrecht fehlt — nichts';
    return;
  end if;
  update public.app_state_teilrecht
     set regel = jsonb_set(jsonb_set(regel,
           '{teile,doppelVersuche}',
           '{"form":"liste","nur_neu":true,"kein_weg":true,"neu":"in:status=offen"}'::jsonb),
           '{teile,doppelFreigaben}',
           '{"form":"liste","kein_neu":true,"kein_weg":true,"fremd":{"form":"objekt","rest":{"form":"gleich"},"teile":{"verbrauchtVon":{"form":"frei"},"verbrauchtAm":{"form":"frei"}}}}'::jsonb),
         notiz = coalesce(notiz, '') || ' 429440 (W-02) : le refus Doppelbeleg (doppelVersuche, ajout « offen ») et la consommation d''une Freigabe (doppelFreigaben, verbrauchtVon/Am).'
   where grundschluessel = 'state:fuelreq' and bereich = 'dateien'
     and regel ->> 'form' = 'objekt' and jsonb_typeof(regel -> 'teile') = 'object'
     and not (regel -> 'teile' ? 'doppelVersuche') and not (regel -> 'teile' ? 'doppelFreigaben');
  get diagnostics v_n = row_count;
  if v_n = 0 then
    raise notice '429440 : Zeile state:fuelreq/dateien fehlt, hat eine fremde Form oder trägt die Teile schon — nichts';
  end if;
end
$teil$;
