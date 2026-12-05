// ============================================================
//  M11 · PROJEKT-FORMAT-1204 — SCÈNE DU BANC NAVIGATEUR (projekt-format-1204-browser.test.js).
//  Le VRAI écran Projekte (ProjekteBereich) sous la VRAIE feuille de l'app, données INVENTÉES (jeu T51), aucun réseau.
//  ?p=p-t51   le projet aux 4 Lose, avec Soll/Preis/Ist et un registre de Nachträge ;  ?p=p-leer  le projet sans rien.
//  ?dark=1    html[data-theme=dark].  La scène s'ouvre sur la LISTE (Baustellen-Register, Preiskatalog) ; le banc clique le projet.  Le registre du Tracker est allumé (projekte:nachtrag_tracker), le modèle éteint.
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { queryClient } from "../../../../data/queryClient.js";
import { PROJEKTE_QK } from "../../repository.js";
import ProjekteBereich from "../../components/ProjekteBereich.jsx";
import { vierLose, register } from "../fixtures/t51-vier-lose.js";

const q = new URLSearchParams(location.search);
const karte = { "projekte:nachtrag_tracker": "an" };
setDemo(true);
schalterLeserSetzen(() => karte);
_readFromFuerBank(karte);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
try { localStorage.clear(); } catch { /* */ }
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

const CODES = ["100", "150", "175", "200", "225", "250"];   // les codes de fonction (fnCode) de la grille
const voll = { ...vierLose(), mwstSatz: 0.19, budget: { gesamt: 250000 }, sollPersonal: "6 (erfunden)", anforderungen: "Nachtschicht (erfunden)",
  sollStunden: Object.fromEntries(CODES.map((c, i) => [c, 120 + i * 40])), preise: { "100": 48.5, "175": 52 },
  istKorrektur: { "150": 210 } };
// Le plan (INVENTÉ) d'où naît le Baustellen-Register : 6 groupes de Kunde, dont « ohne Kunde », des A-Nummern sans projet
// (les puces « + A-Nr … » au-dessus du registre), deux personnes par Kasten, trois jours par semaine.
const PERS = (nom) => ({ name: nom, perDay: [{ gemeldet: nom }, { gemeldet: nom }, { gemeldet: nom }, {}, {}, {}, {}] });
const BAU = [
  ["", "Gleis 3 Süd (erfunden)", "A900101", ""], ["", "Weiche 12 (erfunden)", "A900102", ""], ["", "Bahnsteig 2 (erfunden)", "", ""],
  ["Arge Nord (erfunden)", "Arge Nord (erfunden)", "A900201", "P-2201"], ["Kunde FW (erfunden)", "Brücke Ost (erfunden)", "A900301", ""],
  ["Kunde FW (erfunden)", "Tunnel West (erfunden)", "A900302", "P-2302"], ["Kunde Gamma (erfunden)", "Strecke 4711 km 12 (erfunden)", "A900401", "P-2401"],
  ["Kunde Delta (erfunden)", "Lw-Nr 88 (erfunden)", "A900501", ""], ["Kunde X (erfunden)", "Maßnahme T51 (erfunden)", "A900601", "P-T51"],
];
const weeks = [45, 46, 47, 48].map((kw) => ({
  tag: `2026-KW${kw}`, monday: `2026-11-${String(2 + (kw - 45) * 7).padStart(2, "0")}`,
  titles: BAU.map((b) => b[1]),
  blocks: BAU.filter((_, i) => (i + kw) % 4 !== 0).map(([kunde, titel, anr, pnr]) => ({
    titles: [titel], addr: "", rechnr: "",
    days: [0, 1, 2].map(() => ({ uhrzeit: "07:00-15:30", kunde, anr, pnr })).concat([{}, {}, {}, {}]),
    pers: [PERS("Person A (erfunden)"), PERS("Person B (erfunden)")],
  })),
}));
const leer = { id: "p-leer", titel: "Projekt ohne Nachträge (erfunden)", kunde: "Kunde Y (erfunden)", budget: {}, baustellen: [], anrs: [] };
queryClient.setQueryData(PROJEKTE_QK, { projekte: [voll, leer], nachtraege: register(), kataloge: { "Kunde X (erfunden)": { "150": 45, "200": 61.25 } } });
createRoot(document.getElementById("root")).render(
  // la coque de la prod : .shell = colonne de navigation (var(--side-w)) + main.content ; la colonne reste vide ici
  <div className="app-bg"><div className="shell"><div aria-hidden="true" /><main className="content" data-bank-projekt={q.get("p") || "p-t51"}>
    <QueryClientProvider client={queryClient}><ProjekteBereich data={{ weeks }} drole={q.get("drole") || "master"} akteur="Test (erfunden)" toast={() => {}} /></QueryClientProvider>
  </main></div></div>);
