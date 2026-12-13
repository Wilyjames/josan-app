// ============================================================
//  M9 (30.11.2026) · C24-2 — LA BOÎTE DU DÉCIDEUR, deux usages neufs, sous antraege:gespraech_termin_2_1201 seulement.
//   · modus « wahl » : un Gespräch SANS maId (une demande ancienne). Le décideur CHOISIT le compte du Mitarbeiter
//     parmi les comptes actifs (gespraech_termin_ma_konten) ; la liste n'a AUCUNE présélection — jamais le nom de
//     la demande comparé aux noms des comptes (deux homonymes, F-L2-2). Sans choix : « Ohne Termin » → la tâche C43.
//   · modus « verschieben » : le Termin existant, pré-rempli en heure de Berlin ; « Abbrechen » ne change rien.
//  Mêmes champs et mêmes règles que GespraechTerminDialog (datetime-local lu à Berlin, fin le même jour, lieu ≤ 60) ;
//  mêmes classes de boîte, aucun style commun touché. Le Thema n'est ni lu ni montré.
//  Ouverte hors de l'arbre de l'app (gespraechTerminFrage.js, gespraechTermin2Fragen) : App.jsx n'est pas touché.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { clean } from "../../../lib/format.js";
import { gespraechMaEingabe } from "../gespraechTermin.js"; import DatumZeitFeld from "../../../components/DatumZeitFeld.jsx"; import ZeitFeld from "../../../components/ZeitFeld.jsx";   // N2 13.12 : plus de datetime-local natif (gabarit du navigateur, pas en allemand)
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";   // Wortlaut 459 : jamais de <select> natif (M13, 03.12 : le choix du compte était revenu natif)

const GESPRAECH_ORT_MAX = 60;   // la borne du serveur

export default function GespraechTermin2Dialog({ modus = "wahl", name = "", konten = [], vorher = null, onFertig }) {
  const v = vorher || {};
  const wahl = modus === "wahl";
  const [lokal, setLokal] = useState(clean(v.lokal));
  const [bis, setBis] = useState(clean(v.bis));
  const [ort, setOrt] = useState(clean(v.ort));
  const [ma, setMa] = useState("");
  const [fehler, setFehler] = useState("");
  const ersterRef = useRef(null);
  const fertigRef = useRef(onFertig); useEffect(() => { fertigRef.current = onFertig; });
  useEffect(() => {
    const onKey = (e) => { if (e.key !== "Escape" || e.defaultPrevented) return; e.preventDefault(); fertigRef.current && fertigRef.current(null); };
    window.addEventListener("keydown", onKey, true);
    if (ersterRef.current) ersterRef.current.focus();
    return () => window.removeEventListener("keydown", onKey, true);
  }, []);
  const liste = Array.isArray(konten) ? konten : [];
  const festlegen = () => {
    if (wahl && !liste.some((k) => k && k.id === ma)) return setFehler(tt("Bitte ein Mitarbeiterkonto wählen."));
    const args = gespraechMaEingabe({ lokal, bis, ort });
    if (!args) return setFehler(tt("Bitte Datum und Uhrzeit wählen."));
    if (clean(bis) && !args.p_ende) return setFehler(tt("Das Ende liegt nicht nach dem Beginn."));
    onFertig && onFertig(wahl ? { lokal, bis, ort, ma } : { lokal, bis, ort });
  };
  const titel = wahl ? tt("Gesprächstermin festlegen") : tt("Gesprächstermin verschieben");
  return (
    <div className="modal-bg frage-bg" role="dialog" aria-modal="true" aria-labelledby="gespraech-termin2-titel" data-anker={wahl ? "gespraech-termin-wahl-dialog" : "gespraech-termin-verschieben-dialog"}
      onClick={(e) => e.target === e.currentTarget && onFertig && onFertig(null)}>
      <div className="modal frage-box">
        <div className="modal-h">
          <span className="antrag-ic" aria-hidden="true">📅</span>
          <b id="gespraech-termin2-titel">{titel}{clean(name) ? " — " + clean(name) : ""}</b>
          <button type="button" className="m-x" aria-label={tt("Schließen")} onClick={() => onFertig && onFertig(null)}>{tt("×")}</button>
        </div>
        <div className="frage-b">
          <p className="frage-t">{wahl
            ? tt("Dieser Antrag ist keinem Mitarbeiterkonto zugeordnet. Wähle das Konto selbst aus — es wird nichts automatisch zugeordnet. Ohne Auswahl entsteht eine Aufgabe „Gespräch vereinbaren“.")
            : tt("Der Mitarbeiter bekommt eine Benachrichtigung mit der neuen Zeit und bestätigt den Termin erneut.")}</p>
          {wahl && <>
            <label className="lbl" htmlFor="gespraech-termin-ma">{tt("Mitarbeiterkonto")}</label>
            <JosanWahl id="gespraech-termin-ma" ref={ersterRef} className="inp frage-voll" value={ma}
              onChange={(e) => { setMa(e.target.value); setFehler(""); }} data-anker="gespraech-termin-ma">
              <option value="">{tt("— Konto wählen —")}</option>
              {liste.map((k) => <option key={k.id} value={k.id}>{clean(k.name) || "—"}{clean(k.ma_id) ? " · " + clean(k.ma_id) : ""}</option>)}
            </JosanWahl>
          </>}
          <label className="lbl" htmlFor="gespraech-termin2-beginn">{tt("Datum und Uhrzeit")}</label>
          <DatumZeitFeld id="gespraech-termin2-beginn" ref={wahl ? null : ersterRef} className="frage-voll" value={lokal}
            onChange={(e) => { setLokal(e.target.value); setFehler(""); }} data-anker="gespraech-termin2-beginn" />
          <label className="lbl" htmlFor="gespraech-termin2-ende">{tt("Ende (optional)")}</label>
          <ZeitFeld id="gespraech-termin2-ende" className="inp frage-voll" value={bis}
            onChange={(e) => { setBis(e.target.value); setFehler(""); }} data-anker="gespraech-termin2-ende" />
          <label className="lbl" htmlFor="gespraech-termin2-ort">{tt("Ort (optional)")}</label>
          <input id="gespraech-termin2-ort" className="inp frage-voll" maxLength={GESPRAECH_ORT_MAX} value={ort}
            onChange={(e) => setOrt(e.target.value)} placeholder={tt("z. B. Büro")} data-anker="gespraech-termin2-ort" />
          {fehler && <div className="hint" role="alert" data-anker="gespraech-termin2-fehler">{fehler}</div>}
        </div>
        <div className="m-actions">
          <button type="button" className="btn-ghost" style={{ color: "var(--tinte)" }} onClick={() => onFertig && onFertig(null)}>{wahl ? tt("Ohne Termin") : tt("Abbrechen")}</button>
          <button type="button" className="btn-prim" onClick={festlegen} data-anker="gespraech-termin2-ok">{wahl ? tt("Termin festlegen") : tt("Verschieben")}</button>
        </div>
      </div>
    </div>
  );
}
