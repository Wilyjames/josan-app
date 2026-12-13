/* eslint-disable react-refresh/only-export-components -- scène de banc, jamais servie en HMR */
// ============================================================
//  J2 · 13.12.2026 (tableau C l. 82) — SCÈNE : la VRAIE carte « Übung mit der Vorwoche », aucun réseau.
//  Une Vorwoche mesurée (inventée) : Engpass « Bestätigt », Unterkunft et Fahrt ont bloqué des heures. ?dark=1.
//  ?leer=1 : Vorwoche non mesurée. ?entscheidungen=1 (N2 13.12) : + les décisions de la semaine close (Verlauf relié aux
//  objets, inventé). Mesure : window.__seite. DONNÉES INVENTÉES.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import VorwocheUebung from "../../uebung/VorwocheUebung.jsx";
import { vorwocheEntscheidungen, entscheidungsFragen } from "../../uebung/vorwocheEntscheidungen.js";

const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
const G = (nr, label, verlust, gemessen = true) => ({ nr, label, verlust, gemessen });
const R = q.get("leer") === "1" ? null : {
  kette: { glieder: [G(1, "Beauftragt", 0), G(2, "Geplant", 4), G(3, "Bestätigt", 12), G(4, "Durchgeführt", 2), G(5, "Nachgewiesen", 0, false)], engpass: 3, basis: 80, ende: 30 },
  bed: [{ key: "unterkunft", label: "Unterkunft", stunden: 16 }, { key: "fahrt", label: "Fahrt", stunden: 8 }, { key: "material", label: "Material", stunden: 3 }],
};
const S = (bi, d) => ({ weekTag: "07.12-13.12.26", bi, d });
const LOG = [["2026-12-07T08:00:00Z", "planung", "schicht_geaendert", S(0, 0)], ["2026-12-08T08:00:00Z", "planung", "schicht_geaendert", S(0, 1)],
  ["2026-12-08T09:00:00Z", "planung", "aus_schicht_entfernt", S(1, 1)], ["2026-12-09T09:00:00Z", "durchfuehrung", "durchgefuehrt", { tag: "07.12-13.12.26", bi: 0, d: 2 }],
  ["2026-12-10T09:00:00Z", "ln", "ln_pflicht_quittiert", "07.12-13.12.26|0|2"], ["2026-12-11T09:00:00Z", "planung", "schicht_geaendert", S(1, 3)]]
  .map(([ts, domaene, aktion, ref]) => ({ ts, domaene, aktion, ref }));
const E = q.get("entscheidungen") === "1" ? entscheidungsFragen(vorwocheEntscheidungen(LOG, { montag: "2026-12-07", bis: "2026-12-13" })) : null;
createRoot(document.getElementById("root")).render(<div className="app-bg" style={{ padding: 16 }}><VorwocheUebung r={R} entscheidungen={E} /></div>);
setTimeout(() => { window.__seite = document.documentElement.scrollWidth; window.__bereit = true; }, 800);
