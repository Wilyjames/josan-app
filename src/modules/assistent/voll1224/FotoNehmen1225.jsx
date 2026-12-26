// ZWILLING-SMART-4, 25.12.2026 — EIN FOTO FÜR EINEN AUFTRAG VON WILY. Der Browser öffnet Kamera und Galerie nur auf einen Fingertipp : nach « Ja, ausführen » fragt dieses kleine Fenster nach dem Bild, zeigt es, und gibt es zurück.
// Es speichert nichts. Dieselbe Form wie die Rückfrage des Hauses (Bestaetigen.jsx). Clé `josan:zwilling_eins_1223` (foto1225.js ist der einzige Aufrufer).
import { useEffect, useMemo, useRef, useState } from "react"; import { createRoot } from "react-dom/client"; import { tt } from "../../../i18n.js";

const gross = { minHeight: 44 };
function Bild({ datei }) {
  const url = useMemo(() => URL.createObjectURL(datei), [datei]); useEffect(() => () => URL.revokeObjectURL(url), [url]);
  return /^image\//u.test(datei.type) ? <img src={url} alt={datei.name} style={{ maxWidth: "100%", maxHeight: 220, objectFit: "contain", borderRadius: 10 }} /> : <div className="hint">{datei.name}</div>;
}
export default function FotoNehmen({ titel, text, okLabel, accept = "image/*", mehrere = false, onFertig }) {
  const [dateien, setDateien] = useState([]), feld = useRef(null), knopf = useRef(null), ende = useRef(onFertig);
  useEffect(() => { ende.current = onFertig; }); useEffect(() => { if (knopf.current) knopf.current.focus({ preventScroll: true }); const taste = (e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); ende.current(null); } }; window.addEventListener("keydown", taste, true); return () => window.removeEventListener("keydown", taste, true); }, []);
  return (
    <div className="modal-bg frage-bg" role="dialog" aria-modal="true" aria-label={titel} data-anker="wily.foto">
      <div className="modal frage-box">
        <div className="modal-h"><b>{titel}</b><button className="m-x" aria-label={tt("Schließen")} onClick={() => onFertig(null)}>×</button></div>
        <div className="frage-b" style={{ marginInline: 0, paddingInline: "clamp(16px, 5vw, 24px)" }}>{/* Z1 26.12 : blattFuss1224.js zieht den Text sonst an den Rand */}
          <p className="frage-t">{text}</p>
          {dateien.map((d, i) => <div key={i} style={{ marginTop: 10, textAlign: "center" }}><Bild datei={d} /></div>)}
          <input ref={feld} type="file" accept={accept} multiple={mehrere} hidden data-anker="wily.foto-datei" onChange={(e) => { const l = [...(e.target.files || [])]; e.target.value = ""; if (l.length) setDateien((a) => (mehrere ? [...a, ...l] : l.slice(0, 1))); }} />
        </div>
        <div className="m-actions" style={{ flexWrap: "wrap", gap: 10, paddingBottom: "calc(16px + env(safe-area-inset-bottom))" }}>
          <button className="btn-ghost" style={{ ...gross, color: "var(--tinte)" }} onClick={() => onFertig(null)}>{tt("Abbrechen")}</button>
          <button ref={knopf} className={dateien.length ? "btn-ghost" : "btn-prim"} style={{ ...gross, ...(dateien.length ? { color: "var(--tinte)" } : {}) }} data-anker="wily.foto-waehlen" onClick={() => feld.current && feld.current.click()}>{dateien.length ? (mehrere ? tt("Noch ein Foto") : tt("Anderes Foto")) : tt("Foto aufnehmen oder wählen")}</button>
          {dateien.length > 0 && <button className="btn-prim" style={gross} data-anker="wily.foto-nehmen" onClick={() => onFertig(dateien)}>{okLabel}</button>}
        </div>
      </div>
    </div>);
}
/** Das Fenster, und das Versprechen auf die Dateien. `null` : abgebrochen. Liegt die Unterhaltung in einem <dialog>, geht es dort hinein, sonst läge es dahinter. */
export function fotoNehmen(props) {
  return new Promise((fertig) => {
    const ort = document.createElement("div"), offen = [...document.querySelectorAll("dialog[open]")].pop(); (offen || document.body).appendChild(ort); const w = createRoot(ort); let zu = false;
    w.render(<FotoNehmen {...props} onFertig={(l) => { if (zu) return; zu = true; setTimeout(() => { try { w.unmount(); } catch { /* schon weg */ } ort.remove(); }, 0); fertig(l && l.length ? l : null); }} />);
  });
}
