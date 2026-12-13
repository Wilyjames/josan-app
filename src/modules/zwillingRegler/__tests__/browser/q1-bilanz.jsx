// ============================================================
//  Z1 · HF2 · CONTRE-AUDIT Q1 (13.12.2026) — SCÈNE « Bilanz schließt den Kreis » (captures). DONNÉES INVENTÉES, aucun réseau.
//  Le Leitstand (LeitstandAnsicht) sous la VRAIE feuille de l'app, clés zwilling:leitstand_voll_1213 + zwilling:q1_konzept_1213.
//  ?dark=1 · ?leer=1 (aucun projet mesurable) · ?aus=1 (clé Q1 éteinte : l'écran d'hier)
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { LeitstandAnsicht } from "../../leitstand/Leitstand.jsx";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const karte = { "tagesbericht:design": "an", "zwilling:leitstand_voll_1213": "an", ...(q.get("aus") === "1" ? {} : { "zwilling:q1_konzept_1213": "an" }) };
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);

const HEUTE = "2026-12-10";
const projekt = (id, titel, soll, abgerufen, von, bis) => ({ id, titel, name: titel, baustellen: [titel], sollStunden: { BAE: soll }, zeitraum: { von, bis },
  lose: [{ id: `l-${id}`, positionen: [{ nr: "01.01.0010", einheit: "h", kurztext: "[h] Einsatz", mengeLV: soll }], abrufe: [{ datum: "2026-12-08", mengen: { "01.01.0010": abgerufen } }] }] });
const projekte = q.get("leer") === "1" ? [] : [
  projekt("p1", "Gleisumbau Nord (erfunden)", 1200, 1010, "2026-11-02", "2026-12-23"),
  projekt("p2", "Weichenerneuerung Süd (erfunden)", 800, 210, "2026-11-16", "2027-01-29"),
  projekt("p3", "Bahnsteig West (erfunden)", 300, 0, "2026-12-14", "2027-02-26"),
];
const daten = { weeks: [], lnState: {}, istState: {}, projekte, soll: { soll: [], darf_regeln: true }, historie: { zeilen: [] }, fristen: [], quellen: {}, stand: "2026-12-10T08:00:00.000Z", kontoFehltMa: [] };

createRoot(document.getElementById("root")).render(
  <div className="shell"><aside className="side no-print" aria-label="Menü (Attrappe)" /><main className="main"><div className="content">
    <LeitstandAnsicht daten={daten} faelle={[]} heute={HEUTE} jetzt={new Date("2026-12-10T08:00:00.000Z")} darf porten={{}} />
  </div></main></div>,
);
