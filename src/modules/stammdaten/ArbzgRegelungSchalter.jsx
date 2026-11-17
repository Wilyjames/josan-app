/* eslint-disable react-refresh/only-export-components -- 17.11.2026 : des constantes et fonctions pures sont exportées avec leur écran (pour les bancs et les écrans voisins) ; le rechargement complet de ce fichier en développement est accepté */ // ============================================================
//  HOTFIX 13.11 (ordre du propriétaire) — L'INTERRUPTEUR « ARBEITSZEITREGELUNG ».
//
//  « mets un écran dans l'app où on peut l'activer ou pas : la
//  Arbeitszeitregelung ». La clé est read_from["planung:arbzg_streng"] :
//  « an » = contrôle et avertissements ArbZG ; sinon AUS (rien ne s'affiche,
//  rien ne bloque — src/modules/assistent/arbzgRegelung.js).
//
//  L'état affiché est celui LU (app_config, lecture fraîche) ; l'écriture passe
//  par la RPC `arbzg_regelung_setzen` (migration 20261113432680), qui juge le
//  droit `sonder.arbzg_regelung`, n'écrit QUE cette clé et laisse une ligne au
//  Verlauf. Le bouton n'est montré qu'à qui porte le droit (Geschäftsführung,
//  Master) ; le serveur refuse les autres de toute façon.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../i18n.js";

export const ARBZG_REGELUNG_RPC = "arbzg_regelung_setzen";
export const ARBZG_REGELUNG_TEXT = Object.freeze({
  titel: "Arbeitszeitregelung (ArbZG-Prüfung) — an / aus",
  an: "An: Der Wochenplan prüft das Arbeitszeitgesetz (über 10 Stunden am Tag, unter 11 Stunden Ruhe), warnt und sperrt.",
  aus: "Aus: keine ArbZG-Prüfung, keine ArbZG-Warnung, nichts wird gesperrt.",
  stand: "Jetzt",
  laedt: "Wird gelesen …",
  fehler: "Der Stand konnte nicht gelesen werden.",
  gespeichert: "Gespeichert. Jede Änderung steht im Verlauf.",
});

/** Le stand d'une carte read_from : « an » seulement si la clé vaut « an ». */
export const regelungAusKarte = (karte) => !!(karte && karte["planung:arbzg_streng"] === "an");

async function standardLesen() {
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
 *  @param lesen   `() => Promise<boolean>` (bancs) ; par défaut app_config.
 *  @param setzen  `(an) => Promise<boolean>` (bancs) ; par défaut la RPC.
 *  @param anfang  stand initial (bancs, captures) ; sinon lu.
 */
export default function ArbzgRegelungSchalter({ lesen = standardLesen, setzen = standardSetzen, anfang = null, toast = null }) {
  const [an, setAn] = useState(anfang);
  const [busy, setBusy] = useState(false);
  const [fehler, setFehler] = useState("");
  const [ok, setOk] = useState(false);
  useEffect(() => {
    if (anfang != null) return undefined;
    let lebt = true;
    lesen().then((v) => { if (lebt) setAn(!!v); }).catch(() => { if (lebt) setFehler(tt(ARBZG_REGELUNG_TEXT.fehler)); });
    return () => { lebt = false; };
  }, [anfang, lesen]);
  const schalten = async (neu) => {
    if (busy || an === neu) return;
    setBusy(true); setFehler(""); setOk(false);
    try { const v = await setzen(neu); setAn(!!v); setOk(true); if (toast) toast(tt(ARBZG_REGELUNG_TEXT.gespeichert), "ok"); }
    catch (e) { const m = (e && e.message) || String(e); setFehler(m); if (toast) toast(m, "err"); }
    finally { setBusy(false); }
  };
  const gelesen = an != null;
  return (
    <div data-anker="stammdaten.arbzg_regelung.schalter">
      <div className="rowbtns" role="group" aria-label={tt(ARBZG_REGELUNG_TEXT.titel)}>
        <button type="button" className={an === true ? "btn-prim" : "btn-ghost"} aria-pressed={an === true}
          disabled={!gelesen || busy} title={!gelesen || busy ? tt(busy ? "Wird gespeichert …" : ARBZG_REGELUNG_TEXT.laedt) : ""} onClick={() => schalten(true)} data-testid="arbzg-regelung-an">{tt("An")}</button>
        <button type="button" className={an === false ? "btn-prim" : "btn-ghost"} aria-pressed={an === false}
          disabled={!gelesen || busy} title={!gelesen || busy ? tt(busy ? "Wird gespeichert …" : ARBZG_REGELUNG_TEXT.laedt) : ""} onClick={() => schalten(false)} data-testid="arbzg-regelung-aus">{tt("Aus")}</button>
      </div>
      <p className="hint" data-testid="arbzg-regelung-stand">
        {gelesen
          ? <><b>{tt(ARBZG_REGELUNG_TEXT.stand)}: {an ? tt("An") : tt("Aus")}.</b> {tt(an ? ARBZG_REGELUNG_TEXT.an : ARBZG_REGELUNG_TEXT.aus)}</>
          : (fehler ? null : tt(ARBZG_REGELUNG_TEXT.laedt))}
      </p>
      {ok && <p className="hint" role="status">{tt(ARBZG_REGELUNG_TEXT.gespeichert)}</p>}
      {fehler && <p className="hint" role="alert" style={{ color: "var(--st-gefahr)" }}>{fehler}</p>}
    </div>
  );
}
