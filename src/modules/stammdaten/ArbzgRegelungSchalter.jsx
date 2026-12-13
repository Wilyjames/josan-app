// ============================================================
//  HOTFIX 13.11 (ordre du propriétaire) — L'INTERRUPTEUR « ARBEITSZEITREGELUNG ».
//
//  « mets un écran dans l'app où on peut l'activer ou pas : la
//  Arbeitszeitregelung ». La clé est read_from["planung:arbzg_streng"] :
//  « an » = contrôle et avertissements ArbZG ; sinon AUS (rien ne s'affiche,
//  rien ne bloque — src/modules/assistent/arbzgRegelung.js).
//
//  Montage : l'état affiché vient de la carte read_from DÉJÀ chargée au démarrage
//  (backendFlag.readFromKarte), sans requête (hf-rouge-stamm 20.11, « GF ≤ 3 »). Clic : relecture
//  FRAÎCHE d'app_config AVANT d'écrire ; état frais ≠ état affiché → on l'affiche, on N'ÉCRIT PAS.
//  Écriture : RPC `arbzg_regelung_setzen` (migration 20261113432680) — droit `sonder.arbzg_regelung`,
//  cette clé seule, une ligne au Verlauf. Bouton : Geschäftsführung, Master ; le serveur refuse les autres.
// ============================================================
import React, { useEffect, useState } from "react";
import { tt } from "../../i18n.js"; import { karteLesen, umschalten } from "./arbzgRegelungQuellen.js"; import { schalterGesperrt, GESPERRT_TEXT } from "../../lib/gesperrteSchalter.js"; import { fehlerKlartext } from "../../lib/fehlerKlartext.js";   // Z1 audit-fix 13.12 : « An » verrouillé par la propriétaire ; erreurs en clair   // hf-rouge-stamm 20.11 : carte du démarrage au montage, relecture fraîche au clic

export const ARBZG_REGELUNG_RPC = "arbzg_regelung_setzen";
export const ARBZG_REGELUNG_TEXT = Object.freeze({
  titel: "Arbeitszeitregelung (ArbZG-Prüfung) — an / aus",
  an: "An: Der Wochenplan prüft das Arbeitszeitgesetz (über 10 Stunden am Tag, unter 11 Stunden Ruhe), warnt und sperrt.",
  aus: "Aus: keine ArbZG-Prüfung, keine ArbZG-Warnung, nichts wird gesperrt.",
  stand: "Jetzt",
  laedt: "Wird gelesen …",
  fehler: "Der Stand konnte nicht gelesen werden.",
  gespeichert: "Gespeichert. Jede Änderung steht im Verlauf.", geaendert: "Der Stand wurde inzwischen geändert. Nichts gespeichert — bitte erneut wählen.",
});

/** Le stand d'une carte read_from : « an » seulement si la clé vaut « an ». */
export const regelungAusKarte = (karte) => !!(karte && karte["planung:arbzg_streng"] === "an");

async function standardLesen() {   // la lecture FRAÎCHE : seulement au clic (umschalten), jamais au montage
  const { leseReadFrom } = await import("../../data/backendFlag.js");
  return regelungAusKarte(await leseReadFrom());
}
async function standardSetzen(an) {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc(ARBZG_REGELUNG_RPC, { p_an: !!an });
  if (error) throw new Error(error.message || String(error));
  return !!(data && data.nachher === "an");
}

/**
 *  @param karte   `() => Promise<boolean>` (bancs) ; par défaut la carte du démarrage, sans requête.
 *  @param lesen   `() => Promise<boolean>` (bancs) ; par défaut app_config, lu frais AU CLIC ;
 *  @param setzen  `(an) => Promise<boolean>` (bancs) ; par défaut la RPC. @param anfang  stand initial (bancs, captures).
 */
export default function ArbzgRegelungSchalter({ karte = karteLesen, lesen = standardLesen, setzen = standardSetzen, anfang = null, toast = null }) {
  const [an, setAn] = useState(anfang);
  const [busy, setBusy] = useState(false);
  const [fehler, setFehler] = useState("");
  const [ok, setOk] = useState(false); const [geaendert, setGeaendert] = useState(false);
  useEffect(() => {
    if (anfang != null) return undefined;
    let lebt = true;
    karte().then((v) => { if (lebt) setAn(!!v); }).catch(() => { if (lebt) setFehler(tt(ARBZG_REGELUNG_TEXT.fehler)); });
    return () => { lebt = false; };
  }, [anfang, karte]);
  const anGesperrt = schalterGesperrt("planung:arbzg_streng");
  const schalten = async (neu) => {
    if (busy || an === neu) return;
    if (neu && anGesperrt) { setFehler(tt(GESPERRT_TEXT)); return; }   // Z1 audit-fix 13.12 : allumer est refusé (le serveur refuse aussi, migration 20261213110000)
    setBusy(true); setFehler(""); setOk(false); setGeaendert(false);
    try { const r = await umschalten({ angezeigt: an, neu, lesen, setzen }); setAn(r.an); if (r.geaendert) setGeaendert(true); else { setOk(true); if (toast) toast(tt(ARBZG_REGELUNG_TEXT.gespeichert), "ok"); } }   // carte périmée : relue AVANT d'écrire ; changée ailleurs → affichée, rien d'écrit, nouveau clic
    catch (e) { const m = fehlerKlartext(e); setFehler(m); if (toast) toast(m, "err"); }
    finally { setBusy(false); }
  };
  const gelesen = an != null;
  return (
    <div data-anker="stammdaten.arbzg_regelung.schalter">
      <div className="rowbtns" role="group" aria-label={tt(ARBZG_REGELUNG_TEXT.titel)}>
        <button type="button" className={an === true ? "btn-prim" : "btn-ghost"} aria-pressed={an === true}
          disabled={!gelesen || busy || anGesperrt} title={anGesperrt ? tt(GESPERRT_TEXT) : (!gelesen || busy ? tt(busy ? "Wird gespeichert …" : ARBZG_REGELUNG_TEXT.laedt) : "")} onClick={() => schalten(true)} data-testid="arbzg-regelung-an" data-gesperrt={anGesperrt ? "ja" : undefined}>{tt("An")}</button>
        <button type="button" className={an === false ? "btn-prim" : "btn-ghost"} aria-pressed={an === false}
          disabled={!gelesen || busy} title={!gelesen || busy ? tt(busy ? "Wird gespeichert …" : ARBZG_REGELUNG_TEXT.laedt) : ""} onClick={() => schalten(false)} data-testid="arbzg-regelung-aus">{tt("Aus")}</button>
      </div>
      <p className="hint" data-testid="arbzg-regelung-stand">
        {gelesen
          ? <><b>{tt(ARBZG_REGELUNG_TEXT.stand)}: {an ? tt("An") : tt("Aus")}.</b> {tt(an ? ARBZG_REGELUNG_TEXT.an : ARBZG_REGELUNG_TEXT.aus)}</>
          : (fehler ? null : tt(ARBZG_REGELUNG_TEXT.laedt))}
      </p>
      {anGesperrt && <p className="hint" data-testid="arbzg-regelung-gesperrt">{tt(GESPERRT_TEXT)}.</p>}
      {ok && <p className="hint" role="status">{tt(ARBZG_REGELUNG_TEXT.gespeichert)}</p>}
      {geaendert && <p className="hint" role="status" data-testid="arbzg-regelung-geaendert">{tt(ARBZG_REGELUNG_TEXT.geaendert)}</p>}
      {fehler && <p className="hint" role="alert" style={{ color: "var(--st-gefahr)" }}>{fehler}</p>}
    </div>
  );
}
