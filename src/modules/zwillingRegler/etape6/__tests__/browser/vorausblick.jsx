// ============================================================
//  Z1 · ÉTAPE 6 — SCÈNE « Vorausblick » (captures). DONNÉES INVENTÉES, aucun réseau, sous la VRAIE feuille de l'app,
//  dans la colonne de la Lage (.lage.start-seite.sx). ?s=voll|ruhe|fehler · ?dark=1
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../../styles.js";
import { setDemo } from "../../../../../lib/storage.js";
import { _readFromFuerBank } from "../../../../../data/backendFlag.js";
import Vorausblick from "../../components/Vorausblick.jsx";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
_readFromFuerBank({ "zwilling:ablauf_kontrolle_1213": "an", ...(q.get("prem") === "1" ? { "zwilling:premium_ueberall_1213": "an" } : {}) });   // Z1 D1 : ?prem=1
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);

const W = (kw, bedarf, kapazitaet, funktionen = []) => { const defizit = Math.max(0, bedarf - kapazitaet);
  return { kw, isoJahr: kw > 50 ? 2026 : 2027, bedarf, kapazitaet, defizit, funktionen, ton: defizit >= 3 ? "gefahr" : defizit > 0 ? "warn" : "ok" }; };
const VOLL = {
  abdeckung: { stand: "teilweise", fehlend: ["verf"], wochen: [
    W(51, 14, 10, [{ funktion: "SAKRA", defizit: 3 }, { funktion: "Sipo", defizit: 1 }]), W(52, 9, 8, [{ funktion: "HFE", defizit: 1 }]), W(1, 11, 11), W(2, 12, 12)] },
  ablauf: { stand: "gemessen", schichten: 9, treffer: [
    { id: "a", stueck: "G1-Untersuchung", gueltigBis: "2026-12-18", schichten: 4, ersteTag: "2026-12-21", funktionen: ["SAKRA"] },
    { id: "b", stueck: "Sicherungsposten-Schulung", gueltigBis: "2026-12-22", schichten: 2, ersteTag: "2026-12-28", funktionen: ["Sipo"] },
    { id: "c", stueck: "Erste-Hilfe-Kurs", gueltigBis: "2026-12-31", schichten: 1, ersteTag: "2027-01-04", funktionen: [] },
    { id: "d", stueck: "Führerschein-Kontrolle", gueltigBis: "2027-01-02", schichten: 1, ersteTag: "2027-01-05", funktionen: [] },
    { id: "e", stueck: "Unterweisung Gleisbau", gueltigBis: "2027-01-03", schichten: 1, ersteTag: "2027-01-06", funktionen: [] }] },
};
const RUHE = { abdeckung: { stand: "gemessen", fehlend: [], wochen: [W(51, 8, 9), W(52, 7, 8), W(1, 9, 9), W(2, 8, 10)] }, ablauf: { stand: "gemessen", schichten: 6, treffer: [] } };
const szene = q.get("s") || "voll";
const start = szene === "ruhe" ? RUHE : szene === "fehler" ? { fehler: true } : VOLL;
createRoot(document.getElementById("root")).render(
  <div className="shell"><aside className="side no-print" aria-label="Menü (Attrappe)" /><main className="main"><div className="content">
    <section className="lage start-seite sx"><Vorausblick start={start} /></section>
  </div></main></div>,
);
