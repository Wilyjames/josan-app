// ============================================================
//  N3 « reste Q2 », contre-audit 6.T7 (13.12.2026) — SCÈNE « Behinderung → Nachtrag-Kandidat » (captures). DONNÉES INVENTÉES.
//  Le VRAI écran Projekte (ProjekteBereich) sous la vraie feuille, aucun réseau : un projet inventé, le plan de 3 semaines,
//  et les entrées du Bautagebuch (deux Behinderungen sur la Baustelle du projet, une sur une autre) posées dans le cache.
//  ?aus=1 la clé n3:q2_reste_1213 éteinte (la liste d'hier) ;  ?dark=1  html[data-theme=dark].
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

const q = new URLSearchParams(location.search);
const karte = q.get("aus") === "1" ? {} : { "n3:q2_reste_1213": "an" };
setDemo(true);
schalterLeserSetzen(() => karte);
_readFromFuerBank(karte);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
try { localStorage.clear(); } catch { /* */ }
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

const BST = "Bf Musterstadt Gleis 3 (erfunden)";
const projekt = { id: "p-bh-1213", titel: BST, kunde: "Kunde Bahn (erfunden)", pnr: "G099990077", shareId: "", sap: "", anrs: [], baustellen: [BST],
  budget: { gesamt: 60000 }, preise: { "300": 52, "350": 48 }, sollStunden: { "300": 40, "350": 60 }, sollMaterial: [], sollPersonal: "", anforderungen: "",
  zeitraum: { von: "2026-11-01", bis: "2027-03-31" } };
const pers = (nom, fn) => ({ name: nom, perDay: [0, 1, 2].map(() => ({ gemeldet: nom, funktion: fn })).concat([{}, {}, {}, {}]) });
const weeks = [46, 47, 48].map((kw) => ({
  tag: `2026-KW${kw}`, monday: `2026-11-${String(9 + (kw - 46) * 7).padStart(2, "0")}`, titles: [BST],
  blocks: [{ titles: [BST], addr: "", rechnr: "", days: [0, 1, 2].map(() => ({ uhrzeit: "07:00-15:30", kunde: projekt.kunde, anr: "", pnr: projekt.pnr })).concat([{}, {}, {}, {}]),
    pers: [pers("Person A (erfunden)", "300 SAS"), pers("Person B (erfunden)", "350 HBÜP")] }],
}));
const bautagebuch = [
  { id: "e1", baustelle: BST, tag: "2026-12-08", behinderungen: [{ id: "bhA1", art: "sperrpause_verkuerzt", text: "Sperrpause 90 Minuten später freigegeben" }] },
  { id: "e2", baustelle: BST, tag: "2026-12-10", behinderungen: [{ id: "bhA2", art: "material_fehlt", text: "Schwellen nicht angeliefert, Kolonne wartet" },
    { id: "bhA3", art: "zug_verspaetet", text: "" }] },
  { id: "e3", baustelle: "Andere Baustelle (erfunden)", tag: "2026-12-10", behinderungen: [{ id: "bhX", art: "wetter", text: "Sturm" }] },
];
queryClient.setQueryData(PROJEKTE_QK, { projekte: [projekt], nachtraege: [], kataloge: {}, ...(karte["n3:q2_reste_1213"] ? { bautagebuch } : {}) });
createRoot(document.getElementById("root")).render(
  <div className="app-bg"><div className="shell"><div aria-hidden="true" /><main className="content">
    <QueryClientProvider client={queryClient}><ProjekteBereich data={{ weeks }} drole="projektmanager" akteur="Test (erfunden)" toast={() => {}} /></QueryClientProvider>
  </main></div></div>);
