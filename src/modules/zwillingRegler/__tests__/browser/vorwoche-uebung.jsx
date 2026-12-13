/* eslint-disable react-refresh/only-export-components -- scène de banc, jamais servie en HMR */
// ============================================================
//  J2 · 13.12.2026 (tableau C l. 82) — SCÈNE : la VRAIE carte « Übung mit der Vorwoche », aucun réseau.
//  Une Vorwoche mesurée (inventée) : Engpass « Bestätigt », Unterkunft et Fahrt ont bloqué des heures. ?dark=1.
//  ?leer=1 : Vorwoche non mesurée. Mesure : window.__seite. DONNÉES INVENTÉES.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import VorwocheUebung from "../../uebung/VorwocheUebung.jsx";

const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
const G = (nr, label, verlust, gemessen = true) => ({ nr, label, verlust, gemessen });
const R = q.get("leer") === "1" ? null : {
  kette: { glieder: [G(1, "Beauftragt", 0), G(2, "Geplant", 4), G(3, "Bestätigt", 12), G(4, "Durchgeführt", 2), G(5, "Nachgewiesen", 0, false)], engpass: 3, basis: 80, ende: 30 },
  bed: [{ key: "unterkunft", label: "Unterkunft", stunden: 16 }, { key: "fahrt", label: "Fahrt", stunden: 8 }, { key: "material", label: "Material", stunden: 3 }],
};
createRoot(document.getElementById("root")).render(<div className="app-bg" style={{ padding: 16 }}><VorwocheUebung r={R} /></div>);
setTimeout(() => { window.__seite = document.documentElement.scrollWidth; window.__bereit = true; }, 800);
