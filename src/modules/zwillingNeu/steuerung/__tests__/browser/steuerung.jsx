// Scène de « Zwilling-Steuerung » : DONNÉES INVENTÉES, un serveur en mémoire, aucun réseau. ?v=nicht|fehler|lesen|leser  ?dark=1  ?profil=fuhrpark
import { createRoot } from "react-dom/client";
import { css } from "../../../../../styles.js";
import { setDemo } from "../../../../../lib/storage.js";
import Host from "../../Host.jsx";
import { ROH, JETZT, daten } from "../beispiel.js";
const q = new URLSearchParams(location.search), v = q.get("v") || "";
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
const W = ROH(), D = { ablaeufe: "netz", planung: "plan", terrain: "terrain", leistung: "ln", ressourcen: "res", konformitaet: "verw", kommunikation: "komm" };
if (v === "nicht") { W.woche = null; W.heute = null; W.verlauf = null; W.stopp = null; }
if (v === "leser") W.darf = false;
if (v === "teil") W.stopp.gestoppt = { geld: { seit: "2026-12-22T15:00:00Z", grund: "Prüfung" }, komm: { seit: "2026-12-23T07:30:00Z", grund: "Prüfung" } };
if (v === "halt") W.stopp.gestoppt = Object.fromEntries(["verw", "plan", "terrain", "res", "komm", "netz", "geld", "ln", "projekte", "notation"].map((k) => [k, { seit: "2026-12-23T08:00:00Z", grund: "Alles angehalten" }]));
window.GERUFEN = [];
let sek = 0; const jetzt = () => new Date(Date.parse(JETZT) + 1000 * sek++).toISOString();
const spur = (ziel, vorher, nachher, grund) => W.verlauf && W.verlauf.unshift({ am: jetzt(), ziel, vorher, nachher, grund, von_profil: "chefin" });
const ruf = (n, x) => { window.GERUFEN.push([n, x]); return q.get("nein") ? { fehler: true, code: q.get("nein") } : null; };
const porten = {
  bereich: async (x) => { const e = ruf("bereich", x); if (e) return e; const d = D[x.bereich]; spur(`bereich:${x.bereich}`, { stufe: W.bereiche[d] }, { stufe: x.stufe }); W.bereiche[d] = x.stufe; return { stufe: x.stufe }; },
  ablauf: async (x) => { const e = ruf("ablauf", x); if (e) return e; const alt = W.stufen[x.ablauf]; spur(`ablauf:${x.ablauf}`, { stufe: alt ? alt.stufe : null }, { stufe: x.stufe }, x.grund); W.stufen = { ...W.stufen, [x.ablauf]: { stufe: x.stufe, quelle: "eigen" } }; return { vorher: alt ? alt.stufe : null }; },
  stoppLesen: async () => W.stopp || { fehler: true, code: "55000" },
  stoppSetzen: async (x) => { const e = ruf("stopp", x); if (e) return e; W.stopp = { ...W.stopp, gestoppt: { ...W.stopp.gestoppt, [x.bereich]: { seit: jetzt(), grund: x.grund } } }; spur(`stopp:${x.bereich}`, { gestoppt: false }, { gestoppt: true }, x.grund); return { neu: true }; },
  stoppAufheben: async (x) => { const e = ruf("start", x); if (e) return e; const g = { ...W.stopp.gestoppt }; delete g[x.bereich]; W.stopp = { ...W.stopp, gestoppt: g }; spur(`stopp:${x.bereich}`, { gestoppt: true }, { gestoppt: false }, x.grund); return { neu: true }; },
};
const lesen = async () => (v === "lesen" ? new Promise(() => {}) : v === "fehler" ? { fehler: true, code: "" } : daten(structuredClone(W)));
createRoot(document.getElementById("root")).render(
  <>
    <header style={{ display: "flex", alignItems: "center", height: "3.5rem", padding: "0 1rem", background: "var(--flaeche)", borderBottom: "1px solid var(--linie)" }}><b>Zwilling-Steuerung</b></header>
    <main style={{ padding: "1rem" }}><Host lesen={lesen} porten={porten} hoeren={() => () => {}} jetzt={() => JETZT} auftraege={{ kann: () => true, zurueck: async (a) => { window.GERUFEN.push(["auftrag", a.id]); const x = W.heute.liste.find((y) => y.id === a.id); x.status = "rueckgaengig"; return { lief: true }; } }} meinsAuf={() => window.GERUFEN.push(["meins"])} profil={() => q.get("profil") || "chefin"} bisher={<p>Bisherige Seite</p>} /></main>
  </>);
