// ============================================================
//  NETZ · SCÈNE DU BANC NAVIGATEUR « Steuerung schnell » (netz-steuerung-tempo-1204-browser.test.js ; M10, 04.12, lot P).
//  La VRAIE Steuerung ouverte sur un verlauf AU VOLUME RÉEL (lu à /__tempo/verlauf.json, que le banc sert : le monde PGlite du banc
//  du lot R — 48 Abläufe, 4 semaines —, ids et nombres seulement), sous la VRAIE feuille de l'app ; dépôt simulé (aucun réseau).
//  ?tempo=an  clé zwilling:steuerung_tempo_1204 « an » (sinon absente) · ?dark=1  html[data-theme=dark].
//  window.__lang : les tâches longues (PerformanceObserver « longtask ») ; window.__rufe : les appels au dépôt (+ instant) ;
//  window.__klicks : les instants des clics sur « Simulieren ».
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import NetzSteuerung from "../../components/NetzSteuerung.jsx";

const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
schalterLeserSetzen(() => ({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "zwilling:steuerung_1201": "an",
  ...(q.get("tempo") === "an" ? { "zwilling:steuerung_tempo_1204": "an" } : {}) }));
window.__lang = [];
try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lang.push({ start: e.startTime, dauer: e.duration }); }).observe({ type: "longtask", buffered: true }); } catch { /* */ }
window.__rufe = [];
// l'instant du clic sur « Simulieren » (horloge de la page) : la durée d'un passage se mesure dans la page, du clic à l'annonce
window.__klicks = [];
document.addEventListener("click", (e) => { if (e.target && e.target.closest && e.target.closest("[data-steuerung-geste='simulieren']")) window.__klicks.push(performance.now()); }, true);
const repo = {
  verlauf: async () => null, versionen: async () => ({ version: 2, liste: [] }),
  simulationMelden: async (a) => { window.__rufe.push(["melden", a.ergebnis, performance.now()]); return { simulation_id: "sim-1", version: 2 }; },
  anwenden: async () => ({ version: 3 }), zurueck: async () => ({ version: 3 }),
};
const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);
const verlauf = await (await fetch("/__tempo/verlauf.json")).json();
const modelle = verlauf.ablaeufe.map((a, i) => ({ id: a.id, name: `Ablauf ${i + 1}`, schritte: a.schritte.map((x) => ({ nr: x.nr, funktion_id: x.funktion_id, titel: `Schritt ${x.nr}` })) }));
const funktionen = verlauf.funktionen.map((f, i) => ({ id: f.id, name: `Funktion ${i + 1}` }));
createRoot(document.getElementById("root")).render(
  <main className="content">
    <div className="tb-modul" data-design="ja">
      <NetzSteuerung modelle={modelle} funktionen={funktionen} repo={repo} start={verlauf} startVersionen={{ version: 2, liste: [] }} startOffen schutzListe={false} />
    </div>
  </main>
);
