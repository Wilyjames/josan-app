// P1-PROJEKTE (23.12.2026) — corriger les données de base d'un projet (règle et pourquoi : ../projektStammdaten.js).
import { useState } from "react";
import { tt } from "../../../i18n.js";
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";
import { stammdatenForm, stammdatenPatch } from "../projektStammdaten.js";

export default function ProjektStammdaten({ projekt, kunden = [], speichern, toast }) {
  const [f, setF] = useState(null); const [start, setStart] = useState(null); const [laeuft, setLaeuft] = useState(false);
  if (!f) return (
    <div className="kf-lt-akt no-print pj-abstand"><button type="button" className="btn-ghost sm" data-testid="pj-stammdaten-oeffnen"
      onClick={() => { const w = stammdatenForm(projekt); setStart(w); setF(w); }}><LinienIcon name="stift" size={16} />{tt("Projektdaten bearbeiten")}</button></div>);
  const feld = (k, label, rest = {}) => <label>{tt(label)}<input className="inp" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} {...rest} /></label>;
  const leer = !f.titel.trim() && !f.pnr.trim();
  const sichern = async () => {
    const patch = stammdatenPatch(start, f);
    if (!patch) { setF(null); if (toast) toast(tt("Keine Änderung")); return; }
    setLaeuft(true); const ok = await speichern(patch); setLaeuft(false);
    if (ok) { setF(null); if (toast) toast(tt("Projektdaten gespeichert ✓")); }   // refusé : la saisie reste, la porte a parlé
  };
  return (
    <div className="fgrid no-print pj-abstand" data-testid="pj-stammdaten-form">
      {feld("titel", "Titel (Maßnahme)")}{feld("kunde", "Kunde", { list: "pj-st-kunden" })}
      <datalist id="pj-st-kunden">{kunden.map((k) => <option key={k} value={k} />)}</datalist>
      {feld("pnr", "Projekt-Nr.")}{feld("anrs", "A-Nummern (Komma)")}{feld("shareId", "Share-ID (FWD)")}{feld("sap", "SAP-Nr. (FWD)")}
      <div className="fns f2">{tt("Projekt-Nr. und A-Nummern bestimmen, welche Schichten des Plans zum Projekt zählen. Der Kunde bestimmt den Preiskatalog.")}</div>
      <div className="fakt"><button type="button" className="btn-ghost sm" disabled={laeuft} onClick={() => setF(null)}>{tt("Abbrechen")}</button>
        <button type="button" className="btn-dark" disabled={laeuft || leer} title={leer ? tt("Titel oder Projekt-Nr angeben") : undefined} onClick={sichern}>{tt("Speichern")}</button></div>
    </div>);
}
