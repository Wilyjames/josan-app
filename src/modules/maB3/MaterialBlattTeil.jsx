// ============================================================
//  08.11.2026 · FIX-TANK — « NUR TEILWEISE » ABOUTIT EN UN CLIC DANS UNE FEUILLE PALETTE.
//
//  Le bouton « ◐ Nur teilweise … » de la carte d'Übergabe (MaterialMa) ouvrait l'ancien écran MaterialMaBereich,
//  où il fallait retrouver la carte et recliquer « Nur teilweise … ». Il ouvre maintenant cette feuille
//  (.mx-sheet, comme TankBlattNeu) : quantité reçue, reste qui repart, Grund obligatoire, et l'envoi par la MÊME
//  porte que l'ancien écran : mat.uebergabeBestaetigen(id, maName, { annahme: "teilweise", mengeErhalten, notiz }).
//  Contrôles : materialTeil.js. Banc : src/__tests__/fix-tank/material-teil-blatt.test.jsx.
// ============================================================
import { useState } from "react";
import { tt } from "../../i18n.js";
import { teilGrund, teilMax } from "./materialTeil.js";

const KISTE = "M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8";

export default function MaterialBlattTeil({ b, artikel, draussen, strittigAuf = null, maName, onBestaetigen, toast, onClose }) {
  const [erhalten, setErhalten] = useState("");
  const [grund, setGrund] = useState("");
  const [busy, setBusy] = useState(false);
  const menge = Number(b && b.menge) || 0;
  const max = teilMax(menge, draussen);
  const n = Number(erhalten) || 0;
  const fehlt = teilGrund({ menge, draussen, erhalten, grund });
  const name = (artikel && artikel.name) || (b && b.artikelId) || "";

  const senden = async () => {
    if (fehlt) { toast && toast(tt(fehlt), "warn"); return; }
    setBusy(true);
    try {
      await onBestaetigen(b.id, maName, { zustand: "einsatzbereit", notiz: grund.trim(), annahme: "teilweise", mengeErhalten: n });
      toast && toast(strittigAuf
        ? `${tt("Teilannahme bestätigen")} ✓ · ${tt("Ausgabe in Prüfung")}: ${strittigAuf}`
        : tt("Teilannahme dokumentiert — der Rest geht zurück ✓"));
      onClose && onClose();
    } catch (err) { toast && toast(err.message, "err"); }
    setBusy(false);
  };

  return (
    <>
      <div className="mx-sh-h">
        <span className="mx-tic" style={{ "--c": "var(--mx-gold-tief)", "--c-s": "var(--akzent-weich)" }}>
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d={KISTE} /></svg>
        </span>
        <span>
          <b>{tt("Nur teilweise erhalten")}</b>
          <small>{name + " · " + draussen + " " + tt("Stück hingelegt")}</small>
        </span>
        <button className="mx-x mxb3-x" data-a="close" aria-label="Schließen" onClick={onClose}>
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
        </button>
      </div>
      <div className="mx-sh-b">
        <label className="mx-fld">{tt("Angenommen (Stück)")}
          <input type="number" inputMode="numeric" min="1" max={max} value={erhalten} data-a="teilMenge" autoFocus
            onChange={(e) => setErhalten(e.target.value)} placeholder={"1 – " + max} /></label>
        <div className="hint" data-a="teilRest">{tt("Abgelehnt (geht zurück)")}: <b>{Math.max(0, draussen - n)}</b></div>
        <label className="mx-fld">{tt("Grund (Pflicht)")}
          <textarea rows={3} value={grund} data-a="teilGrund" onChange={(e) => setGrund(e.target.value)} placeholder={tt("Was fehlt oder ist nicht in Ordnung?")} /></label>
      </div>
      <div className="mx-sh-f">
        <button type="button" className="mx-btn line" onClick={onClose}>{tt("Abbrechen")}</button>
        <button type="button" className="mx-btn gold" data-a="teilSenden" disabled={busy || !!fehlt} title={fehlt ? tt(fehlt) : undefined} onClick={senden}>
          {tt("Teilannahme bestätigen")}
        </button>
      </div>
    </>
  );
}
