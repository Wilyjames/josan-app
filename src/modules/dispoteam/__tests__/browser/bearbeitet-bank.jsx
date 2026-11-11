/* eslint-disable react-refresh/only-export-components -- scène de banc, jamais servie en HMR */
// ============================================================
//  11.11.2026 · LOT E — die Bühne des Browser-Bancs « bearbeitet gerade »
//  (lot-e-bearbeitet-browser.test.js). Der ECHTE Hinweis und der ECHTE
//  Speicher (bearbeitung.js), ERFUNDENE Daten, KEIN Netz : an Stelle von
//  Realtime Presence verbindet ein BroadcastChannel die Seiten desselben
//  Browsers (jede Seite = ein Klient). ?konto=…&name=… wer ich bin ;
//  ?rolle=ma : eine Mitarbeiter-Sitzung — sie tritt dem Kanal NICHT bei.
// ============================================================
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import BearbeitetGerade from "../../components/BearbeitetGerade.jsx";
import { mitBearbeitung, meineBearbeitungJetzt, meineBearbeitungAbonnieren, bearbeitungAusKanal } from "../../bearbeitung.js";

const q = new URLSearchParams(location.search);
const konto = q.get("konto") || "k-ida";
const name = q.get("name") || "Ida Ich";
const imKanal = q.get("rolle") !== "ma";
window.__bank = { eingefroren: false, gesendet: 0 };

if (imKanal) {
  const kanal = new BroadcastChannel("lot-e-bank");
  const state = {};
  let ref = 0;
  const sync = () => bearbeitungAusKanal(state, konto);
  const melden = () => {
    if (window.__bank.eingefroren) return;
    window.__bank.gesendet++;
    kanal.postMessage({ konto, meta: { ...mitBearbeitung({ name, ansicht: "fuhrpark" }, meineBearbeitungJetzt()), presence_ref: konto + (++ref) } });
  };
  kanal.onmessage = (e) => {
    const m = e.data || {};
    if (m.hallo) { melden(); return; }
    if (!m.konto || m.konto === konto) return;
    if (m.meta) state[m.konto] = [m.meta]; else delete state[m.konto];
    sync();
  };
  meineBearbeitungAbonnieren(melden);
  melden();
  kanal.postMessage({ hallo: true });
  window.addEventListener("pagehide", () => kanal.postMessage({ konto, meta: null }));   // Tab zu : Realtime nimmt die Präsenz weg
}

function Fiche() {
  const [offen, setOffen] = useState(false);
  const [kz, setKz] = useState("GG-JS 123");
  return (
    <section className="sec" style={{ maxWidth: 560, margin: "16px auto" }}>
      <div className="sec-b">
        {!offen
          ? <div className="kf-item" data-testid="karte"><b>🚐 {kz}</b> <BearbeitetGerade art="fahrzeug" id="fz-1" />
              <div><button className="btn-ghost sm" data-testid="bearbeiten" onClick={() => setOffen(true)}>✎ Bearbeiten</button></div></div>
          : <div className="kf-item blau" data-testid="formular"><b>✎ Fahrzeug bearbeiten</b><BearbeitetGerade art="fahrzeug" id="fz-1" ich />
              <label className="lbl">Kennzeichen<input className="inp" data-testid="feld" value={kz} onChange={(e) => setKz(e.target.value)} /></label>
              <button className="btn-ghost sm" data-testid="schliessen" onClick={() => setOffen(false)}>Abbrechen</button></div>}
        <div className="kf-item" data-testid="andere"><b>🚐 GG-JS 456</b> <BearbeitetGerade art="fahrzeug" id="fz-2" /></div>
      </div>
    </section>
  );
}

const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);
createRoot(document.getElementById("root")).render(<Fiche />);
