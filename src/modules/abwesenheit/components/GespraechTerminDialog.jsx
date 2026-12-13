// ============================================================
//  M9 (30.11.2026) · C24 — LA BOÎTE DU DÉCIDEUR : « Gesprächstermin festlegen ».
//  Ouverte par gespraechTerminMaVersuch (gespraechTermin.js), sous antraege:gespraech_termin_ma_1130 seulement,
//  juste après l'accord RÉUSSI d'un Gespräch de Mitarbeiter. Trois champs : Beginn (datetime-local, lu en heure de
//  BERLIN par gespraechLokalNachIso — jamais l'heure du poste), Ende (facultatif, même jour) et Ort (facultatif,
//  60 au plus, la borne du serveur). « Ohne Termin » ou Échap : null → la tâche C43 de L5-v2, comme hier.
//  Le Thema de la demande n'est ni lu ni montré ici (il peut être personnel) : la boîte nomme la personne, c'est tout.
//  Ouverte hors de l'arbre de l'app (gespraechTerminFrage.js : une racine à elle, le temps d'une réponse) : App.jsx n'est pas touché.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { clean } from "../../../lib/format.js";
import { gespraechMaEingabe } from "../gespraechTermin.js"; import DatumZeitFeld from "../../../components/DatumZeitFeld.jsx"; import ZeitFeld from "../../../components/ZeitFeld.jsx";   // N2 13.12 : plus de datetime-local natif (gabarit du navigateur, pas en allemand)

const GESPRAECH_ORT_MAX = 60;   // la borne du serveur (gespraech_termin_ma_anlegen)

export default function GespraechTerminDialog({ name = "", onFertig }) {
  const [lokal, setLokal] = useState("");
  const [bis, setBis] = useState("");
  const [ort, setOrt] = useState("");
  const [fehler, setFehler] = useState("");
  const ersterRef = useRef(null);
  const fertigRef = useRef(onFertig); useEffect(() => { fertigRef.current = onFertig; });
  useEffect(() => {
    const onKey = (e) => { if (e.key !== "Escape" || e.defaultPrevented) return; e.preventDefault(); fertigRef.current && fertigRef.current(null); };
    window.addEventListener("keydown", onKey, true);
    if (ersterRef.current) ersterRef.current.focus();
    return () => window.removeEventListener("keydown", onKey, true);
  }, []);
  const festlegen = () => {
    const args = gespraechMaEingabe({ lokal, bis, ort });
    if (!args) return setFehler(tt("Bitte Datum und Uhrzeit wählen."));
    if (clean(bis) && !args.p_ende) return setFehler(tt("Das Ende liegt nicht nach dem Beginn."));
    onFertig && onFertig({ lokal, bis, ort });
  };
  return (
    <div className="modal-bg frage-bg" role="dialog" aria-modal="true" aria-labelledby="gespraech-termin-titel" data-anker="gespraech-termin-dialog"
      onClick={(e) => e.target === e.currentTarget && onFertig && onFertig(null)}>
      <div className="modal frage-box">
        <div className="modal-h">
          <span className="antrag-ic" aria-hidden="true">📅</span>
          <b id="gespraech-termin-titel">{tt("Gesprächstermin festlegen")}{clean(name) ? " — " + clean(name) : ""}</b>
          <button type="button" className="m-x" aria-label={tt("Schließen")} onClick={() => onFertig && onFertig(null)}>{tt("×")}</button>
        </div>
        <div className="frage-b">
          <p className="frage-t">{tt("Das Gespräch ist genehmigt. Mit Termin sieht der Mitarbeiter ihn unter „Anträge“ und bekommt eine Benachrichtigung. Ohne Termin entsteht eine Aufgabe „Gespräch vereinbaren“.")}</p>
          <label className="lbl" htmlFor="gespraech-termin-beginn">{tt("Datum und Uhrzeit")}</label>
          <DatumZeitFeld id="gespraech-termin-beginn" ref={ersterRef} className="frage-voll" value={lokal}
            onChange={(e) => { setLokal(e.target.value); setFehler(""); }} data-anker="gespraech-termin-beginn" />
          <label className="lbl" htmlFor="gespraech-termin-ende">{tt("Ende (optional)")}</label>
          <ZeitFeld id="gespraech-termin-ende" className="inp frage-voll" value={bis}
            onChange={(e) => { setBis(e.target.value); setFehler(""); }} data-anker="gespraech-termin-ende" />
          <label className="lbl" htmlFor="gespraech-termin-ort">{tt("Ort (optional)")}</label>
          <input id="gespraech-termin-ort" className="inp frage-voll" maxLength={GESPRAECH_ORT_MAX} value={ort}
            onChange={(e) => setOrt(e.target.value)} placeholder={tt("z. B. Büro")} data-anker="gespraech-termin-ort" />
          {fehler && <div className="hint" role="alert" data-anker="gespraech-termin-fehler">{fehler}</div>}
        </div>
        <div className="m-actions">
          <button type="button" className="btn-ghost" style={{ color: "var(--tinte)" }} onClick={() => onFertig && onFertig(null)}>{tt("Ohne Termin")}</button>
          <button type="button" className="btn-prim" onClick={festlegen} data-anker="gespraech-termin-ok">{tt("Termin festlegen")}</button>
        </div>
      </div>
    </div>
  );
}
