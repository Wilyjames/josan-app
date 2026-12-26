// Z1 · 26.12.2026 — Bestellt → Geliefert → Rechnung, unter jeder Bestellung (PSA & Kleidung). Ein Papier öffnet sich im Fenster des Hauses, ein fehlendes wird hier aufgenommen oder gewählt.
import { useRef, useState } from "react"; import { tt } from "../../../i18n.js"; import { frage } from "../../../lib/frage.js"; import { bestellKette, PAPIER_NAME } from "../bestellKette1226.js"; import "./bestellKette1226.css";
export default function BestellKette({ b, darf = false, onOeffnen, onDazu, onWeg, onBestellt, name = "" }) {
  const feld = useRef(null), [art, setArt] = useState(""), [laeuft, setLaeuft] = useState("");
  const waehlen = (a) => { setArt(a); if (feld.current) feld.current.click(); };
  const kommt = async (e) => { const f = e.target.files && e.target.files[0]; e.target.value = ""; if (!f || !art) return; setLaeuft(art); try { await onDazu(b, art, f); } finally { setLaeuft(""); } };
  const weg = async (p) => { const a = await frage({ titel: tt("Papier entfernen: Grund ist Pflicht"), text: [tt(PAPIER_NAME[p.art]), name].filter(Boolean).join(" · "), gefahr: true, eingabe: { label: tt("Grund (Pflicht)"), pflicht: true, mehrzeilig: true }, okLabel: tt("Entfernen") }); if (a && a.ok && String(a.text || "").trim()) await onWeg(b, p, String(a.text).trim()); };
  return (
    <ol className="bkette" data-anker="psa.bestellkette" aria-label={tt("Stand der Bestellung")}>
      {bestellKette(b).map((s) => (
        <li key={s.id} className={"bkette-s" + (s.da ? " da" : "")} data-schritt={s.id} data-da={s.da ? "1" : "0"}>
          <span className="bkette-p" aria-hidden="true">{s.da ? "✓" : ""}</span>
          <span className="bkette-t"><b>{tt(s.name)}</b>{s.text && <small>{tt(s.text)}</small>}</span>
          {s.papiere.map((p) => (
            <span key={p.dateiId} className="bkette-d no-print">
              <button type="button" className="btn-ghost sm" onClick={() => onOeffnen(p)} data-anker={"psa.papier-" + p.art}>📎 {tt(PAPIER_NAME[p.art])}</button>
              {darf && <button type="button" className="linkbtn" aria-label={`${tt(PAPIER_NAME[p.art])} ${tt("Entfernen")}`} onClick={() => weg(p)}>✕</button>}
            </span>))}
          {darf && s.id === "bestellt" && !s.da && <button type="button" className="btn-ghost sm no-print" disabled={!!laeuft} onClick={async () => { setLaeuft("stand"); try { await onBestellt(b); } finally { setLaeuft(""); } }} data-anker="psa.bestellt">{tt("Ist bestellt")}</button>}
          {darf && s.art && !s.papiere.length && <button type="button" className="btn-ghost sm no-print" disabled={!!laeuft} onClick={() => waehlen(s.art)} data-anker={"psa.papier-dazu-" + s.art}>{laeuft === s.art ? tt("Wird abgelegt …") : `＋ ${tt(PAPIER_NAME[s.art])}`}</button>}
        </li>))}
      {darf && <input ref={feld} type="file" accept="image/*,application/pdf" hidden onChange={kommt} data-anker="psa.papier-datei" />}
    </ol>);
}
